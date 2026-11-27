import { GoogleGenAI, Type } from "@google/genai";
import {
  ExamLevel,
  EXAM_LEVELS,
  ReadingExercise,
  ReadingPart,
  UseOfEnglishExercise,
  UseOfEnglishPart,
  VocabCard,
  WritingFeedback
} from "../types";

const CUSTOM_API_KEY_STORAGE = "custom_gemini_api_key";
const DEFAULT_MODEL = "gemini-flash-latest";
const FALLBACK_MODELS = ["gemini-3.5-flash-lite", "gemini-2.5-flash"];

const getEnv = (): Record<string, string | undefined> => {
  if (typeof window !== "undefined" && (window as any).process && (window as any).process.env) {
    return (window as any).process.env;
  }
  return {};
};

export const getCustomApiKey = (): string => {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(CUSTOM_API_KEY_STORAGE)?.trim() || "";
  } catch {
    return "";
  }
};

export const setCustomApiKey = (key: string): void => {
  if (typeof window === "undefined") return;
  try {
    const trimmed = key.trim();
    if (trimmed) {
      window.localStorage.setItem(CUSTOM_API_KEY_STORAGE, trimmed);
    } else {
      window.localStorage.removeItem(CUSTOM_API_KEY_STORAGE);
    }
  } catch (e) {
    console.error("Failed to save API key to localStorage", e);
  }
};

export const getEffectiveApiKey = (): string => {
  const custom = getCustomApiKey();
  if (custom) return custom;
  const env = getEnv();
  return (env.API_KEY || env.GEMINI_API_KEY || "").trim();
};

export const hasApiKey = (): boolean => getEffectiveApiKey().length > 0;

export const getConfiguredModel = (): string => {
  const env = getEnv();
  return (env.GEMINI_MODEL || "").trim() || DEFAULT_MODEL;
};

const getAiClient = (): GoogleGenAI => {
  const apiKey = getEffectiveApiKey();
  if (!apiKey) {
    throw new Error(
      "Missing Gemini API key. Paste a key from Google AI Studio in API Key Settings or set API_KEY in .env."
    );
  }
  return new GoogleGenAI({ apiKey });
};

