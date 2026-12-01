import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODELS_TO_TRY = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32
    ? Buffer.from(process.env.SESSION_SECRET, 'utf8')
    : crypto.randomBytes(32);

type ExamLevel = 'B2' | 'C1';
type UseOfEnglishPart =
  | 'multiple_choice_cloze'
  | 'open_cloze'
  | 'word_formation'
  | 'key_word_transformation';
type ReadingPart = 'multiple_choice' | 'gapped_text' | 'multiple_matching';

interface ServerLevelInfo {
  examName: string;
  shortName: string;
  cefrLabel: string;
  writingWordRange: [number, number];
  defaultWritingTopic: string;
  readingPartLabels: Record<ReadingPart, string>;
}

interface SessionPayload {
  sub: string;
  jti: string;
  exp: number;
}

interface ClaimedAccount {
  username: string;
  salt: string;
  hash: string;
}

interface AuthenticatedRequest extends Request {
  user?: string;
  sessionJti?: string;
}

// One-time first-run account fallback when APP_USER/APP_USERS are not set in env
let claimedAccount: ClaimedAccount | null = null;

// Revoked session token IDs (jti -> expiry timestamp)
const revokedSessions = new Map<string, number>();

// Basic in-memory login rate limiter (per IP)
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 10;
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

const SERVER_EXAM_LEVELS: Record<ExamLevel, ServerLevelInfo> = {
  B2: {
    examName: 'Cambridge B2 First (FCE)',
    shortName: 'B2 First',
    cefrLabel: 'Upper-Intermediate',
    writingWordRange: [140, 190],
    defaultWritingTopic:
      'In your English class you have been talking about the environment. Now your English teacher has asked you to write an essay: "Every country should invest more money in public transport than in building new roads." Write about: 1. pollution, 2. convenience for people, 3. your own idea.',
    readingPartLabels: {
      multiple_choice: 'Part 5: Multiple Choice',
      gapped_text: 'Part 6: Gapped Text (Sentences)',
      multiple_matching: 'Part 7: Multiple Matching',
    },
  },
  C1: {
    examName: 'Cambridge C1 Advanced (CAE)',
    shortName: 'C1 Advanced',
    cefrLabel: 'Advanced',
    writingWordRange: [220, 260],
    defaultWritingTopic:
      'Your class has attended a panel discussion on ways governments can encourage people to adopt healthier lifestyles. Write an essay discussing two of the following methods (public health campaigns, taxes on unhealthy food, free sports facilities) and explain which method is more effective, giving reasons to support your opinion.',
    readingPartLabels: {
      multiple_choice: 'Part 5: Multiple Choice',
      gapped_text: 'Part 6: Gapped Text (Paragraphs)',
      multiple_matching: 'Part 8: Multiple Matching',
    },
  },
};

function timingSafeEqualText(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashPassword(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPasswordHash(password: string, salt: string, expectedHashHex: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHashHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function isEnvAuthConfigured(): boolean {
  return Boolean(
    (process.env.APP_USER && process.env.APP_PASS) ||
      (process.env.APP_USERS && process.env.APP_USERS.trim().length > 0)
  );
}

function verifyCredentials(username: string, password: string): boolean {
  if (isEnvAuthConfigured()) {
    const singleUser = process.env.APP_USER;
    const singlePass = process.env.APP_PASS;
    if (
      singleUser &&
      singlePass &&
      timingSafeEqualText(username, singleUser) &&
      timingSafeEqualText(password, singlePass)
    ) {
      return true;
    }

    const usersList = process.env.APP_USERS || '';
    if (usersList) {
      const pairs = usersList.split(',');
      let matched = false;
      for (const pair of pairs) {
        const idx = pair.indexOf(':');
        if (idx === -1) continue;
        const u = pair.slice(0, idx).trim();
        const p = pair.slice(idx + 1).trim();
        if (timingSafeEqualText(username, u) && timingSafeEqualText(password, p)) {
          matched = true;
        }
      }
      if (matched) return true;
    }
    return false;
  }

  if (claimedAccount) {
    return (
      timingSafeEqualText(username, claimedAccount.username) &&
      verifyPasswordHash(password, claimedAccount.salt, claimedAccount.hash)
    );
  }

  return false;
}

function signSessionToken(username: string): string {
  const payload: SessionPayload = {
    sub: username,
    jti: crypto.randomBytes(16).toString('hex'),
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as SessionPayload;
    if (
      !parsed ||
      typeof parsed.sub !== 'string' ||
      typeof parsed.jti !== 'string' ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    if (revokedSessions.has(parsed.jti)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function cleanupExpiredState(): void {
  const now = Date.now();
  for (const [jti, exp] of revokedSessions.entries()) {
    if (exp <= now) revokedSessions.delete(jti);
  }
  for (const [ip, entry] of loginAttempts.entries()) {
    if (entry.resetAt <= now) loginAttempts.delete(ip);
  }
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function isRateLimited(ip: string): boolean {
  cleanupExpiredState();
  const entry = loginAttempts.get(ip);
  if (!entry) return false;
  return entry.count >= LOGIN_MAX_ATTEMPTS && Date.now() < entry.resetAt;
}

function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const existing = loginAttempts.get(ip);
  if (!existing || existing.resetAt <= now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    existing.count += 1;
  }
}

function clearLoginAttempts(ip: string): void {
  loginAttempts.delete(ip);
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.user = payload.sub;
  req.sessionJti = payload.jti;
  next();
}

function parseExamLevel(value: unknown): ExamLevel {
  return value === 'B2' ? 'B2' : 'C1';
}

function clampString(value: unknown, maxLen: number, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  return value.trim().slice(0, maxLen);
}

function getGenAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function formatGeminiError(err: unknown): Error {
  const raw = err instanceof Error ? err.message : String(err);
  if (
    raw.includes('API_KEY_INVALID') ||
    raw.includes('API key not valid') ||
    raw.includes('PERMISSION_DENIED')
  ) {
    return new Error(
      'Invalid or unauthorized Gemini API key configured on the server.'
    );
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED') || raw.includes('quota')) {
    return new Error('Gemini API quota exceeded (429). Wait a moment and try again.');
  }
  if (raw.includes('503') || raw.includes('UNAVAILABLE') || raw.includes('high demand')) {
    return new Error('Google Gemini servers are temporarily busy (503). Wait a few seconds and retry.');
  }
  return err instanceof Error ? err : new Error(raw);
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function generateContentSafe(contents: string, config?: Record<string, unknown>) {
  const ai = getGenAIClient();
  let lastError: unknown;

  for (let i = 0; i < MODELS_TO_TRY.length; i++) {
    const model = MODELS_TO_TRY[i];
    try {
      return await ai.models.generateContent({
        model,
        contents,
        ...(config ? { config } : {}),
      });
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isRetriable =
        msg.includes('503') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('high demand') ||
        msg.includes('overloaded');

      if (!isRetriable) {
        throw formatGeminiError(err);
      }
      if (i < MODELS_TO_TRY.length - 1) {
        await sleep(350);
      }
    }
  }

  throw formatGeminiError(lastError);
}

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return 'Unexpected server error';
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '512kb' }));

  // Baseline security headers (avoid X-Frame-Options so iframe preview works)
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    next();
  });

  app.use('/api', (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    next();
  });

  // --- Auth Routes ---
  app.get('/api/auth/status', (_req: Request, res: Response) => {
    const setupRequired = !isEnvAuthConfigured() && claimedAccount === null;
    res.json({
      authRequired: true,
      setupRequired,
    });
  });

  app.post('/api/auth/setup', (req: Request, res: Response) => {
    if (isEnvAuthConfigured() || claimedAccount !== null) {
      res.status(403).json({ error: 'Account setup is already locked.' });
      return;
    }

    const username = clampString(req.body?.username, 64);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (username.length < 2) {
      res.status(400).json({ error: 'Username must be at least 2 characters.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    claimedAccount = { username, salt, hash };
    const token = signSessionToken(username);
    res.status(201).json({ authenticated: true, username, token });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      res.status(429).json({ error: 'Too many failed login attempts. Try again in 15 minutes.' });
      return;
    }

    if (!isEnvAuthConfigured() && claimedAccount === null) {
      res.status(400).json({ error: 'Initial account setup is required first.' });
      return;
    }

    const username = clampString(req.body?.username, 64);
    const password = typeof req.body?.password === 'string' ? req.body.password.slice(0, 128) : '';

    if (username && password && verifyCredentials(username, password)) {
      clearLoginAttempts(ip);
      const token = signSessionToken(username);
      res.json({ authenticated: true, username, token });
      return;
    }

    recordFailedLogin(ip);
    res.status(401).json({ error: 'Invalid credentials' });
  });

  app.post('/api/auth/logout', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    if (req.sessionJti) {
      revokedSessions.set(req.sessionJti, Date.now() + SESSION_TTL_MS);
    }
    res.json({ loggedOut: true });
  });

  // --- Protected Gemini API Routes (require valid Bearer session token) ---
  app.use('/api/gemini', requireAuth);

  app.post('/api/gemini/writing-topic', async (req: Request, res: Response) => {
    try {
      const type = clampString(req.body?.type, 80, 'Essay (Part 1)') || 'Essay (Part 1)';
      const level = parseExamLevel(req.body?.level);
      const info = SERVER_EXAM_LEVELS[level];
      const isEssay = type.toLowerCase().includes('essay');

      const levelSpecificInstructions =
        level === 'B2'
          ? isEssay
            ? `Follow the EXACT official Cambridge B2 First (FCE) Writing Part 1 Essay format:
- Start with a brief 1-2 sentence class context.
- Present a clear essay statement or question suitable for upper-intermediate (B2) learners (everyday, relatable topics like education, travel, technology, environment, health, work).
- Provide two specific bullet points to discuss AND a third point literally reading "3. your own idea".
Do NOT include word count instructions.`
            : `Follow the EXACT official Cambridge B2 First (FCE) Writing Part 2 format for a "${type}":
- Specify who the target reader is (e.g., an English-speaking magazine, an English friend, a college principal, a website).
- Give a realistic B2 everyday/semi-formal scenario (45-65 words) with 2-3 clear content points to cover.
Do NOT include word count instructions.`
          : isEssay
            ? `Follow the EXACT official Cambridge C1 Advanced (CAE) Writing Part 1 Essay format:
- Give a brief context (e.g., a panel discussion or lecture).
- State the essay task asking the writer to discuss TWO out of three listed points and explain which is most important/effective, giving reasons.
Do NOT include word count instructions.`
            : `Follow the EXACT official Cambridge C1 Advanced (CAE) Writing Part 2 format for a "${type}":
- Challenging, nuanced C1 scenario (50-70 words) describing the target reader (magazine, manager, committee, tutor) and specific points to evaluate/address.
Do NOT include word count instructions.`;

      const prompt = `Generate a single, realistic ${info.examName} exam writing prompt for a "${type}".
${levelSpecificInstructions}`;

      const response = await generateContentSafe(prompt);
      res.json({
        topic: response.text?.trim() || info.defaultWritingTopic,
      });
    } catch (err) {
      console.error('Error generating writing topic:', err);
      res.status(500).json({ error: getErrorMessage(err) });
    }
  });

  app.post('/api/gemini/analyze-writing', async (req: Request, res: Response) => {
    try {
      const text = clampString(req.body?.text, 12000);
      const topic = clampString(req.body?.topic, 2000);
      const type = clampString(req.body?.type, 80, 'Essay') || 'Essay';
      const level = parseExamLevel(req.body?.level);

      if (!text) {
        res.status(400).json({ error: 'Writing text is required.' });
        return;
      }

      const info = SERVER_EXAM_LEVELS[level];
      const [minWords, maxWords] = info.writingWordRange;
      const actualWords = text.split(/\s+/).length;

      const prompt = `
Act as an official Cambridge ${info.examName} Writing examiner.
Grade the following text strictly against **${level} (${info.cefrLabel})** Cambridge Assessment criteria — NOT a higher or lower CEFR level.

Task type: **${type}**
Target word count: **${minWords}–${maxWords} words** (candidate wrote ${actualWords} words).
Prompt: "${topic}"

Specific checks based on task type & level:
- Essay (${level === 'B2' ? "B2 Part 1: must address both given points + the candidate's own third idea + clear opinion" : 'C1 Part 1: must discuss two points clearly, evaluate them, and conclude which is most significant'}).
- Article (B2): engaging title, lively reader-friendly tone, direct address to readers.
- Report / Proposal: clear headings, objective/formal register, structured recommendations.
- Review: engaging description, balanced evaluation, clear recommendation.
- Formal vs Informal Email/Letter: appropriate salutation, register consistency, and closing.
- Word count: comment if noticeably under ${minWords} or over ${maxWords} words.

Provide:
1. 'score': overall percentage score out of 100 calibrated to ${info.examName} (e.g. 60 = pass/B2 or C1 Grade C, 75 = Grade B, 85+ = Grade A).
2. 'bandScore': concise summary of the 4 official Cambridge scales (0–5 each), e.g. "Content: 4/5 | Comm. Ach.: 4/5 | Org.: 4/5 | Language: 4/5 (16/20)".
3. 'coherence': feedback on Content, Communicative Achievement, and Organisation.
4. 'grammar': specific grammatical strengths, mistakes found in the text, and ${level}-level structures to add.
5. 'vocabulary': feedback on lexical range, collocations, register, and ${level}-appropriate upgrades.
6. 'improvedVersion': a model Grade-A ${info.shortName} rewrite (${minWords}–${maxWords} words) keeping the user's ideas.

Input Text:
"""
${text}
"""
`;

      const response = await generateContentSafe(prompt, {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            bandScore: { type: Type.STRING },
            coherence: { type: Type.STRING },
            grammar: { type: Type.STRING },
            vocabulary: { type: Type.STRING },
            improvedVersion: { type: Type.STRING },
          },
          required: ['score', 'bandScore', 'coherence', 'grammar', 'vocabulary', 'improvedVersion'],
        },
      });

      if (!response.text) {
        throw new Error('Failed to analyze writing');
      }

      res.json(JSON.parse(response.text));
    } catch (err) {
      console.error('Error analyzing writing:', err);
      res.status(500).json({ error: getErrorMessage(err) });
    }
  });

  app.post('/api/gemini/vocab-cards', async (req: Request, res: Response) => {
    try {
      const level = parseExamLevel(req.body?.level);
      const info = SERVER_EXAM_LEVELS[level];
      const topic = clampString(req.body?.topic, 120) || `General ${level} Vocabulary`;

      const levelGuidance =
        level === 'B2'
          ? `Generate 5 high-yield **B2 First (FCE)** upper-intermediate English words, phrasal verbs, or common collocations related to: "${topic}".
They should be practical, natural, and genuinely useful for B2 Essays, Articles, Reviews, and Speaking Parts 2–4 (e.g., 'make an effort', 'put off', 'affordable', 'drawback', 'cope with') — avoid overly obscure C2/academic jargon.`
          : `Generate 5 advanced **C1 Advanced (CAE)** English words, phrasal verbs, or idioms related to: "${topic}".
Focus on sophisticated vocabulary that impresses C1 examiners in Essays, Reports, and Speaking Parts 3–4 (e.g., 'ubiquitous', 'exacerbate', 'mitigate', 'stem from').`;

      const prompt = `${levelGuidance}
For each item provide:
- 'word': the word, phrasal verb, or collocation
- 'definition': clear English explanation appropriate for a ${info.shortName} learner
- 'example': a natural ${level}-level example sentence
- 'czechTranslation': accurate Czech translation
- 'memoryAid': a helpful mnemonic, word-root tip, or association to remember it
- 'usageContext': when/how to use it in the ${info.shortName} exam (e.g., Formal essay, Article, Speaking Part 3)`;

      const response = await generateContentSafe(prompt, {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              word: { type: Type.STRING },
              definition: { type: Type.STRING },
              example: { type: Type.STRING },
              czechTranslation: { type: Type.STRING },
              memoryAid: { type: Type.STRING },
              usageContext: { type: Type.STRING },
            },
            required: ['word', 'definition', 'example', 'czechTranslation', 'memoryAid', 'usageContext'],
          },
        },
      });

      res.json(response.text ? JSON.parse(response.text) : []);
    } catch (err) {
      console.error('Error generating vocab cards:', err);
      res.status(500).json({ error: getErrorMessage(err) });
    }
  });

  app.post('/api/gemini/use-of-english', async (req: Request, res: Response) => {
    try {
      const level = parseExamLevel(req.body?.level);
      const info = SERVER_EXAM_LEVELS[level];
      const parts: UseOfEnglishPart[] = [
        'multiple_choice_cloze',
        'open_cloze',
        'word_formation',
        'key_word_transformation',
      ];
      const forcedPart = req.body?.forcedPart;
      const selectedPart: UseOfEnglishPart =
        typeof forcedPart === 'string' && (parts as string[]).includes(forcedPart)
          ? (forcedPart as UseOfEnglishPart)
          : parts[Math.floor(Math.random() * parts.length)];

      const wordLimitRule = level === 'B2' ? '2 to 5 words' : '3 to 6 words';

      const levelFlavor =
        level === 'B2'
          ? `Calibrate difficulty strictly to **Cambridge B2 First (FCE)** (upper-intermediate):
- Engaging everyday/magazine topics (travel, hobbies, technology, nature, daily life, work).
- Test classic B2 grammar & vocab: common collocations, phrasal verbs, prepositions, conditionals, passive voice, reported speech, modals, gerund vs infinitive, comparatives, and standard word formation prefixes/suffixes.`
          : `Calibrate difficulty strictly to **Cambridge C1 Advanced (CAE)** (advanced):
- Sophisticated analytical/cultural/scientific topics.
- Test C1 grammar & vocab: subtle lexical precision, idiomatic collocations, inversion, cleft sentences, mixed conditionals, participle clauses, subjunctive, and multi-affix word formation.`;

      const partInstructions: Record<UseOfEnglishPart, string> = {
        multiple_choice_cloze: `Part 1 (Multiple-Choice Cloze):
- Write a cohesive passage (approx 130–160 words) in 'text' with 6 numbered gaps formatted exactly as [1], [2], [3], [4], [5], [6].
- 'items' must have 6 objects (id 1..6).
- 'question' should briefly show the short phrase around gap [n] (e.g., "Gap [1]: ...it was [1] to see...").
- 'options' must contain exactly 4 plausible single words or short phrases (do NOT include A/B/C/D prefixes in the option strings).
- 'correctAnswer' must exactly match one of the 4 strings in 'options'.`,
        open_cloze: `Part 2 (Open Cloze):
- Write a cohesive passage (approx 130–160 words) in 'text' with 6 numbered gaps formatted exactly as [1], [2], [3], [4], [5], [6].
- Each gap MUST have a clear, unambiguous SINGLE WORD grammar answer (preposition, auxiliary verb, pronoun, article, conjunction, quantifier, or fixed-phrase word).
- 'items' must have 6 objects (id 1..6). 'question' shows the short context around gap [n]. Omit 'options'.
- 'correctAnswer' must be a single word.`,
        word_formation: `Part 3 (Word Formation):
- Write a cohesive passage (approx 130–160 words) in 'text' with 6 numbered gaps formatted exactly as [1], [2], [3], [4], [5], [6].
- 'items' must have 6 objects (id 1..6).
- 'question' must be the CAPITALIZED root/base word (e.g., "DANGER", "COMFORT", "DECIDE").
- 'correctAnswer' is the correctly transformed word fitting the gap (e.g., "dangerous", "uncomfortable", "decision"). Omit 'options'.`,
        key_word_transformation: `Part 4 (Key Word Transformation):
- Do NOT include a 'text' passage (leave 'text' empty).
- Generate 4 independent transformation items (id 1..4) following the EXACT official ${info.shortName} rule: complete the second sentence using **${wordLimitRule}**, including the KEY WORD unchanged.
- Format each item's 'question' clearly across 3 lines:
  Line 1: The original lead-in sentence.
  Line 2: KEY WORD: <CAPITALIZED KEY WORD>
  Line 3: The gapped second sentence with ________ where the missing ${wordLimitRule} go.
- 'correctAnswer' must contain ONLY the missing ${wordLimitRule} (including the unchanged KEY WORD) that replace ________.
- Double-check that the word count of 'correctAnswer' is strictly within ${wordLimitRule} (contractions like "don't" count as 2 words).`,
      };

      const prompt = `Generate an authentic ${info.examName} **Use of English** exercise for type: "${selectedPart}".
${levelFlavor}
${partInstructions[selectedPart]}
For every item, provide a clear, helpful 'explanation' explaining the grammar/vocabulary rule so the learner understands why the answer is right.`;

      const response = await generateContentSafe(prompt, {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            type: { type: Type.STRING, enum: parts },
            title: { type: Type.STRING },
            text: {
              type: Type.STRING,
              description:
                'Main passage with gaps [1]..[6]. Empty string for key_word_transformation.',
            },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER },
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correctAnswer: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                },
                required: ['id', 'question', 'correctAnswer', 'explanation'],
              },
            },
          },
          required: ['type', 'title', 'items'],
        },
      });

      if (!response.text) {
        throw new Error('Failed to generate Use of English');
      }

      const parsed = JSON.parse(response.text);
      parsed.type = selectedPart;
      res.json(parsed);
    } catch (err) {
      console.error('Error generating Use of English:', err);
      res.status(500).json({ error: getErrorMessage(err) });
    }
  });

  app.post('/api/gemini/reading', async (req: Request, res: Response) => {
    try {
      const level = parseExamLevel(req.body?.level);
      const validParts: ReadingPart[] = ['multiple_choice', 'gapped_text', 'multiple_matching'];
      const requestedPart = req.body?.part;
      const part: ReadingPart =
        typeof requestedPart === 'string' && (validParts as string[]).includes(requestedPart)
          ? (requestedPart as ReadingPart)
          : 'multiple_choice';

      const info = SERVER_EXAM_LEVELS[level];
      const partLabel = info.readingPartLabels[part];

      const levelTone =
        level === 'B2'
          ? `Calibrate vocabulary, sentence complexity, and distractors strictly to **Cambridge B2 First (FCE)** (upper-intermediate, engaging magazine/newspaper/lifestyle articles, clear narrative or opinion pieces).`
          : `Calibrate vocabulary, sentence complexity, and distractors strictly to **Cambridge C1 Advanced (CAE)** (advanced, dense analytical, scientific, cultural, or sociological prose with subtle inference and nuanced tone).`;

      let partSpec = '';
      if (part === 'multiple_choice') {
        partSpec = `Generate a ${info.shortName} **${partLabel}** exercise:
- 'text': a cohesive article of approx ${level === 'B2' ? '260–310' : '290–350'} words divided into 3–4 paragraphs.
- 'instructions': brief exam-style instruction (e.g., "Read the article and choose the answer (A, B, C or D) which you think fits best according to the text.").
- 'questions': 4 multiple-choice questions (id 1..4) testing detail, writer's opinion, attitude, purpose, or implication.
  - Each question has exactly 4 'options' (plain text without A/B/C/D prefix).
  - 'correctAnswerIndex' is 0, 1, 2, or 3.
  - 'explanation' clearly explains why the correct answer is right AND why the main distractors are wrong.`;
      } else if (part === 'gapped_text') {
        const unit = level === 'B2' ? 'sentences' : 'short paragraphs (2 sentences each)';
        partSpec = `Generate a ${info.shortName} **${partLabel}** exercise:
- 'text': an article of approx ${level === 'B2' ? '240–290' : '270–330'} words with 4 numbered gaps placed clearly in the text as [1], [2], [3], and [4].
- 'instructions': "Choose from the ${unit} A–E the one which fits each gap [1]–[4]. There is one extra option which you do not need to use."
- 'candidateSentences': exactly 5 objects with labels "A", "B", "C", "D", "E" — 4 of them fit gaps [1]–[4] cleanly via pronouns, linkers, and topic continuity, and 1 is a plausible distractor that does NOT fit any gap. Shuffle their order so answers are not A, B, C, D in sequence!
- 'questions': 4 items (id 1..4):
  - 'questionText': "Which option fits Gap [1]?" (and [2], [3], [4])
  - 'options': ["A", "B", "C", "D", "E"]
  - 'correctAnswerIndex': 0 for A, 1 for B, 2 for C, 3 for D, 4 for E (every gap must have a unique correct index!)
  - 'explanation': explain the exact cohesion clues (pronouns, linking words, reference to preceding/following sentences) that prove the fit.`;
      } else {
        partSpec = `Generate a ${info.shortName} **${partLabel}** exercise:
- 'text': a short 1-2 sentence introduction setting the shared theme (e.g. four people talking about a career change, four travel destinations, etc.).
- 'instructions': "Read the four sections (A–D) and choose which section matches each statement. Sections may be chosen more than once."
- 'sections': exactly 4 objects with labels "A", "B", "C", "D", each with a short 'title' (e.g. a person's name or subheading) and 'content' (${level === 'B2' ? '75–95' : '90–115'} words).
- 'questions': 6 statements (id 1..6), e.g., "Which section/person mentions...?"
  - 'options': ["A", "B", "C", "D"]
  - 'correctAnswerIndex': 0 for A, 1 for B, 2 for C, 3 for D (distribute across A–D; sections may be used more than once).
  - 'explanation': quote or paraphrase the exact evidence in the matching section and explain why tempting distractors in other sections don't match.`;
      }

      const prompt = `${levelTone}
${partSpec}`;

      const response = await generateContentSafe(prompt, {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            part: {
              type: Type.STRING,
              enum: ['multiple_choice', 'gapped_text', 'multiple_matching'],
            },
            title: { type: Type.STRING },
            instructions: { type: Type.STRING },
            text: { type: Type.STRING },
            sections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  title: { type: Type.STRING },
                  content: { type: Type.STRING },
                },
                required: ['label', 'content'],
              },
            },
            candidateSentences: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  text: { type: Type.STRING },
                },
                required: ['label', 'text'],
              },
            },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER },
                  questionText: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correctAnswerIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                },
                required: ['id', 'questionText', 'options', 'correctAnswerIndex', 'explanation'],
              },
            },
          },
          required: ['part', 'title', 'text', 'questions'],
        },
      });

      if (!response.text) {
        throw new Error('Failed to generate Reading');
      }

      const parsed = JSON.parse(response.text);
      parsed.part = part;
      res.json(parsed);
    } catch (err) {
      console.error('Error generating reading:', err);
      res.status(500).json({ error: getErrorMessage(err) });
    }
  });

  const distDir = path.join(__dirname, 'dist');
  const isProd =
    process.env.NODE_ENV === 'production' ||
    (process.env.NODE_ENV !== 'development' && fs.existsSync(path.join(distDir, 'index.html')));

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