const formatGeminiError = (err: unknown): Error => {
  const raw = err instanceof Error ? err.message : String(err);
  if (
    raw.includes("API_KEY_INVALID") ||
    raw.includes("API key not valid") ||
    raw.includes("401") ||
    raw.includes("403")
  ) {
    return new Error(
      "Your Gemini API key was rejected (invalid, expired, or lacking permission). Generate a new key in Google AI Studio and update .env or API Key Settings."
    );
  }
  if (raw.includes("429") || raw.includes("RESOURCE_EXHAUSTED") || raw.includes("quota")) {
    return new Error(
      "Gemini API quota exceeded (429). Wait a moment or check your billing/quota in Google AI Studio."
    );
  }
  if (raw.includes("503") || raw.includes("UNAVAILABLE") || raw.includes("high demand")) {
    return new Error(
      "Google Gemini servers are temporarily overloaded (503). Wait a few seconds and click Retry."
    );
  }
  return err instanceof Error ? err : new Error(raw);
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const generateContentSafe = async (
  contents: string,
  config?: Record<string, unknown>
) => {
  const ai = getAiClient();
  const primaryModel = getConfiguredModel();
  const modelsToTry = [
    primaryModel,
    ...FALLBACK_MODELS.filter((m) => m !== primaryModel)
  ];

  let lastError: unknown;
  for (let i = 0; i < modelsToTry.length; i++) {
    const model = modelsToTry[i];
    try {
      return await ai.models.generateContent({
        model,
        contents,
        ...(config ? { config } : {})
      });
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isRetriable =
        msg.includes("404") ||
        msg.includes("not found") ||
        msg.includes("not supported") ||
        msg.includes("deprecated") ||
        msg.includes("503") ||
        msg.includes("UNAVAILABLE") ||
        msg.includes("high demand") ||
        msg.includes("overloaded");
      if (!isRetriable) {
        throw formatGeminiError(err);
      }
      if (i < modelsToTry.length - 1) {
        await sleep(350);
      }
    }
  }
  throw formatGeminiError(lastError);
};

// --- Writing Analysis ---
export const generateWritingTopic = async (
  type: string,
  level: ExamLevel = "C1"
): Promise<string> => {
  const info = EXAM_LEVELS[level];
  const isEssay = type.toLowerCase().includes("essay");

  const levelSpecificInstructions =
    level === "B2"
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
  return response.text?.trim() || info.defaultWritingTopic;
};

export const analyzeWriting = async (
  text: string,
  topic: string,
  type: string = "Essay",
  level: ExamLevel = "C1"
): Promise<WritingFeedback> => {
  const info = EXAM_LEVELS[level];
  const [minWords, maxWords] = info.writingWordRange;
  const actualWords = text.trim() ? text.trim().split(/\s+/).length : 0;

  const prompt = `
    Act as an official Cambridge ${info.examName} Writing examiner.
    Grade the following text strictly against **${level} (${info.cefrLabel})** Cambridge Assessment criteria — NOT a higher or lower CEFR level.
    Task type: **${type}**
    Target word count: **${minWords}–${maxWords} words** (candidate wrote ${actualWords} words).
    Prompt: "${topic}"

    Specific checks based on task type & level:
    - Essay (${level === "B2" ? "B2 Part 1: must address both given points + the candidate's own third idea + clear opinion" : "C1 Part 1: must discuss two points clearly, evaluate them, and conclude which is most significant"}).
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
    responseMimeType: "application/json",
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        score: { type: Type.NUMBER },
        bandScore: { type: Type.STRING },
        coherence: { type: Type.STRING },
        grammar: { type: Type.STRING },
        vocabulary: { type: Type.STRING },
        improvedVersion: { type: Type.STRING }
      },
      required: ["score", "bandScore", "coherence", "grammar", "vocabulary", "improvedVersion"]
    }
  });

  if (response.text) {
    return JSON.parse(response.text) as WritingFeedback;
  }
  throw new Error("Failed to analyze writing");
};

// --- Vocabulary Generation ---
export const generateVocabCards = async (
  topic: string,
  level: ExamLevel = "C1"
): Promise<VocabCard[]> => {
  const info = EXAM_LEVELS[level];
  const levelGuidance =
    level === "B2"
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
    responseMimeType: "application/json",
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
          usageContext: { type: Type.STRING }
        },
        required: [
          "word",
          "definition",
          "example",
          "czechTranslation",
          "memoryAid",
          "usageContext"
        ]
      }
    }
  });

  if (response.text) {
    return JSON.parse(response.text) as VocabCard[];
  }
  return [];
};

// --- Use of English ---
export const generateUseOfEnglish = async (
  level: ExamLevel = "C1",
  forcedPart?: UseOfEnglishPart
): Promise<UseOfEnglishExercise> => {
  const info = EXAM_LEVELS[level];
  const parts: UseOfEnglishPart[] = [
    "multiple_choice_cloze",
    "open_cloze",
    "word_formation",
    "key_word_transformation"
  ];
  const selectedPart = forcedPart || parts[Math.floor(Math.random() * parts.length)];

  const wordLimitRule = level === "B2" ? "2 to 5 words" : "3 to 6 words";
  const levelFlavor =
    level === "B2"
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
- Double-check that the word count of 'correctAnswer' is strictly within ${wordLimitRule} (contractions like "don't" count as 2 words).`
  };

  const prompt = `Generate an authentic ${info.examName} **Use of English** exercise for type: "${selectedPart}".

${levelFlavor}

${partInstructions[selectedPart]}

For every item, provide a clear, helpful 'explanation' explaining the grammar/vocabulary rule so the learner understands why the answer is right.`;

  const response = await generateContentSafe(prompt, {
    responseMimeType: "application/json",
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        type: { type: Type.STRING, enum: parts },
        title: { type: Type.STRING },
        text: {
          type: Type.STRING,
          description:
            "Main passage with gaps [1]..[6]. Empty string for key_word_transformation."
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
              explanation: { type: Type.STRING }
            },
            required: ["id", "question", "correctAnswer", "explanation"]
          }
        }
      },
      required: ["type", "title", "items"]
    }
  });

  if (response.text) {
    const parsed = JSON.parse(response.text) as UseOfEnglishExercise;
    parsed.type = selectedPart;
    return parsed;
  }
  throw new Error("Failed to generate Use of English");
};

// --- Reading ---
export const generateReading = async (
  level: ExamLevel = "C1",
  part: ReadingPart = "multiple_choice"
): Promise<ReadingExercise> => {
  const info = EXAM_LEVELS[level];
  const partLabel =
    info.readingParts.find((p) => p.id === part)?.label || "Reading Comprehension";

  const levelTone =
    level === "B2"
      ? `Calibrate vocabulary, sentence complexity, and distractors strictly to **Cambridge B2 First (FCE)** (upper-intermediate, engaging magazine/newspaper/lifestyle articles, clear narrative or opinion pieces).`
      : `Calibrate vocabulary, sentence complexity, and distractors strictly to **Cambridge C1 Advanced (CAE)** (advanced, dense analytical, scientific, cultural, or sociological prose with subtle inference and nuanced tone).`;

  let partSpec = "";
  if (part === "multiple_choice") {
    partSpec = `Generate a ${info.shortName} **${partLabel}** exercise:
- 'text': a cohesive article of approx ${level === "B2" ? "260–310" : "290–350"} words divided into 3–4 paragraphs.
- 'instructions': brief exam-style instruction (e.g., "Read the article and choose the answer (A, B, C or D) which you think fits best according to the text.").
- 'questions': 4 multiple-choice questions (id 1..4) testing detail, writer's opinion, attitude, purpose, or implication.
  - Each question has exactly 4 'options' (plain text without A/B/C/D prefix).
  - 'correctAnswerIndex' is 0, 1, 2, or 3.
  - 'explanation' clearly explains why the correct answer is right AND why the main distractors are wrong.`;
  } else if (part === "gapped_text") {
    const unit = level === "B2" ? "sentences" : "short paragraphs (2 sentences each)";
    partSpec = `Generate a ${info.shortName} **${partLabel}** exercise:
- 'text': an article of approx ${level === "B2" ? "240–290" : "270–330"} words with 4 numbered gaps placed clearly in the text as [1], [2], [3], and [4].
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
- 'sections': exactly 4 objects with labels "A", "B", "C", "D", each with a short 'title' (e.g. a person's name or subheading) and 'content' (${level === "B2" ? "75–95" : "90–115"} words).
- 'questions': 6 statements (id 1..6), e.g., "Which section/person mentions...?"
  - 'options': ["A", "B", "C", "D"]
  - 'correctAnswerIndex': 0 for A, 1 for B, 2 for C, 3 for D (distribute across A–D; sections may be used more than once).
  - 'explanation': quote or paraphrase the exact evidence in the matching section and explain why tempting distractors in other sections don't match.`;
  }

  const prompt = `${levelTone}

${partSpec}`;

  const response = await generateContentSafe(prompt, {
    responseMimeType: "application/json",
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        part: {
          type: Type.STRING,
          enum: ["multiple_choice", "gapped_text", "multiple_matching"]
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
              content: { type: Type.STRING }
            },
            required: ["label", "content"]
          }
        },
        candidateSentences: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              text: { type: Type.STRING }
            },
            required: ["label", "text"]
          }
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
              explanation: { type: Type.STRING }
            },
            required: ["id", "questionText", "options", "correctAnswerIndex", "explanation"]
          }
        }
      },
      required: ["part", "title", "text", "questions"]
    }
  });

  if (response.text) {
    const parsed = JSON.parse(response.text) as ReadingExercise;
    parsed.part = part;
    return parsed;
  }
  throw new Error("Failed to generate Reading");
};
