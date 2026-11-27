// index.tsx
import React7 from "react";
import ReactDOM from "react-dom/client";

// App.tsx
import { useState as useState6, useEffect as useEffect5 } from "react";

// types.ts
var EXAM_LEVELS = {
  B2: {
    code: "B2",
    examName: "Cambridge B2 First (FCE)",
    shortName: "B2 First",
    cefrLabel: "Upper-Intermediate",
    writingWordRange: [140, 190],
    writingTypes: [
      "Essay (Part 1)",
      "Article",
      "Formal Email / Letter",
      "Informal Email / Letter",
      "Report",
      "Review"
    ],
    defaultWritingTopic: 'In your English class you have been talking about the environment. Now your English teacher has asked you to write an essay: "Every country should invest more money in public transport than in building new roads." Write about: 1. pollution, 2. convenience for people, 3. your own idea.',
    keyWordRange: "2 to 5 words",
    readingParts: [
      { id: "multiple_choice", label: "Part 5: Multiple Choice", shortLabel: "Part 5" },
      { id: "gapped_text", label: "Part 6: Gapped Text (Sentences)", shortLabel: "Part 6" },
      { id: "multiple_matching", label: "Part 7: Multiple Matching", shortLabel: "Part 7" }
    ],
    vocabTopics: [
      "Travel & Holidays",
      "Health & Fitness",
      "Technology in Daily Life",
      "Education & Studying",
      "Environment & Nature",
      "Work & Careers",
      "Entertainment & Media",
      "Friends & Relationships",
      "Shopping & Money",
      "Hobbies & Free Time"
    ],
    dashboardTagline: "Ready to ace Cambridge B2 First (FCE)? Practice realistic Parts 1\u20137 reading, grammar, 140\u2013190 word writing tasks, and everyday B2 vocabulary."
  },
  C1: {
    code: "C1",
    examName: "Cambridge C1 Advanced (CAE)",
    shortName: "C1 Advanced",
    cefrLabel: "Advanced",
    writingWordRange: [220, 260],
    writingTypes: [
      "Essay (Part 1)",
      "Report",
      "Proposal",
      "Review",
      "Formal Letter / Email",
      "Informal Letter / Email"
    ],
    defaultWritingTopic: "Your class has attended a panel discussion on ways governments can encourage people to adopt healthier lifestyles. Write an essay discussing two of the following methods (public health campaigns, taxes on unhealthy food, free sports facilities) and explain which method is more effective, giving reasons to support your opinion.",
    keyWordRange: "3 to 6 words",
    readingParts: [
      { id: "multiple_choice", label: "Part 5: Multiple Choice", shortLabel: "Part 5" },
      { id: "gapped_text", label: "Part 6: Gapped Text (Paragraphs)", shortLabel: "Part 6" },
      { id: "multiple_matching", label: "Part 8: Multiple Matching", shortLabel: "Part 8" }
    ],
    vocabTopics: [
      "Advanced Technology & AI",
      "Environmental Sustainability",
      "Global Economics",
      "Social Psychology",
      "Urban Development",
      "Legal Systems",
      "Art & Aesthetics",
      "Media & Censorship",
      "Education Systems",
      "Workplace Ethics"
    ],
    dashboardTagline: "Ready to master Cambridge C1 Advanced (CAE)? Practice nuanced Use of English, dense reading passages, 220\u2013260 word writing tasks, and high-yield C1 vocabulary."
  }
};

// themes.ts
var THEMES = {
  indigo: {
    id: "indigo",
    name: "Indigo",
    swatch: "#4f46e5",
    vars: {
      "--theme-accent": "#4f46e5",
      "--theme-accent-hover": "#4338ca",
      "--theme-accent-soft": "#eef2ff",
      "--theme-accent-soft-hover": "#e0e7ff",
      "--theme-accent-soft-text": "#4338ca",
      "--theme-accent-border": "#a5b4fc",
      "--theme-gradient-from": "#4f46e5",
      "--theme-gradient-to": "#0891b2",
      "--theme-text-gradient-from": "#818cf8",
      "--theme-text-gradient-to": "#22d3ee",
      "--theme-sidebar-bg": "#0f172a",
      "--theme-sidebar-surface": "#1e293b",
      "--theme-sidebar-surface-hover": "#334155",
      "--theme-sidebar-border": "#1e293b",
      "--theme-sidebar-muted": "#94a3b8",
      "--theme-page-bg": "#f8fafc",
      "--theme-card-border": "#e2e8f0",
      "--theme-ring": "rgba(79, 70, 229, 0.35)"
    }
  },
  pink: {
    id: "pink",
    name: "Rose Pink",
    swatch: "#ec4899",
    vars: {
      "--theme-accent": "#db2777",
      "--theme-accent-hover": "#be185d",
      "--theme-accent-soft": "#fce7f3",
      "--theme-accent-soft-hover": "#fbcfe8",
      "--theme-accent-soft-text": "#be185d",
      "--theme-accent-border": "#f9a8d4",
      "--theme-gradient-from": "#ec4899",
      "--theme-gradient-to": "#f43f5e",
      "--theme-text-gradient-from": "#f9a8d4",
      "--theme-text-gradient-to": "#fda4af",
      "--theme-sidebar-bg": "#3b0d25",
      "--theme-sidebar-surface": "#561537",
      "--theme-sidebar-surface-hover": "#6f1d48",
      "--theme-sidebar-border": "#5c183c",
      "--theme-sidebar-muted": "#f5b8d5",
      "--theme-page-bg": "#fff5f8",
      "--theme-card-border": "#fbcfe8",
      "--theme-ring": "rgba(219, 39, 119, 0.35)"
    }
  },
  lavender: {
    id: "lavender",
    name: "Lavender",
    swatch: "#8b5cf6",
    vars: {
      "--theme-accent": "#7c3aed",
      "--theme-accent-hover": "#6d28d9",
      "--theme-accent-soft": "#f3e8ff",
      "--theme-accent-soft-hover": "#e9d5ff",
      "--theme-accent-soft-text": "#6d28d9",
      "--theme-accent-border": "#c4b5fd",
      "--theme-gradient-from": "#7c3aed",
      "--theme-gradient-to": "#c026d3",
      "--theme-text-gradient-from": "#c4b5fd",
      "--theme-text-gradient-to": "#f0abfc",
      "--theme-sidebar-bg": "#1e1136",
      "--theme-sidebar-surface": "#2f1c52",
      "--theme-sidebar-surface-hover": "#41276e",
      "--theme-sidebar-border": "#341f5a",
      "--theme-sidebar-muted": "#c4b5fd",
      "--theme-page-bg": "#faf7ff",
      "--theme-card-border": "#e9d5ff",
      "--theme-ring": "rgba(124, 58, 237, 0.35)"
    }
  },
  emerald: {
    id: "emerald",
    name: "Emerald",
    swatch: "#10b981",
    vars: {
      "--theme-accent": "#059669",
      "--theme-accent-hover": "#047857",
      "--theme-accent-soft": "#d1fae5",
      "--theme-accent-soft-hover": "#a7f3d0",
      "--theme-accent-soft-text": "#047857",
      "--theme-accent-border": "#6ee7b7",
      "--theme-gradient-from": "#059669",
      "--theme-gradient-to": "#0d9488",
      "--theme-text-gradient-from": "#6ee7b7",
      "--theme-text-gradient-to": "#5eead4",
      "--theme-sidebar-bg": "#072a22",
      "--theme-sidebar-surface": "#0d3f33",
      "--theme-sidebar-surface-hover": "#145646",
      "--theme-sidebar-border": "#10473a",
      "--theme-sidebar-muted": "#a7f3d0",
      "--theme-page-bg": "#f3fcf8",
      "--theme-card-border": "#cceee0",
      "--theme-ring": "rgba(5, 150, 105, 0.35)"
    }
  },
  sunset: {
    id: "sunset",
    name: "Coral Sunset",
    swatch: "#f97316",
    vars: {
      "--theme-accent": "#ea580c",
      "--theme-accent-hover": "#c2410c",
      "--theme-accent-soft": "#ffedd5",
      "--theme-accent-soft-hover": "#fed7aa",
      "--theme-accent-soft-text": "#c2410c",
      "--theme-accent-border": "#fdba74",
      "--theme-gradient-from": "#ea580c",
      "--theme-gradient-to": "#f59e0b",
      "--theme-text-gradient-from": "#fdba74",
      "--theme-text-gradient-to": "#fde047",
      "--theme-sidebar-bg": "#2b150b",
      "--theme-sidebar-surface": "#432112",
      "--theme-sidebar-surface-hover": "#5a2e1a",
      "--theme-sidebar-border": "#4a2515",
      "--theme-sidebar-muted": "#fed7aa",
      "--theme-page-bg": "#fffaf5",
      "--theme-card-border": "#fed7aa",
      "--theme-ring": "rgba(234, 88, 12, 0.35)"
    }
  },
  ocean: {
    id: "ocean",
    name: "Ocean",
    swatch: "#0ea5e9",
    vars: {
      "--theme-accent": "#0284c7",
      "--theme-accent-hover": "#0369a1",
      "--theme-accent-soft": "#e0f2fe",
      "--theme-accent-soft-hover": "#bae6fd",
      "--theme-accent-soft-text": "#0369a1",
      "--theme-accent-border": "#7dd3fc",
      "--theme-gradient-from": "#0284c7",
      "--theme-gradient-to": "#06b6d4",
      "--theme-text-gradient-from": "#7dd3fc",
      "--theme-text-gradient-to": "#67e8f9",
      "--theme-sidebar-bg": "#092136",
      "--theme-sidebar-surface": "#113352",
      "--theme-sidebar-surface-hover": "#19466e",
      "--theme-sidebar-border": "#133a5c",
      "--theme-sidebar-muted": "#bae6fd",
      "--theme-page-bg": "#f2f9fe",
      "--theme-card-border": "#cde8f9",
      "--theme-ring": "rgba(2, 132, 199, 0.35)"
    }
  }
};
var THEME_LIST = Object.values(THEMES);
var applyThemeToDocument = (themeId) => {
  const palette = THEMES[themeId] || THEMES.indigo;
  if (typeof document === "undefined")
    return;
  const root2 = document.documentElement;
  Object.entries(palette.vars).forEach(([key, value]) => {
    root2.style.setProperty(key, value);
  });
};

// services/gemini.ts
import { GoogleGenAI, Type } from "@google/genai";
var CUSTOM_API_KEY_STORAGE = "custom_gemini_api_key";
var DEFAULT_MODEL = "gemini-flash-latest";
var FALLBACK_MODELS = ["gemini-3.5-flash-lite", "gemini-2.5-flash"];
var getEnv = () => {
  if (typeof window !== "undefined" && window.process && window.process.env) {
    return window.process.env;
  }
  return {};
};
var getCustomApiKey = () => {
  if (typeof window === "undefined")
    return "";
  try {
    return window.localStorage.getItem(CUSTOM_API_KEY_STORAGE)?.trim() || "";
  } catch {
    return "";
  }
};
var setCustomApiKey = (key) => {
  if (typeof window === "undefined")
    return;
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
var getEffectiveApiKey = () => {
  const custom = getCustomApiKey();
  if (custom)
    return custom;
  const env = getEnv();
  return (env.API_KEY || env.GEMINI_API_KEY || "").trim();
};
var hasApiKey = () => getEffectiveApiKey().length > 0;
var getConfiguredModel = () => {
  const env = getEnv();
  return (env.GEMINI_MODEL || "").trim() || DEFAULT_MODEL;
};
var getAiClient = () => {
  const apiKey = getEffectiveApiKey();
  if (!apiKey) {
    throw new Error(
      "Missing Gemini API key. Paste a key from Google AI Studio in API Key Settings or set API_KEY in .env."
    );
  }
  return new GoogleGenAI({ apiKey });
};
var formatGeminiError = (err) => {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes("API_KEY_INVALID") || raw.includes("API key not valid") || raw.includes("401") || raw.includes("403")) {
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
var sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
var generateContentSafe = async (contents, config) => {
  const ai = getAiClient();
  const primaryModel = getConfiguredModel();
  const modelsToTry = [
    primaryModel,
    ...FALLBACK_MODELS.filter((m) => m !== primaryModel)
  ];
  let lastError;
  for (let i = 0; i < modelsToTry.length; i++) {
    const model = modelsToTry[i];
    try {
      return await ai.models.generateContent({
        model,
        contents,
        ...config ? { config } : {}
      });
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isRetriable = msg.includes("404") || msg.includes("not found") || msg.includes("not supported") || msg.includes("deprecated") || msg.includes("503") || msg.includes("UNAVAILABLE") || msg.includes("high demand") || msg.includes("overloaded");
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
var generateWritingTopic = async (type, level = "C1") => {
  const info = EXAM_LEVELS[level];
  const isEssay = type.toLowerCase().includes("essay");
  const levelSpecificInstructions = level === "B2" ? isEssay ? `Follow the EXACT official Cambridge B2 First (FCE) Writing Part 1 Essay format:
- Start with a brief 1-2 sentence class context.
- Present a clear essay statement or question suitable for upper-intermediate (B2) learners (everyday, relatable topics like education, travel, technology, environment, health, work).
- Provide two specific bullet points to discuss AND a third point literally reading "3. your own idea".
Do NOT include word count instructions.` : `Follow the EXACT official Cambridge B2 First (FCE) Writing Part 2 format for a "${type}":
- Specify who the target reader is (e.g., an English-speaking magazine, an English friend, a college principal, a website).
- Give a realistic B2 everyday/semi-formal scenario (45-65 words) with 2-3 clear content points to cover.
Do NOT include word count instructions.` : isEssay ? `Follow the EXACT official Cambridge C1 Advanced (CAE) Writing Part 1 Essay format:
- Give a brief context (e.g., a panel discussion or lecture).
- State the essay task asking the writer to discuss TWO out of three listed points and explain which is most important/effective, giving reasons.
Do NOT include word count instructions.` : `Follow the EXACT official Cambridge C1 Advanced (CAE) Writing Part 2 format for a "${type}":
- Challenging, nuanced C1 scenario (50-70 words) describing the target reader (magazine, manager, committee, tutor) and specific points to evaluate/address.
Do NOT include word count instructions.`;
  const prompt = `Generate a single, realistic ${info.examName} exam writing prompt for a "${type}".
${levelSpecificInstructions}`;
  const response = await generateContentSafe(prompt);
  return response.text?.trim() || info.defaultWritingTopic;
};
var analyzeWriting = async (text, topic, type = "Essay", level = "C1") => {
  const info = EXAM_LEVELS[level];
  const [minWords, maxWords] = info.writingWordRange;
  const actualWords = text.trim() ? text.trim().split(/\s+/).length : 0;
  const prompt = `
    Act as an official Cambridge ${info.examName} Writing examiner.
    Grade the following text strictly against **${level} (${info.cefrLabel})** Cambridge Assessment criteria \u2014 NOT a higher or lower CEFR level.
    Task type: **${type}**
    Target word count: **${minWords}\u2013${maxWords} words** (candidate wrote ${actualWords} words).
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
    2. 'bandScore': concise summary of the 4 official Cambridge scales (0\u20135 each), e.g. "Content: 4/5 | Comm. Ach.: 4/5 | Org.: 4/5 | Language: 4/5 (16/20)".
    3. 'coherence': feedback on Content, Communicative Achievement, and Organisation.
    4. 'grammar': specific grammatical strengths, mistakes found in the text, and ${level}-level structures to add.
    5. 'vocabulary': feedback on lexical range, collocations, register, and ${level}-appropriate upgrades.
    6. 'improvedVersion': a model Grade-A ${info.shortName} rewrite (${minWords}\u2013${maxWords} words) keeping the user's ideas.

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
    return JSON.parse(response.text);
  }
  throw new Error("Failed to analyze writing");
};
var generateVocabCards = async (topic, level = "C1") => {
  const info = EXAM_LEVELS[level];
  const levelGuidance = level === "B2" ? `Generate 5 high-yield **B2 First (FCE)** upper-intermediate English words, phrasal verbs, or common collocations related to: "${topic}".
They should be practical, natural, and genuinely useful for B2 Essays, Articles, Reviews, and Speaking Parts 2\u20134 (e.g., 'make an effort', 'put off', 'affordable', 'drawback', 'cope with') \u2014 avoid overly obscure C2/academic jargon.` : `Generate 5 advanced **C1 Advanced (CAE)** English words, phrasal verbs, or idioms related to: "${topic}".
Focus on sophisticated vocabulary that impresses C1 examiners in Essays, Reports, and Speaking Parts 3\u20134 (e.g., 'ubiquitous', 'exacerbate', 'mitigate', 'stem from').`;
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
    return JSON.parse(response.text);
  }
  return [];
};
var generateUseOfEnglish = async (level = "C1", forcedPart) => {
  const info = EXAM_LEVELS[level];
  const parts = [
    "multiple_choice_cloze",
    "open_cloze",
    "word_formation",
    "key_word_transformation"
  ];
  const selectedPart = forcedPart || parts[Math.floor(Math.random() * parts.length)];
  const wordLimitRule = level === "B2" ? "2 to 5 words" : "3 to 6 words";
  const levelFlavor = level === "B2" ? `Calibrate difficulty strictly to **Cambridge B2 First (FCE)** (upper-intermediate):
- Engaging everyday/magazine topics (travel, hobbies, technology, nature, daily life, work).
- Test classic B2 grammar & vocab: common collocations, phrasal verbs, prepositions, conditionals, passive voice, reported speech, modals, gerund vs infinitive, comparatives, and standard word formation prefixes/suffixes.` : `Calibrate difficulty strictly to **Cambridge C1 Advanced (CAE)** (advanced):
- Sophisticated analytical/cultural/scientific topics.
- Test C1 grammar & vocab: subtle lexical precision, idiomatic collocations, inversion, cleft sentences, mixed conditionals, participle clauses, subjunctive, and multi-affix word formation.`;
  const partInstructions = {
    multiple_choice_cloze: `Part 1 (Multiple-Choice Cloze):
- Write a cohesive passage (approx 130\u2013160 words) in 'text' with 6 numbered gaps formatted exactly as [1], [2], [3], [4], [5], [6].
- 'items' must have 6 objects (id 1..6).
- 'question' should briefly show the short phrase around gap [n] (e.g., "Gap [1]: ...it was [1] to see...").
- 'options' must contain exactly 4 plausible single words or short phrases (do NOT include A/B/C/D prefixes in the option strings).
- 'correctAnswer' must exactly match one of the 4 strings in 'options'.`,
    open_cloze: `Part 2 (Open Cloze):
- Write a cohesive passage (approx 130\u2013160 words) in 'text' with 6 numbered gaps formatted exactly as [1], [2], [3], [4], [5], [6].
- Each gap MUST have a clear, unambiguous SINGLE WORD grammar answer (preposition, auxiliary verb, pronoun, article, conjunction, quantifier, or fixed-phrase word).
- 'items' must have 6 objects (id 1..6). 'question' shows the short context around gap [n]. Omit 'options'.
- 'correctAnswer' must be a single word.`,
    word_formation: `Part 3 (Word Formation):
- Write a cohesive passage (approx 130\u2013160 words) in 'text' with 6 numbered gaps formatted exactly as [1], [2], [3], [4], [5], [6].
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
          description: "Main passage with gaps [1]..[6]. Empty string for key_word_transformation."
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
    const parsed = JSON.parse(response.text);
    parsed.type = selectedPart;
    return parsed;
  }
  throw new Error("Failed to generate Use of English");
};
var generateReading = async (level = "C1", part = "multiple_choice") => {
  const info = EXAM_LEVELS[level];
  const partLabel = info.readingParts.find((p) => p.id === part)?.label || "Reading Comprehension";
  const levelTone = level === "B2" ? `Calibrate vocabulary, sentence complexity, and distractors strictly to **Cambridge B2 First (FCE)** (upper-intermediate, engaging magazine/newspaper/lifestyle articles, clear narrative or opinion pieces).` : `Calibrate vocabulary, sentence complexity, and distractors strictly to **Cambridge C1 Advanced (CAE)** (advanced, dense analytical, scientific, cultural, or sociological prose with subtle inference and nuanced tone).`;
  let partSpec = "";
  if (part === "multiple_choice") {
    partSpec = `Generate a ${info.shortName} **${partLabel}** exercise:
- 'text': a cohesive article of approx ${level === "B2" ? "260\u2013310" : "290\u2013350"} words divided into 3\u20134 paragraphs.
- 'instructions': brief exam-style instruction (e.g., "Read the article and choose the answer (A, B, C or D) which you think fits best according to the text.").
- 'questions': 4 multiple-choice questions (id 1..4) testing detail, writer's opinion, attitude, purpose, or implication.
  - Each question has exactly 4 'options' (plain text without A/B/C/D prefix).
  - 'correctAnswerIndex' is 0, 1, 2, or 3.
  - 'explanation' clearly explains why the correct answer is right AND why the main distractors are wrong.`;
  } else if (part === "gapped_text") {
    const unit = level === "B2" ? "sentences" : "short paragraphs (2 sentences each)";
    partSpec = `Generate a ${info.shortName} **${partLabel}** exercise:
- 'text': an article of approx ${level === "B2" ? "240\u2013290" : "270\u2013330"} words with 4 numbered gaps placed clearly in the text as [1], [2], [3], and [4].
- 'instructions': "Choose from the ${unit} A\u2013E the one which fits each gap [1]\u2013[4]. There is one extra option which you do not need to use."
- 'candidateSentences': exactly 5 objects with labels "A", "B", "C", "D", "E" \u2014 4 of them fit gaps [1]\u2013[4] cleanly via pronouns, linkers, and topic continuity, and 1 is a plausible distractor that does NOT fit any gap. Shuffle their order so answers are not A, B, C, D in sequence!
- 'questions': 4 items (id 1..4):
  - 'questionText': "Which option fits Gap [1]?" (and [2], [3], [4])
  - 'options': ["A", "B", "C", "D", "E"]
  - 'correctAnswerIndex': 0 for A, 1 for B, 2 for C, 3 for D, 4 for E (every gap must have a unique correct index!)
  - 'explanation': explain the exact cohesion clues (pronouns, linking words, reference to preceding/following sentences) that prove the fit.`;
  } else {
    partSpec = `Generate a ${info.shortName} **${partLabel}** exercise:
- 'text': a short 1-2 sentence introduction setting the shared theme (e.g. four people talking about a career change, four travel destinations, etc.).
- 'instructions': "Read the four sections (A\u2013D) and choose which section matches each statement. Sections may be chosen more than once."
- 'sections': exactly 4 objects with labels "A", "B", "C", "D", each with a short 'title' (e.g. a person's name or subheading) and 'content' (${level === "B2" ? "75\u201395" : "90\u2013115"} words).
- 'questions': 6 statements (id 1..6), e.g., "Which section/person mentions...?"
  - 'options': ["A", "B", "C", "D"]
  - 'correctAnswerIndex': 0 for A, 1 for B, 2 for C, 3 for D (distribute across A\u2013D; sections may be used more than once).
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
    const parsed = JSON.parse(response.text);
    parsed.part = part;
    return parsed;
  }
  throw new Error("Failed to generate Reading");
};

// components/WritingModule.tsx
import { useState, useEffect, useRef } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var WritingModule = ({ level, onOpenApiSettings }) => {
  const levelInfo = EXAM_LEVELS[level];
  const [minWords, maxWords] = levelInfo.writingWordRange;
  const [writingType, setWritingType] = useState(levelInfo.writingTypes[0]);
  const [topic, setTopic] = useState(levelInfo.defaultWritingTopic);
  const [essay, setEssay] = useState("");
  const [loading, setLoading] = useState(false);
  const [topicLoading, setTopicLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState(null);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const timerRef = useRef(null);
  useEffect(() => {
    const info = EXAM_LEVELS[level];
    setWritingType(info.writingTypes[0]);
    setTopic(info.defaultWritingTopic);
    setFeedback(null);
    setError(null);
  }, [level]);
  const wordCount = essay.trim() ? essay.trim().split(/\s+/).length : 0;
  const isInWordRange = wordCount >= minWords && wordCount <= maxWords;
  const formatTime = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1e3);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current)
        clearInterval(timerRef.current);
    };
  }, [isActive]);
  const handleTextChange = (e) => {
    const text = e.target.value;
    setEssay(text);
    if (text.length > 0 && !isActive) {
      setIsActive(true);
    }
    if (text.length === 0) {
      setIsActive(false);
    }
  };
  const handleGenerateTopic = async () => {
    setTopicLoading(true);
    setError(null);
    try {
      const newTopic = await generateWritingTopic(writingType, level);
      setTopic(newTopic);
      setEssay("");
      setFeedback(null);
      setSeconds(0);
      setIsActive(false);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Failed to generate topic.");
    } finally {
      setTopicLoading(false);
    }
  };
  const handleAnalyze = async () => {
    if (!essay.trim())
      return;
    setIsActive(false);
    setLoading(true);
    setError(null);
    try {
      const result = await analyzeWriting(essay, topic, writingType, level);
      setFeedback(result);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Error analyzing text.");
    } finally {
      setLoading(false);
    }
  };
  return /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-6 h-full overflow-y-auto pb-10", children: [
    /* @__PURE__ */ jsxs("div", { className: "space-y-4 flex flex-col", children: [
      error && /* @__PURE__ */ jsxs("div", { className: "bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm flex flex-wrap items-center justify-between gap-2", children: [
        /* @__PURE__ */ jsx("span", { children: error }),
        onOpenApiSettings && /* @__PURE__ */ jsx(
          "button",
          {
            onClick: onOpenApiSettings,
            className: "px-3 py-1.5 rounded-lg bg-red-600 text-white font-semibold text-xs hover:bg-red-700",
            children: "API Key Settings"
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "bg-white p-4 rounded-xl shadow-sm border theme-card-border", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center mb-2", children: [
          /* @__PURE__ */ jsxs("label", { className: "block text-sm font-medium text-slate-700", children: [
            "Writing Task Type (",
            levelInfo.shortName,
            ")"
          ] }),
          /* @__PURE__ */ jsxs("span", { className: "text-xs font-semibold px-2 py-0.5 rounded-md theme-accent-soft-bg", children: [
            "Target: ",
            minWords,
            "\u2013",
            maxWords,
            " words"
          ] })
        ] }),
        /* @__PURE__ */ jsx(
          "select",
          {
            value: writingType,
            onChange: (e) => setWritingType(e.target.value),
            className: "w-full p-2.5 bg-white text-slate-900 border border-slate-300 rounded-lg outline-none",
            children: levelInfo.writingTypes.map((t) => /* @__PURE__ */ jsx("option", { value: t, children: t }, t))
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "bg-white p-4 rounded-xl shadow-sm border theme-card-border", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center mb-2", children: [
          /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-slate-700", children: "Topic / Question Prompt" }),
          /* @__PURE__ */ jsx(
            "button",
            {
              onClick: handleGenerateTopic,
              disabled: topicLoading,
              className: "theme-accent-soft-btn px-3.5 py-1.5 rounded-lg font-semibold text-xs transition-colors flex items-center justify-center min-w-[115px]",
              children: topicLoading ? /* @__PURE__ */ jsx("div", { className: "animate-spin h-4 w-4 border-2 theme-spinner rounded-full" }) : `Generate ${level} Prompt`
            }
          )
        ] }),
        /* @__PURE__ */ jsx(
          "textarea",
          {
            value: topic,
            onChange: (e) => setTopic(e.target.value),
            rows: 4,
            className: "w-full p-3 bg-white text-slate-900 border border-slate-300 rounded-lg outline-none text-sm leading-relaxed",
            placeholder: "Enter or generate an exam prompt..."
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "bg-white p-4 rounded-xl shadow-sm border theme-card-border flex-1 flex flex-col", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap justify-between items-center gap-2 mb-2", children: [
          /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-slate-700", children: "Your Answer" }),
          /* @__PURE__ */ jsxs("div", { className: "flex gap-2 text-xs font-mono text-slate-600", children: [
            /* @__PURE__ */ jsxs(
              "span",
              {
                className: `px-2.5 py-1 rounded-md font-semibold ${wordCount === 0 ? "bg-slate-100 text-slate-500" : isInWordRange ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`,
                children: [
                  "WORDS: ",
                  wordCount,
                  " / ",
                  minWords,
                  "\u2013",
                  maxWords
                ]
              }
            ),
            /* @__PURE__ */ jsxs("span", { className: "bg-slate-100 px-2.5 py-1 rounded-md", children: [
              "TIME: ",
              /* @__PURE__ */ jsx("b", { className: "theme-accent-text", children: formatTime(seconds) })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsx(
          "textarea",
          {
            value: essay,
            onChange: handleTextChange,
            className: "w-full flex-1 p-4 bg-white text-slate-900 border border-slate-300 rounded-lg outline-none resize-none min-h-[260px]",
            placeholder: `Start writing your ${levelInfo.shortName} ${writingType} here...`
          }
        ),
        /* @__PURE__ */ jsxs("div", { className: "mt-4 flex justify-between items-center", children: [
          /* @__PURE__ */ jsx(
            "button",
            {
              onClick: () => {
                setSeconds(0);
                setEssay("");
                setIsActive(false);
              },
              className: "text-slate-400 hover:text-red-500 text-sm transition-colors",
              children: "Reset draft"
            }
          ),
          /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: handleAnalyze,
              disabled: loading || !essay.trim(),
              className: "theme-accent-bg text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2",
              children: [
                loading ? "Analyzing..." : `Analyze (${level})`,
                !loading && /* @__PURE__ */ jsx("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx(
                  "path",
                  {
                    strokeLinecap: "round",
                    strokeLinejoin: "round",
                    strokeWidth: 2,
                    d: "M13 10V3L4 14h7v7l9-11h-7z"
                  }
                ) })
              ]
            }
          )
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "space-y-6", children: feedback ? /* @__PURE__ */ jsxs("div", { className: "bg-white rounded-xl shadow-lg border theme-card-border overflow-hidden", children: [
      /* @__PURE__ */ jsxs("div", { className: "theme-gradient p-6 text-white flex flex-wrap justify-between items-center gap-4", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h3", { className: "text-2xl font-bold", children: "Analysis Result" }),
          /* @__PURE__ */ jsxs("p", { className: "opacity-90 text-sm", children: [
            "Target Level: ",
            levelInfo.examName
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-3 w-full md:w-auto", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex-1 md:flex-none flex flex-col items-center bg-white/15 px-4 py-2 rounded-lg backdrop-blur-sm border border-white/25", children: [
            /* @__PURE__ */ jsx("span", { className: "text-xs md:text-sm font-bold text-center leading-tight", children: feedback.bandScore }),
            /* @__PURE__ */ jsx("span", { className: "text-[10px] font-medium uppercase opacity-80 mt-1", children: "Cambridge Band" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center bg-white theme-accent-text px-4 py-2 rounded-lg shadow-inner", children: [
            /* @__PURE__ */ jsx("span", { className: "text-2xl font-black", children: feedback.score }),
            /* @__PURE__ */ jsx("span", { className: "text-[10px] font-semibold uppercase opacity-75", children: "Score" })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "p-6 space-y-6", children: [
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4", children: [
          /* @__PURE__ */ jsxs("div", { className: "bg-slate-50 p-4 rounded-lg", children: [
            /* @__PURE__ */ jsx("h4", { className: "font-bold text-slate-700 mb-2 text-sm uppercase", children: "Grammar" }),
            /* @__PURE__ */ jsx("p", { className: "text-sm text-slate-600", children: feedback.grammar })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "bg-slate-50 p-4 rounded-lg", children: [
            /* @__PURE__ */ jsx("h4", { className: "font-bold text-slate-700 mb-2 text-sm uppercase", children: "Vocabulary" }),
            /* @__PURE__ */ jsx("p", { className: "text-sm text-slate-600", children: feedback.vocabulary })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "bg-slate-50 p-4 rounded-lg", children: [
            /* @__PURE__ */ jsx("h4", { className: "font-bold text-slate-700 mb-2 text-sm uppercase", children: "Content & Coherence" }),
            /* @__PURE__ */ jsx("p", { className: "text-sm text-slate-600", children: feedback.coherence })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsxs("h4", { className: "font-bold theme-accent-text mb-2 text-lg", children: [
            "Improved ",
            levelInfo.shortName,
            " Model Version"
          ] }),
          /* @__PURE__ */ jsx("div", { className: "theme-accent-soft-bg p-6 rounded-xl text-slate-800 leading-relaxed border-l-4 theme-accent-border italic whitespace-pre-wrap", children: feedback.improvedVersion })
        ] })
      ] })
    ] }) : /* @__PURE__ */ jsxs("div", { className: "h-full min-h-[300px] flex flex-col items-center justify-center text-slate-400 p-8 border-2 border-dashed theme-card-border rounded-xl bg-white/70", children: [
      /* @__PURE__ */ jsx(
        "svg",
        {
          className: "w-16 h-16 mb-4 opacity-50",
          fill: "none",
          stroke: "currentColor",
          viewBox: "0 0 24 24",
          children: /* @__PURE__ */ jsx(
            "path",
            {
              strokeLinecap: "round",
              strokeLinejoin: "round",
              strokeWidth: 2,
              d: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            }
          )
        }
      ),
      /* @__PURE__ */ jsx("p", { className: "text-lg font-medium text-slate-600", children: "Your feedback will appear here" }),
      /* @__PURE__ */ jsxs("p", { className: "text-sm mt-2 max-w-xs text-center", children: [
        "Select a ",
        levelInfo.shortName,
        " task type, write ",
        minWords,
        "\u2013",
        maxWords,
        " words, and get instant Cambridge-style examiner grading."
      ] })
    ] }) })
  ] });
};

// components/UseOfEnglishModule.tsx
import { useState as useState2, useEffect as useEffect2, useCallback } from "react";
import { Fragment, jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
var PART_OPTIONS = [
  { id: "random", label: "Random Part" },
  { id: "multiple_choice_cloze", label: "Part 1: Cloze" },
  { id: "open_cloze", label: "Part 2: Open Cloze" },
  { id: "word_formation", label: "Part 3: Word Form." },
  { id: "key_word_transformation", label: "Part 4: Key Word" }
];
var PART_LABELS = {
  multiple_choice_cloze: "Part 1: Multiple-Choice Cloze",
  open_cloze: "Part 2: Open Cloze",
  word_formation: "Part 3: Word Formation",
  key_word_transformation: "Part 4: Key Word Transformation"
};
var UseOfEnglishModule = ({ level, onDone, onOpenApiSettings }) => {
  const [selectedPart, setSelectedPart] = useState2("random");
  const [exercise, setExercise] = useState2(null);
  const [userAnswers, setUserAnswers] = useState2({});
  const [submitted, setSubmitted] = useState2(false);
  const [loading, setLoading] = useState2(false);
  const [error, setError] = useState2(null);
  const levelInfo = EXAM_LEVELS[level];
  const loadExercise = useCallback(
    async (partChoice = selectedPart) => {
      setLoading(true);
      setSubmitted(false);
      setUserAnswers({});
      setError(null);
      try {
        const forcedPart = partChoice === "random" ? void 0 : partChoice;
        const data = await generateUseOfEnglish(level, forcedPart);
        setExercise(data);
      } catch (e) {
        console.error(e);
        setExercise(null);
        setError(e instanceof Error ? e.message : "Failed to load exercise.");
      } finally {
        setLoading(false);
      }
    },
    [level, selectedPart]
  );
  useEffect2(() => {
    loadExercise(selectedPart);
  }, [level, selectedPart, loadExercise]);
  const handleAnswer = (id, value) => {
    setUserAnswers((prev) => ({ ...prev, [id]: value }));
  };
  const handleSubmit = () => {
    setSubmitted(true);
  };
  const normalize = (val) => val.trim().replace(/\s+/g, " ").toLowerCase();
  const correctCount = exercise ? exercise.items.filter(
    (item) => normalize(userAnswers[item.id] || "") === normalize(item.correctAnswer)
  ).length : 0;
  return /* @__PURE__ */ jsxs2("div", { className: "max-w-3xl mx-auto p-2 md:p-4 pb-20 overflow-y-auto h-full", children: [
    !onDone && /* @__PURE__ */ jsx2("div", { className: "mb-5 flex flex-wrap gap-2", children: PART_OPTIONS.map((opt) => {
      const active = selectedPart === opt.id;
      return /* @__PURE__ */ jsx2(
        "button",
        {
          onClick: () => setSelectedPart(opt.id),
          disabled: loading,
          className: `px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${active ? "theme-accent-bg text-white border-transparent shadow-sm" : "bg-white text-slate-600 theme-card-border hover:bg-slate-50"}`,
          children: opt.label
        },
        opt.id
      );
    }) }),
    loading && /* @__PURE__ */ jsxs2("div", { className: "flex flex-col items-center justify-center py-24 gap-3", children: [
      /* @__PURE__ */ jsx2("div", { className: "animate-spin h-10 w-10 border-4 theme-spinner rounded-full" }),
      /* @__PURE__ */ jsxs2("p", { className: "text-sm text-slate-500", children: [
        "Generating ",
        levelInfo.shortName,
        " exercise..."
      ] })
    ] }),
    !loading && error && /* @__PURE__ */ jsxs2("div", { className: "bg-white border border-red-200 rounded-2xl p-6 text-center shadow-sm space-y-4", children: [
      /* @__PURE__ */ jsx2("p", { className: "text-red-600 font-semibold", children: error }),
      /* @__PURE__ */ jsxs2("div", { className: "flex justify-center gap-3 flex-wrap", children: [
        /* @__PURE__ */ jsx2(
          "button",
          {
            onClick: () => loadExercise(selectedPart),
            className: "px-4 py-2 rounded-lg theme-accent-bg text-white font-semibold text-sm",
            children: "Retry"
          }
        ),
        onOpenApiSettings && /* @__PURE__ */ jsx2(
          "button",
          {
            onClick: onOpenApiSettings,
            className: "px-4 py-2 rounded-lg theme-accent-soft-btn font-semibold text-sm",
            children: "API Key Settings"
          }
        )
      ] })
    ] }),
    !loading && exercise && /* @__PURE__ */ jsxs2(Fragment, { children: [
      /* @__PURE__ */ jsxs2("div", { className: "mb-6 flex flex-wrap justify-between items-start gap-3", children: [
        /* @__PURE__ */ jsxs2("div", { children: [
          /* @__PURE__ */ jsxs2("div", { className: "flex flex-wrap items-center gap-2", children: [
            /* @__PURE__ */ jsx2("span", { className: "text-xs font-bold tracking-wider uppercase theme-accent-soft-bg px-2.5 py-1 rounded-md", children: levelInfo.shortName }),
            /* @__PURE__ */ jsx2("span", { className: "text-xs font-bold text-slate-600 tracking-wider uppercase bg-slate-100 px-2.5 py-1 rounded-md", children: PART_LABELS[exercise.type] || exercise.type.replace(/_/g, " ") })
          ] }),
          /* @__PURE__ */ jsx2("h2", { className: "text-2xl font-bold text-slate-800 mt-2", children: exercise.title })
        ] }),
        !onDone && /* @__PURE__ */ jsxs2(
          "button",
          {
            onClick: () => loadExercise(selectedPart),
            className: "text-sm text-slate-500 hover:text-slate-800 flex items-center gap-1.5 bg-white px-3 py-2 rounded-lg border theme-card-border shadow-sm",
            children: [
              /* @__PURE__ */ jsx2("svg", { className: "w-4 h-4", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx2(
                "path",
                {
                  strokeLinecap: "round",
                  strokeLinejoin: "round",
                  strokeWidth: 2,
                  d: "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                }
              ) }),
              "New Exercise"
            ]
          }
        )
      ] }),
      exercise.type === "key_word_transformation" && /* @__PURE__ */ jsxs2("div", { className: "mb-5 p-3.5 rounded-xl theme-accent-soft-bg border theme-accent-border text-sm", children: [
        /* @__PURE__ */ jsxs2("strong", { children: [
          levelInfo.shortName,
          " Part 4 Rule:"
        ] }),
        " Complete the second sentence so it has a similar meaning to the first sentence, using ",
        /* @__PURE__ */ jsx2("strong", { children: levelInfo.keyWordRange }),
        " ",
        "including the given KEY WORD (do not change the key word)."
      ] }),
      exercise.text && /* @__PURE__ */ jsx2("div", { className: "bg-white p-6 rounded-xl shadow-sm border theme-card-border mb-6 font-serif text-lg leading-relaxed text-slate-700 whitespace-pre-wrap", children: exercise.text }),
      /* @__PURE__ */ jsx2("div", { className: "space-y-4", children: exercise.items.map((item) => {
        const isCorrect = normalize(userAnswers[item.id] || "") === normalize(item.correctAnswer);
        const isMultipleChoice = exercise.type === "multiple_choice_cloze";
        return /* @__PURE__ */ jsx2(
          "div",
          {
            className: `p-4 rounded-xl border transition-colors ${submitted ? isCorrect ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200" : "bg-white theme-card-border"}`,
            children: /* @__PURE__ */ jsxs2("div", { className: "flex flex-col md:flex-row gap-4 items-start md:items-center justify-between", children: [
              /* @__PURE__ */ jsxs2("div", { className: "flex-1", children: [
                /* @__PURE__ */ jsxs2("div", { className: "font-medium text-slate-800 mb-1 flex items-start gap-2", children: [
                  /* @__PURE__ */ jsx2("span", { className: "inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-xs font-bold shrink-0 mt-0.5", children: item.id }),
                  /* @__PURE__ */ jsx2("span", { className: "whitespace-pre-line", children: item.question })
                ] }),
                submitted && !isCorrect && /* @__PURE__ */ jsxs2("div", { className: "text-sm text-red-600 mt-2 ml-8", children: [
                  "Correct answer: ",
                  /* @__PURE__ */ jsx2("span", { className: "font-bold", children: item.correctAnswer })
                ] }),
                submitted && /* @__PURE__ */ jsx2("p", { className: "text-xs text-slate-600 mt-2 ml-8 italic", children: item.explanation })
              ] }),
              /* @__PURE__ */ jsx2("div", { className: "w-full md:w-56 shrink-0", children: isMultipleChoice && item.options ? /* @__PURE__ */ jsxs2(
                "select",
                {
                  disabled: submitted,
                  className: "w-full p-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 outline-none",
                  onChange: (e) => handleAnswer(item.id, e.target.value),
                  value: userAnswers[item.id] || "",
                  children: [
                    /* @__PURE__ */ jsx2("option", { value: "", children: "Select..." }),
                    item.options.map((opt) => /* @__PURE__ */ jsx2("option", { value: opt, children: opt }, opt))
                  ]
                }
              ) : /* @__PURE__ */ jsx2(
                "input",
                {
                  type: "text",
                  disabled: submitted,
                  className: "w-full p-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 outline-none",
                  placeholder: exercise.type === "key_word_transformation" ? `Type ${levelInfo.keyWordRange}...` : "Type your answer...",
                  value: userAnswers[item.id] || "",
                  onChange: (e) => handleAnswer(item.id, e.target.value)
                }
              ) })
            ] })
          },
          item.id
        );
      }) }),
      /* @__PURE__ */ jsxs2("div", { className: "mt-8 flex flex-wrap justify-between items-center gap-4", children: [
        submitted ? /* @__PURE__ */ jsxs2("div", { className: "text-sm font-bold px-4 py-2 rounded-xl theme-accent-soft-bg", children: [
          "Score: ",
          correctCount,
          " / ",
          exercise.items.length,
          " correct"
        ] }) : /* @__PURE__ */ jsx2("div", {}),
        /* @__PURE__ */ jsx2("div", { className: "flex gap-3", children: !submitted ? /* @__PURE__ */ jsx2(
          "button",
          {
            onClick: handleSubmit,
            className: "px-6 py-3 theme-accent-bg text-white rounded-xl font-bold shadow-lg transition-transform active:scale-95",
            children: "Check Answers"
          }
        ) : /* @__PURE__ */ jsxs2(Fragment, { children: [
          !onDone && /* @__PURE__ */ jsx2(
            "button",
            {
              onClick: () => loadExercise(selectedPart),
              className: "px-6 py-3 theme-accent-bg text-white rounded-xl font-bold shadow-lg transition-transform active:scale-95",
              children: "Next Exercise \u2192"
            }
          ),
          onDone && /* @__PURE__ */ jsx2(
            "button",
            {
              onClick: onDone,
              className: "px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold shadow-lg transition-transform active:scale-95",
              children: "Next Section \u2192"
            }
          )
        ] }) })
      ] })
    ] })
  ] });
};

// components/ReadingModule.tsx
import { useState as useState3, useEffect as useEffect3, useCallback as useCallback2 } from "react";
import { jsx as jsx3, jsxs as jsxs3 } from "react/jsx-runtime";
var ReadingModule = ({ level, onDone, onOpenApiSettings }) => {
  const [selectedPart, setSelectedPart] = useState3("multiple_choice");
  const [exercise, setExercise] = useState3(null);
  const [selectedAnswers, setSelectedAnswers] = useState3({});
  const [showResults, setShowResults] = useState3(false);
  const [loading, setLoading] = useState3(false);
  const [error, setError] = useState3(null);
  const levelInfo = EXAM_LEVELS[level];
  const loadExercise = useCallback2(
    async (partToLoad = selectedPart) => {
      setLoading(true);
      setShowResults(false);
      setSelectedAnswers({});
      setError(null);
      try {
        const data = await generateReading(level, partToLoad);
        setExercise(data);
      } catch (e) {
        console.error(e);
        setExercise(null);
        setError(e instanceof Error ? e.message : "Failed to load reading exercise.");
      } finally {
        setLoading(false);
      }
    },
    [level, selectedPart]
  );
  useEffect3(() => {
    loadExercise(selectedPart);
  }, [level, selectedPart, loadExercise]);
  const handleSelect = (qId, optionIdx) => {
    if (showResults)
      return;
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };
  const correctCount = exercise ? exercise.questions.filter((q) => selectedAnswers[q.id] === q.correctAnswerIndex).length : 0;
  return /* @__PURE__ */ jsxs3("div", { className: "flex flex-col h-full overflow-hidden", children: [
    !onDone && /* @__PURE__ */ jsxs3("div", { className: "mb-4 flex flex-wrap items-center justify-between gap-2 shrink-0", children: [
      /* @__PURE__ */ jsx3("div", { className: "flex flex-wrap gap-2", children: levelInfo.readingParts.map((part) => {
        const active = selectedPart === part.id;
        return /* @__PURE__ */ jsx3(
          "button",
          {
            onClick: () => setSelectedPart(part.id),
            disabled: loading,
            className: `px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${active ? "theme-accent-bg text-white border-transparent shadow-sm" : "bg-white text-slate-600 theme-card-border hover:bg-slate-50"}`,
            children: part.label
          },
          part.id
        );
      }) }),
      /* @__PURE__ */ jsxs3("span", { className: "text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md theme-accent-soft-bg", children: [
        levelInfo.shortName,
        " Reading"
      ] })
    ] }),
    loading && /* @__PURE__ */ jsxs3("div", { className: "flex-1 flex flex-col items-center justify-center gap-3", children: [
      /* @__PURE__ */ jsx3("div", { className: "animate-spin h-10 w-10 border-4 theme-spinner rounded-full" }),
      /* @__PURE__ */ jsxs3("p", { className: "text-sm text-slate-500", children: [
        "Preparing ",
        levelInfo.shortName,
        " passage..."
      ] })
    ] }),
    !loading && error && /* @__PURE__ */ jsxs3("div", { className: "max-w-lg mx-auto my-auto bg-white border border-red-200 rounded-2xl p-6 text-center shadow-sm space-y-4", children: [
      /* @__PURE__ */ jsx3("p", { className: "text-red-600 font-semibold", children: error }),
      /* @__PURE__ */ jsxs3("div", { className: "flex justify-center gap-3 flex-wrap", children: [
        /* @__PURE__ */ jsx3(
          "button",
          {
            onClick: () => loadExercise(selectedPart),
            className: "px-4 py-2 rounded-lg theme-accent-bg text-white font-semibold text-sm",
            children: "Retry"
          }
        ),
        onOpenApiSettings && /* @__PURE__ */ jsx3(
          "button",
          {
            onClick: onOpenApiSettings,
            className: "px-4 py-2 rounded-lg theme-accent-soft-btn font-semibold text-sm",
            children: "API Key Settings"
          }
        )
      ] })
    ] }),
    !loading && exercise && /* @__PURE__ */ jsxs3("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-0 pb-12 overflow-hidden", children: [
      /* @__PURE__ */ jsxs3("div", { className: "lg:h-full overflow-y-auto bg-white p-6 rounded-xl shadow-sm border theme-card-border space-y-5", children: [
        /* @__PURE__ */ jsxs3("div", { children: [
          /* @__PURE__ */ jsx3("h2", { className: "text-xl font-bold text-slate-800 font-serif", children: exercise.title }),
          exercise.instructions && /* @__PURE__ */ jsx3("p", { className: "text-xs text-slate-500 mt-1 italic", children: exercise.instructions })
        ] }),
        exercise.text && /* @__PURE__ */ jsx3("p", { className: "text-slate-700 leading-8 text-base md:text-lg font-serif whitespace-pre-wrap", children: exercise.text }),
        exercise.part === "gapped_text" && exercise.candidateSentences && exercise.candidateSentences.length > 0 && /* @__PURE__ */ jsxs3("div", { className: "pt-4 border-t theme-card-border space-y-3", children: [
          /* @__PURE__ */ jsxs3("h3", { className: "text-xs font-bold uppercase tracking-wider theme-accent-text", children: [
            "Removed ",
            level === "B2" ? "Sentences" : "Paragraphs",
            " (1 extra option)"
          ] }),
          exercise.candidateSentences.map((item) => /* @__PURE__ */ jsxs3(
            "div",
            {
              className: "p-3.5 rounded-lg bg-slate-50 border theme-card-border text-sm text-slate-700 leading-relaxed",
              children: [
                /* @__PURE__ */ jsx3("span", { className: "inline-flex items-center justify-center w-6 h-6 rounded-md theme-accent-bg text-white font-bold text-xs mr-2.5", children: item.label }),
                item.text
              ]
            },
            item.label
          ))
        ] }),
        exercise.part === "multiple_matching" && exercise.sections && exercise.sections.length > 0 && /* @__PURE__ */ jsx3("div", { className: "space-y-4", children: exercise.sections.map((sec) => /* @__PURE__ */ jsxs3(
          "div",
          {
            className: "p-4 rounded-xl bg-slate-50 border theme-card-border",
            children: [
              /* @__PURE__ */ jsxs3("div", { className: "flex items-center gap-2 mb-2", children: [
                /* @__PURE__ */ jsx3("span", { className: "inline-flex items-center justify-center w-7 h-7 rounded-lg theme-accent-bg text-white font-bold text-sm", children: sec.label }),
                sec.title && /* @__PURE__ */ jsx3("h3", { className: "font-bold text-slate-800 text-base", children: sec.title })
              ] }),
              /* @__PURE__ */ jsx3("p", { className: "text-slate-700 text-sm md:text-base leading-relaxed font-serif whitespace-pre-wrap", children: sec.content })
            ]
          },
          sec.label
        )) })
      ] }),
      /* @__PURE__ */ jsxs3("div", { className: "lg:h-full overflow-y-auto space-y-5 pr-1", children: [
        exercise.questions.map((q, idx) => {
          const isCorrect = selectedAnswers[q.id] === q.correctAnswerIndex;
          const userSelection = selectedAnswers[q.id];
          const isCompactOptions = exercise.part === "gapped_text" || exercise.part === "multiple_matching";
          return /* @__PURE__ */ jsxs3(
            "div",
            {
              className: "bg-white p-5 rounded-xl shadow-sm border theme-card-border",
              children: [
                /* @__PURE__ */ jsxs3("h3", { className: "font-semibold text-slate-800 mb-3", children: [
                  idx + 1,
                  ". ",
                  q.questionText
                ] }),
                /* @__PURE__ */ jsx3("div", { className: isCompactOptions ? "flex flex-wrap gap-2" : "space-y-2", children: q.options.map((opt, optIdx) => {
                  let btnClass = isCompactOptions ? "min-w-[48px] px-4 py-2.5 rounded-lg border font-bold text-sm transition-all " : "w-full text-left p-3 rounded-lg border transition-all text-sm ";
                  if (showResults) {
                    if (optIdx === q.correctAnswerIndex) {
                      btnClass += "bg-green-100 border-green-500 text-green-800 font-bold";
                    } else if (optIdx === userSelection && optIdx !== q.correctAnswerIndex) {
                      btnClass += "bg-red-100 border-red-500 text-red-800 opacity-75";
                    } else {
                      btnClass += "bg-slate-50 border-slate-200 opacity-50";
                    }
                  } else if (userSelection === optIdx) {
                    btnClass += "theme-accent-soft-bg theme-accent-border font-semibold";
                  } else {
                    btnClass += "bg-white border-slate-200 hover:bg-slate-50";
                  }
                  return /* @__PURE__ */ jsx3(
                    "button",
                    {
                      onClick: () => handleSelect(q.id, optIdx),
                      disabled: showResults,
                      className: btnClass,
                      children: isCompactOptions ? opt : `${String.fromCharCode(65 + optIdx)}. ${opt}`
                    },
                    optIdx
                  );
                }) }),
                showResults && !isCorrect && /* @__PURE__ */ jsxs3("div", { className: "mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-900", children: [
                  /* @__PURE__ */ jsx3("strong", { children: "Explanation:" }),
                  " ",
                  q.explanation
                ] }),
                showResults && isCorrect && /* @__PURE__ */ jsxs3("div", { className: "mt-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800", children: [
                  /* @__PURE__ */ jsx3("strong", { children: "Correct!" }),
                  " ",
                  q.explanation
                ] })
              ]
            },
            q.id
          );
        }),
        /* @__PURE__ */ jsxs3("div", { className: "pt-2 pb-10 space-y-3", children: [
          showResults && /* @__PURE__ */ jsxs3("div", { className: "text-center py-2.5 rounded-xl theme-accent-soft-bg font-bold text-sm", children: [
            "Result: ",
            correctCount,
            " / ",
            exercise.questions.length,
            " correct"
          ] }),
          !showResults ? /* @__PURE__ */ jsx3(
            "button",
            {
              onClick: () => setShowResults(true),
              className: "w-full py-4 theme-accent-bg text-white rounded-xl font-bold shadow-lg transition-transform active:scale-95",
              children: "Check Reading"
            }
          ) : /* @__PURE__ */ jsxs3("div", { className: "flex gap-4", children: [
            /* @__PURE__ */ jsx3(
              "button",
              {
                onClick: () => loadExercise(selectedPart),
                className: "flex-1 py-4 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold transition-colors",
                children: "Next Text"
              }
            ),
            onDone && /* @__PURE__ */ jsx3(
              "button",
              {
                onClick: onDone,
                className: "flex-1 py-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold transition-colors",
                children: "Finish Quick Drill"
              }
            )
          ] })
        ] })
      ] })
    ] })
  ] });
};

// components/VocabModule.tsx
import { useState as useState4, useEffect as useEffect4, useCallback as useCallback3 } from "react";
import { jsx as jsx4, jsxs as jsxs4 } from "react/jsx-runtime";
var VocabModule = ({
  level,
  initialTopic = "",
  onDone,
  onOpenApiSettings
}) => {
  const [cards, setCards] = useState4([]);
  const [currentTopic, setCurrentTopic] = useState4("");
  const [customTopic, setCustomTopic] = useState4("");
  const [loading, setLoading] = useState4(false);
  const [error, setError] = useState4(null);
  const [unknownWords, setUnknownWords] = useState4(/* @__PURE__ */ new Set());
  const levelInfo = EXAM_LEVELS[level];
  const pickRandomTopic = useCallback3(() => {
    const topics = EXAM_LEVELS[level].vocabTopics;
    return topics[Math.floor(Math.random() * topics.length)];
  }, [level]);
  const handleGenerate = useCallback3(
    async (searchTopic) => {
      setLoading(true);
      setError(null);
      setCurrentTopic(searchTopic);
      try {
        const newCards = await generateVocabCards(searchTopic, level);
        setCards(newCards);
        setUnknownWords(/* @__PURE__ */ new Set());
      } catch (e) {
        console.error(e);
        setCards([]);
        setError(e instanceof Error ? e.message : "Failed to generate vocabulary cards.");
      } finally {
        setLoading(false);
      }
    },
    [level]
  );
  useEffect4(() => {
    const topic = initialTopic || pickRandomTopic();
    handleGenerate(topic);
  }, [level, initialTopic, pickRandomTopic, handleGenerate]);
  const toggleUnknown = (word) => {
    const newSet = new Set(unknownWords);
    if (newSet.has(word)) {
      newSet.delete(word);
    } else {
      newSet.add(word);
    }
    setUnknownWords(newSet);
  };
  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (!customTopic.trim())
      return;
    handleGenerate(customTopic.trim());
    setCustomTopic("");
  };
  return /* @__PURE__ */ jsxs4("div", { className: "max-w-4xl mx-auto h-full overflow-y-auto pb-20 custom-scrollbar", children: [
    /* @__PURE__ */ jsxs4("div", { className: "text-center mb-6 flex flex-col items-center px-4", children: [
      /* @__PURE__ */ jsx4("span", { className: "text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md theme-accent-soft-bg mb-2", children: levelInfo.examName }),
      /* @__PURE__ */ jsxs4("h2", { className: "text-xl font-bold text-slate-800 mb-1", children: [
        "High-Yield ",
        levelInfo.shortName,
        " Vocabulary"
      ] }),
      /* @__PURE__ */ jsxs4("p", { className: "text-slate-500 text-sm mb-4", children: [
        "Topic: ",
        /* @__PURE__ */ jsx4("strong", { className: "text-slate-700", children: currentTopic }),
        " \u2014 mark words you want to review."
      ] }),
      !initialTopic && /* @__PURE__ */ jsxs4("div", { className: "flex flex-wrap items-center justify-center gap-2 w-full max-w-lg", children: [
        /* @__PURE__ */ jsxs4("form", { onSubmit: handleCustomSubmit, className: "flex gap-2 flex-1 min-w-[220px]", children: [
          /* @__PURE__ */ jsx4(
            "input",
            {
              type: "text",
              value: customTopic,
              onChange: (e) => setCustomTopic(e.target.value),
              placeholder: "Custom topic (e.g. Travel)...",
              className: "flex-1 px-3 py-2 text-sm rounded-full border border-slate-300 outline-none"
            }
          ),
          /* @__PURE__ */ jsx4(
            "button",
            {
              type: "submit",
              disabled: loading || !customTopic.trim(),
              className: "theme-accent-bg text-white px-4 py-2 rounded-full font-semibold text-sm disabled:opacity-50",
              children: "Go"
            }
          )
        ] }),
        /* @__PURE__ */ jsxs4(
          "button",
          {
            onClick: () => handleGenerate(pickRandomTopic()),
            disabled: loading,
            className: "theme-accent-soft-btn px-4 py-2 rounded-full font-semibold text-sm transition-colors flex items-center gap-2",
            children: [
              /* @__PURE__ */ jsx4("svg", { className: "w-4 h-4", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx4(
                "path",
                {
                  strokeLinecap: "round",
                  strokeLinejoin: "round",
                  strokeWidth: 2,
                  d: "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                }
              ) }),
              "Shuffle"
            ]
          }
        )
      ] })
    ] }),
    loading && /* @__PURE__ */ jsxs4("div", { className: "flex flex-col items-center justify-center py-20 gap-3", children: [
      /* @__PURE__ */ jsx4("div", { className: "animate-spin rounded-full h-12 w-12 border-4 theme-spinner" }),
      /* @__PURE__ */ jsxs4("p", { className: "text-sm text-slate-500", children: [
        "Curating ",
        levelInfo.shortName,
        " vocabulary..."
      ] })
    ] }),
    !loading && error && /* @__PURE__ */ jsxs4("div", { className: "max-w-lg mx-auto bg-white border border-red-200 rounded-2xl p-6 text-center shadow-sm space-y-4", children: [
      /* @__PURE__ */ jsx4("p", { className: "text-red-600 font-semibold", children: error }),
      /* @__PURE__ */ jsxs4("div", { className: "flex justify-center gap-3 flex-wrap", children: [
        /* @__PURE__ */ jsx4(
          "button",
          {
            onClick: () => handleGenerate(currentTopic || pickRandomTopic()),
            className: "px-4 py-2 rounded-lg theme-accent-bg text-white font-semibold text-sm",
            children: "Retry"
          }
        ),
        onOpenApiSettings && /* @__PURE__ */ jsx4(
          "button",
          {
            onClick: onOpenApiSettings,
            className: "px-4 py-2 rounded-lg theme-accent-soft-btn font-semibold text-sm",
            children: "API Key Settings"
          }
        )
      ] })
    ] }),
    !loading && !error && /* @__PURE__ */ jsx4("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-4", children: cards.map((card, idx) => {
      const isUnknown = unknownWords.has(card.word);
      return /* @__PURE__ */ jsxs4(
        "div",
        {
          className: `bg-white rounded-xl p-6 shadow-md border transition-all duration-300 flex flex-col group relative overflow-hidden ${isUnknown ? "border-red-400 ring-2 ring-red-100" : "theme-card-border hover:shadow-xl"}`,
          children: [
            /* @__PURE__ */ jsx4("div", { className: "absolute top-0 right-0 w-16 h-16 bg-slate-50 rounded-bl-full -mr-8 -mt-8" }),
            /* @__PURE__ */ jsxs4("div", { className: "relative z-10", children: [
              /* @__PURE__ */ jsxs4("div", { className: "flex justify-between items-start mb-2", children: [
                /* @__PURE__ */ jsx4(
                  "h3",
                  {
                    className: `text-xl font-bold ${isUnknown ? "text-red-600" : "text-slate-800"}`,
                    children: card.word
                  }
                ),
                /* @__PURE__ */ jsx4(
                  "button",
                  {
                    onClick: () => toggleUnknown(card.word),
                    className: `p-2 rounded-full ${isUnknown ? "bg-red-100 text-red-600" : "bg-slate-100 text-slate-400 hover:bg-slate-200"}`,
                    title: "Mark as unknown",
                    children: isUnknown ? /* @__PURE__ */ jsx4("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx4(
                      "path",
                      {
                        strokeLinecap: "round",
                        strokeLinejoin: "round",
                        strokeWidth: 2,
                        d: "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      }
                    ) }) : /* @__PURE__ */ jsxs4("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: [
                      /* @__PURE__ */ jsx4(
                        "path",
                        {
                          strokeLinecap: "round",
                          strokeLinejoin: "round",
                          strokeWidth: 2,
                          d: "M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        }
                      ),
                      /* @__PURE__ */ jsx4(
                        "path",
                        {
                          strokeLinecap: "round",
                          strokeLinejoin: "round",
                          strokeWidth: 2,
                          d: "M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        }
                      )
                    ] })
                  }
                )
              ] }),
              /* @__PURE__ */ jsx4("p", { className: "text-slate-600 text-sm mb-4 leading-snug", children: card.definition }),
              /* @__PURE__ */ jsx4("div", { className: "bg-slate-50 p-3 rounded-md mb-3 border-l-4 theme-accent-border", children: /* @__PURE__ */ jsxs4("p", { className: "text-slate-700 text-sm italic", children: [
                '"',
                card.example,
                '"'
              ] }) }),
              /* @__PURE__ */ jsxs4("div", { className: "space-y-2 mt-4 pt-4 border-t border-slate-100", children: [
                /* @__PURE__ */ jsxs4("div", { children: [
                  /* @__PURE__ */ jsx4("span", { className: "text-xs font-bold text-emerald-600 uppercase tracking-wide", children: "Memory Aid" }),
                  /* @__PURE__ */ jsx4("p", { className: "text-sm text-slate-600", children: card.memoryAid })
                ] }),
                /* @__PURE__ */ jsxs4("div", { children: [
                  /* @__PURE__ */ jsx4("span", { className: "text-xs font-bold theme-accent-text uppercase tracking-wide", children: "Usage" }),
                  /* @__PURE__ */ jsx4("p", { className: "text-sm text-slate-600", children: card.usageContext })
                ] }),
                /* @__PURE__ */ jsxs4("div", { className: "flex justify-between items-center mt-2", children: [
                  /* @__PURE__ */ jsx4("span", { className: "text-xs font-bold text-slate-400 uppercase", children: "Czech" }),
                  /* @__PURE__ */ jsx4("span", { className: "text-sm font-medium text-slate-700", children: card.czechTranslation })
                ] })
              ] })
            ] })
          ]
        },
        idx
      );
    }) }),
    onDone && cards.length > 0 && /* @__PURE__ */ jsx4("div", { className: "flex justify-center mt-8", children: /* @__PURE__ */ jsx4(
      "button",
      {
        onClick: onDone,
        className: "bg-green-600 text-white px-8 py-3 rounded-xl font-bold text-lg shadow-lg hover:bg-green-700 hover:scale-105 transition-all",
        children: "Next Exercise \u2192"
      }
    ) })
  ] });
};

// components/QuickSession.tsx
import { useState as useState5 } from "react";
import { jsx as jsx5, jsxs as jsxs5 } from "react/jsx-runtime";
var QuickSession = ({ level, onExit, onOpenApiSettings }) => {
  const [step, setStep] = useState5(0);
  const levelInfo = EXAM_LEVELS[level];
  const steps = [
    {
      name: "Vocabulary Injection",
      component: /* @__PURE__ */ jsx5(
        VocabModule,
        {
          level,
          initialTopic: `Essential ${levelInfo.shortName} Exam Topic`,
          onDone: () => setStep(1),
          onOpenApiSettings
        }
      )
    },
    {
      name: "Use of English Drill",
      component: /* @__PURE__ */ jsx5(
        UseOfEnglishModule,
        {
          level,
          onDone: () => setStep(2),
          onOpenApiSettings
        }
      )
    },
    {
      name: "Speed Reading",
      component: /* @__PURE__ */ jsx5(
        ReadingModule,
        {
          level,
          onDone: onExit,
          onOpenApiSettings
        }
      )
    }
  ];
  return /* @__PURE__ */ jsxs5("div", { className: "h-full flex flex-col", children: [
    /* @__PURE__ */ jsxs5("div", { className: "mb-6", children: [
      /* @__PURE__ */ jsxs5("div", { className: "flex flex-wrap justify-between items-center gap-2 mb-2", children: [
        /* @__PURE__ */ jsxs5("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsx5("h2", { className: "text-xl font-bold text-slate-800", children: "Quick 20m Drill" }),
          /* @__PURE__ */ jsx5("span", { className: "text-xs font-bold uppercase px-2 py-0.5 rounded-md theme-accent-soft-bg", children: levelInfo.shortName })
        ] }),
        /* @__PURE__ */ jsxs5("span", { className: "text-sm font-semibold text-slate-500", children: [
          "Step ",
          step + 1,
          " of 3: ",
          steps[step].name
        ] })
      ] }),
      /* @__PURE__ */ jsx5("div", { className: "h-2 w-full bg-slate-200 rounded-full overflow-hidden", children: /* @__PURE__ */ jsx5(
        "div",
        {
          className: "h-full theme-accent-bg transition-all duration-500 ease-out",
          style: { width: `${(step + 1) / 3 * 100}%` }
        }
      ) })
    ] }),
    /* @__PURE__ */ jsx5("div", { className: "flex-1 overflow-hidden relative bg-white/60 rounded-2xl border theme-card-border p-2 md:p-4", children: steps[step].component })
  ] });
};

// App.tsx
import { jsx as jsx6, jsxs as jsxs6 } from "react/jsx-runtime";
var LEVEL_STORAGE_KEY = "exam_level";
var THEME_STORAGE_KEY = "app_theme";
var getInitialLevel = () => {
  try {
    const saved = window.localStorage.getItem(LEVEL_STORAGE_KEY);
    if (saved === "B2" || saved === "C1")
      return saved;
  } catch {
  }
  return "C1";
};
var getInitialTheme = () => {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved && saved in THEMES)
      return saved;
  } catch {
  }
  return "indigo";
};
var App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState6(false);
  const [username, setUsername] = useState6("");
  const [password, setPassword] = useState6("");
  const [loginError, setLoginError] = useState6("");
  const [mode, setMode] = useState6("DASHBOARD" /* DASHBOARD */);
  const [sidebarOpen, setSidebarOpen] = useState6(false);
  const [level, setLevel] = useState6(getInitialLevel);
  const [theme, setTheme] = useState6(getInitialTheme);
  const [apiModalOpen, setApiModalOpen] = useState6(false);
  const [apiKeyInput, setApiKeyInput] = useState6("");
  const [apiKeySavedMsg, setApiKeySavedMsg] = useState6("");
  const levelInfo = EXAM_LEVELS[level];
  useEffect5(() => {
    applyThemeToDocument(theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
    }
  }, [theme]);
  useEffect5(() => {
    try {
      window.localStorage.setItem(LEVEL_STORAGE_KEY, level);
    } catch {
    }
  }, [level]);
  const openApiSettings = () => {
    setApiKeyInput(getCustomApiKey());
    setApiKeySavedMsg("");
    setApiModalOpen(true);
  };
  const handleSaveApiKey = (e) => {
    e.preventDefault();
    setCustomApiKey(apiKeyInput);
    setApiKeySavedMsg(
      apiKeyInput.trim() ? "Custom Gemini API key saved for this browser!" : "Cleared custom key. Using server .env key."
    );
  };
  const handleLogin = (e) => {
    e.preventDefault();
    const env = window.process?.env || {};
    const singleUser = env.APP_USER;
    const singlePass = env.APP_PASS;
    if (singleUser && username === singleUser && password === singlePass) {
      setIsAuthenticated(true);
      setLoginError("");
      return;
    }
    const usersList = env.APP_USERS || "";
    if (usersList) {
      const pairs = usersList.split(",");
      const match = pairs.some((pair) => {
        const parts = pair.split(":");
        if (parts.length < 2)
          return false;
        const u = parts[0].trim();
        const p = parts[1].trim();
        return u === username && p === password;
      });
      if (match) {
        setIsAuthenticated(true);
        setLoginError("");
        return;
      }
    }
    setLoginError("Invalid credentials");
  };
  const handleNavClick = (newMode) => {
    setMode(newMode);
    setSidebarOpen(false);
  };
  if (!isAuthenticated) {
    return /* @__PURE__ */ jsx6("div", { className: "min-h-screen flex items-center justify-center theme-page-bg p-4", children: /* @__PURE__ */ jsxs6("div", { className: "bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border theme-card-border", children: [
      /* @__PURE__ */ jsxs6("div", { className: "text-center mb-6", children: [
        /* @__PURE__ */ jsx6("h1", { className: "text-3xl font-bold theme-brand-gradient", children: "Cambridge Master" }),
        /* @__PURE__ */ jsx6("p", { className: "text-slate-500 mt-1 text-sm", children: "B2 First & C1 Advanced Prep" })
      ] }),
      /* @__PURE__ */ jsx6("div", { className: "flex items-center justify-center gap-2 mb-6", children: THEME_LIST.map((palette) => /* @__PURE__ */ jsx6(
        "button",
        {
          type: "button",
          onClick: () => setTheme(palette.id),
          title: palette.name,
          "aria-label": `Select ${palette.name} theme`,
          className: `w-6 h-6 rounded-full transition-transform ${theme === palette.id ? "scale-125 ring-2 ring-offset-2 ring-slate-400" : "opacity-75 hover:opacity-100 hover:scale-110"}`,
          style: { backgroundColor: palette.swatch }
        },
        palette.id
      )) }),
      /* @__PURE__ */ jsxs6("form", { onSubmit: handleLogin, className: "space-y-5", children: [
        /* @__PURE__ */ jsxs6("div", { children: [
          /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Username" }),
          /* @__PURE__ */ jsx6(
            "input",
            {
              type: "text",
              value: username,
              onChange: (e) => setUsername(e.target.value),
              className: "w-full p-3 bg-white text-slate-900 border border-slate-300 rounded-lg outline-none",
              placeholder: "Enter username"
            }
          )
        ] }),
        /* @__PURE__ */ jsxs6("div", { children: [
          /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Password" }),
          /* @__PURE__ */ jsx6(
            "input",
            {
              type: "password",
              value: password,
              onChange: (e) => setPassword(e.target.value),
              className: "w-full p-3 bg-white text-slate-900 border border-slate-300 rounded-lg outline-none",
              placeholder: "Enter password"
            }
          )
        ] }),
        loginError && /* @__PURE__ */ jsx6("p", { className: "text-red-500 text-sm text-center font-medium", children: loginError }),
        /* @__PURE__ */ jsx6(
          "button",
          {
            type: "submit",
            className: "w-full theme-accent-bg text-white font-bold py-3 rounded-xl transition-all shadow-lg active:scale-95",
            children: "Access App"
          }
        )
      ] })
    ] }) });
  }
  return /* @__PURE__ */ jsxs6("div", { className: "min-h-screen flex flex-col md:flex-row theme-page-bg text-slate-800 font-sans overflow-hidden", children: [
    /* @__PURE__ */ jsxs6("div", { className: "md:hidden theme-sidebar text-white p-4 flex justify-between items-center z-30 relative shadow-md", children: [
      /* @__PURE__ */ jsxs6("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsx6("h1", { className: "text-lg font-bold theme-text-gradient", children: "Cambridge Master" }),
        /* @__PURE__ */ jsx6("span", { className: "text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/15 text-white", children: level })
      ] }),
      /* @__PURE__ */ jsx6(
        "button",
        {
          onClick: () => setSidebarOpen(!sidebarOpen),
          className: "p-2 focus:outline-none text-white",
          children: sidebarOpen ? /* @__PURE__ */ jsx6("svg", { className: "w-6 h-6", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6(
            "path",
            {
              strokeLinecap: "round",
              strokeLinejoin: "round",
              strokeWidth: 2,
              d: "M6 18L18 6M6 6l12 12"
            }
          ) }) : /* @__PURE__ */ jsx6("svg", { className: "w-6 h-6", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6(
            "path",
            {
              strokeLinecap: "round",
              strokeLinejoin: "round",
              strokeWidth: 2,
              d: "M4 6h16M4 12h16M4 18h16"
            }
          ) })
        }
      )
    ] }),
    /* @__PURE__ */ jsxs6(
      "aside",
      {
        className: `
        fixed inset-y-0 left-0 z-40 w-64 theme-sidebar text-white flex flex-col transform transition-transform duration-300 ease-in-out shadow-2xl
        md:relative md:translate-x-0 md:shadow-none
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
      `,
        children: [
          /* @__PURE__ */ jsxs6("div", { className: "p-5 border-b theme-sidebar-border hidden md:block", children: [
            /* @__PURE__ */ jsx6(
              "h1",
              {
                className: "text-xl font-bold theme-text-gradient cursor-pointer",
                onClick: () => handleNavClick("DASHBOARD" /* DASHBOARD */),
                children: "Cambridge Master"
              }
            ),
            /* @__PURE__ */ jsx6("p", { className: "text-xs theme-sidebar-muted mt-1", children: levelInfo.examName })
          ] }),
          /* @__PURE__ */ jsxs6("div", { className: "px-4 pt-4 pb-2 mt-14 md:mt-0", children: [
            /* @__PURE__ */ jsx6("div", { className: "text-[11px] font-bold uppercase tracking-wider theme-sidebar-muted mb-2 px-1", children: "Exam Level" }),
            /* @__PURE__ */ jsx6("div", { className: "grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/25", children: ["B2", "C1"].map((lvl) => {
              const active = level === lvl;
              return /* @__PURE__ */ jsx6(
                "button",
                {
                  onClick: () => setLevel(lvl),
                  className: `py-2 px-2 rounded-lg text-xs font-bold transition-all ${active ? "theme-accent-bg text-white shadow-md" : "text-white/70 hover:text-white hover:bg-white/10"}`,
                  children: lvl === "B2" ? "B2 First" : "C1 Advanced"
                },
                lvl
              );
            }) })
          ] }),
          /* @__PURE__ */ jsxs6("nav", { className: "flex-1 p-4 space-y-1.5 overflow-y-auto", children: [
            /* @__PURE__ */ jsx6(
              NavItem,
              {
                active: mode === "DASHBOARD" /* DASHBOARD */,
                onClick: () => handleNavClick("DASHBOARD" /* DASHBOARD */),
                icon: /* @__PURE__ */ jsx6("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6(
                  "path",
                  {
                    strokeLinecap: "round",
                    strokeLinejoin: "round",
                    strokeWidth: 2,
                    d: "M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                  }
                ) }),
                label: "Dashboard"
              }
            ),
            /* @__PURE__ */ jsx6("div", { className: "pt-3 pb-1 px-2 text-[11px] font-bold theme-sidebar-muted uppercase tracking-wider", children: "Study Modules" }),
            /* @__PURE__ */ jsx6(
              NavItem,
              {
                active: mode === "USE_OF_ENGLISH" /* USE_OF_ENGLISH */,
                onClick: () => handleNavClick("USE_OF_ENGLISH" /* USE_OF_ENGLISH */),
                icon: /* @__PURE__ */ jsx6("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6(
                  "path",
                  {
                    strokeLinecap: "round",
                    strokeLinejoin: "round",
                    strokeWidth: 2,
                    d: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                  }
                ) }),
                label: "Use of English"
              }
            ),
            /* @__PURE__ */ jsx6(
              NavItem,
              {
                active: mode === "READING" /* READING */,
                onClick: () => handleNavClick("READING" /* READING */),
                icon: /* @__PURE__ */ jsx6("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6(
                  "path",
                  {
                    strokeLinecap: "round",
                    strokeLinejoin: "round",
                    strokeWidth: 2,
                    d: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  }
                ) }),
                label: "Reading"
              }
            ),
            /* @__PURE__ */ jsx6(
              NavItem,
              {
                active: mode === "WRITING" /* WRITING */,
                onClick: () => handleNavClick("WRITING" /* WRITING */),
                icon: /* @__PURE__ */ jsx6("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6(
                  "path",
                  {
                    strokeLinecap: "round",
                    strokeLinejoin: "round",
                    strokeWidth: 2,
                    d: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  }
                ) }),
                label: "Writing Coach"
              }
            ),
            /* @__PURE__ */ jsx6(
              NavItem,
              {
                active: mode === "VOCABULARY" /* VOCABULARY */,
                onClick: () => handleNavClick("VOCABULARY" /* VOCABULARY */),
                icon: /* @__PURE__ */ jsx6("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6(
                  "path",
                  {
                    strokeLinecap: "round",
                    strokeLinejoin: "round",
                    strokeWidth: 2,
                    d: "M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.778 0-2.675-2.154-1.415-3.414l5-5A2 2 0 009 4h-.172z"
                  }
                ) }),
                label: "Vocabulary"
              }
            ),
            /* @__PURE__ */ jsx6("div", { className: "pt-4 mt-3 border-t theme-sidebar-border", children: /* @__PURE__ */ jsxs6(
              "button",
              {
                onClick: () => handleNavClick("QUICK_DRILL" /* QUICK_DRILL */),
                className: `w-full flex items-center space-x-3 p-3 rounded-xl transition-all ${mode === "QUICK_DRILL" /* QUICK_DRILL */ ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg" : "theme-sidebar-surface text-white/85 hover:text-white"}`,
                children: [
                  /* @__PURE__ */ jsx6("span", { className: "p-1 bg-white/20 rounded-full", children: /* @__PURE__ */ jsx6("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6(
                    "path",
                    {
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                      strokeWidth: 2,
                      d: "M13 10V3L4 14h7v7l9-11h-7z"
                    }
                  ) }) }),
                  /* @__PURE__ */ jsx6("span", { className: "font-bold text-sm", children: "Quick 20m Drill" })
                ]
              }
            ) }),
            /* @__PURE__ */ jsxs6("div", { className: "pt-4 mt-3 border-t theme-sidebar-border px-1", children: [
              /* @__PURE__ */ jsxs6("div", { className: "flex justify-between items-center mb-2", children: [
                /* @__PURE__ */ jsx6("span", { className: "text-[11px] font-bold uppercase tracking-wider theme-sidebar-muted", children: "Color Palette" }),
                /* @__PURE__ */ jsx6("span", { className: "text-[11px] text-white/75", children: THEMES[theme].name })
              ] }),
              /* @__PURE__ */ jsx6("div", { className: "flex items-center justify-between gap-1.5", children: THEME_LIST.map((palette) => /* @__PURE__ */ jsx6(
                "button",
                {
                  onClick: () => setTheme(palette.id),
                  title: palette.name,
                  "aria-label": `Switch to ${palette.name} color palette`,
                  className: `w-7 h-7 rounded-full transition-all border-2 ${theme === palette.id ? "border-white scale-110 shadow-lg" : "border-white/20 opacity-80 hover:opacity-100 hover:scale-105"}`,
                  style: { backgroundColor: palette.swatch }
                },
                palette.id
              )) })
            ] })
          ] }),
          /* @__PURE__ */ jsxs6("div", { className: "p-4 border-t theme-sidebar-border text-xs theme-sidebar-muted space-y-2", children: [
            /* @__PURE__ */ jsxs6(
              "button",
              {
                onClick: openApiSettings,
                className: "w-full py-2 px-3 rounded-lg theme-sidebar-surface text-white/90 hover:text-white flex items-center justify-center gap-2 font-medium transition-colors",
                children: [
                  /* @__PURE__ */ jsx6(
                    "span",
                    {
                      className: `w-2 h-2 rounded-full ${hasApiKey() ? "bg-emerald-400" : "bg-red-400"}`
                    }
                  ),
                  "API Key Settings"
                ]
              }
            ),
            /* @__PURE__ */ jsxs6("div", { className: "text-center pt-1", children: [
              "Logged in as ",
              /* @__PURE__ */ jsx6("span", { className: "text-white font-medium", children: username }),
              /* @__PURE__ */ jsx6(
                "button",
                {
                  onClick: () => setIsAuthenticated(false),
                  className: "block w-full mt-1.5 text-rose-300 hover:text-rose-200 font-medium",
                  children: "Sign Out"
                }
              )
            ] })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsx6("main", { className: "flex-1 flex flex-col h-[calc(100vh-64px)] md:h-screen overflow-hidden relative", children: /* @__PURE__ */ jsxs6("div", { className: "flex-1 overflow-hidden p-4 md:p-6 lg:p-8", children: [
      mode === "DASHBOARD" /* DASHBOARD */ && /* @__PURE__ */ jsxs6("div", { className: "max-w-5xl mx-auto space-y-8 pb-20 overflow-y-auto h-full", children: [
        /* @__PURE__ */ jsxs6("div", { className: "theme-gradient rounded-3xl p-7 md:p-8 text-white shadow-xl relative overflow-hidden", children: [
          /* @__PURE__ */ jsx6("div", { className: "absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full -mr-16 -mt-16 blur-3xl" }),
          /* @__PURE__ */ jsxs6("div", { className: "relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6", children: [
            /* @__PURE__ */ jsxs6("div", { children: [
              /* @__PURE__ */ jsxs6("span", { className: "inline-block text-xs font-bold uppercase tracking-wider bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full mb-3", children: [
                levelInfo.examName,
                " \xB7 ",
                levelInfo.cefrLabel
              ] }),
              /* @__PURE__ */ jsxs6("h2", { className: "text-3xl font-bold mb-2", children: [
                "Welcome back, ",
                username,
                "!"
              ] }),
              /* @__PURE__ */ jsx6("p", { className: "opacity-95 max-w-xl text-sm md:text-base", children: levelInfo.dashboardTagline }),
              /* @__PURE__ */ jsx6("div", { className: "mt-6 flex flex-wrap gap-3", children: /* @__PURE__ */ jsxs6(
                "button",
                {
                  onClick: () => handleNavClick("QUICK_DRILL" /* QUICK_DRILL */),
                  className: "bg-white theme-accent-text px-6 py-3 rounded-xl font-bold hover:bg-white/90 transition-colors shadow-lg flex items-center gap-2",
                  children: [
                    /* @__PURE__ */ jsx6(
                      "svg",
                      {
                        className: "w-5 h-5",
                        fill: "none",
                        stroke: "currentColor",
                        viewBox: "0 0 24 24",
                        children: /* @__PURE__ */ jsx6(
                          "path",
                          {
                            strokeLinecap: "round",
                            strokeLinejoin: "round",
                            strokeWidth: 2,
                            d: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                          }
                        )
                      }
                    ),
                    "Start 20m ",
                    level,
                    " Session"
                  ]
                }
              ) })
            ] }),
            /* @__PURE__ */ jsxs6("div", { className: "bg-white/15 backdrop-blur-md border border-white/25 rounded-2xl p-4 min-w-[220px]", children: [
              /* @__PURE__ */ jsx6("div", { className: "text-xs font-bold uppercase tracking-wider opacity-85 mb-2", children: "Switch Exam Level" }),
              /* @__PURE__ */ jsx6("div", { className: "flex flex-col gap-2", children: ["B2", "C1"].map((lvl) => /* @__PURE__ */ jsxs6(
                "button",
                {
                  onClick: () => setLevel(lvl),
                  className: `text-left px-3.5 py-2.5 rounded-xl transition-all text-sm font-bold flex items-center justify-between ${level === lvl ? "bg-white theme-accent-text shadow-md" : "bg-white/10 text-white hover:bg-white/20"}`,
                  children: [
                    /* @__PURE__ */ jsx6("span", { children: EXAM_LEVELS[lvl].shortName }),
                    /* @__PURE__ */ jsx6("span", { className: "text-[11px] font-semibold opacity-75", children: lvl === "B2" ? "FCE" : "CAE" })
                  ]
                },
                lvl
              )) })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs6("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5", children: [
          /* @__PURE__ */ jsx6(
            DashboardCard,
            {
              title: "Use of English",
              desc: `Parts 1\u20134 (${levelInfo.shortName}): cloze, word formation & ${levelInfo.keyWordRange} key word tasks`,
              onClick: () => handleNavClick("USE_OF_ENGLISH" /* USE_OF_ENGLISH */)
            }
          ),
          /* @__PURE__ */ jsx6(
            DashboardCard,
            {
              title: "Reading",
              desc: level === "B2" ? "Parts 5\u20137: Multiple Choice, Gapped Sentences & Multiple Matching" : "Parts 5, 6 & 8: Multiple Choice, Gapped Paragraphs & Multiple Matching",
              onClick: () => handleNavClick("READING" /* READING */)
            }
          ),
          /* @__PURE__ */ jsx6(
            DashboardCard,
            {
              title: "Writing Coach",
              desc: level === "B2" ? "140\u2013190 words: Essay, Article, Email/Letter, Report & Review" : "220\u2013260 words: Essay, Report, Proposal, Review & Letter",
              onClick: () => handleNavClick("WRITING" /* WRITING */)
            }
          ),
          /* @__PURE__ */ jsx6(
            DashboardCard,
            {
              title: "Vocabulary",
              desc: `High-yield ${levelInfo.shortName} words, phrasal verbs, Czech translations & mnemonics`,
              onClick: () => handleNavClick("VOCABULARY" /* VOCABULARY */)
            }
          )
        ] })
      ] }),
      mode === "USE_OF_ENGLISH" /* USE_OF_ENGLISH */ && /* @__PURE__ */ jsx6(UseOfEnglishModule, { level, onOpenApiSettings: openApiSettings }),
      mode === "READING" /* READING */ && /* @__PURE__ */ jsx6(ReadingModule, { level, onOpenApiSettings: openApiSettings }),
      mode === "WRITING" /* WRITING */ && /* @__PURE__ */ jsx6(WritingModule, { level, onOpenApiSettings: openApiSettings }),
      mode === "VOCABULARY" /* VOCABULARY */ && /* @__PURE__ */ jsx6(VocabModule, { level, onOpenApiSettings: openApiSettings }),
      mode === "QUICK_DRILL" /* QUICK_DRILL */ && /* @__PURE__ */ jsx6(
        QuickSession,
        {
          level,
          onExit: () => setMode("DASHBOARD" /* DASHBOARD */),
          onOpenApiSettings: openApiSettings
        }
      )
    ] }) }),
    apiModalOpen && /* @__PURE__ */ jsx6("div", { className: "fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4", children: /* @__PURE__ */ jsxs6("div", { className: "bg-white rounded-2xl shadow-2xl border theme-card-border w-full max-w-md p-6 space-y-4", children: [
      /* @__PURE__ */ jsxs6("div", { className: "flex justify-between items-center", children: [
        /* @__PURE__ */ jsx6("h3", { className: "text-lg font-bold text-slate-800", children: "Gemini API Key Settings" }),
        /* @__PURE__ */ jsx6(
          "button",
          {
            onClick: () => setApiModalOpen(false),
            className: "text-slate-400 hover:text-slate-700 p-1",
            children: /* @__PURE__ */ jsx6("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6(
              "path",
              {
                strokeLinecap: "round",
                strokeLinejoin: "round",
                strokeWidth: 2,
                d: "M6 18L18 6M6 6l12 12"
              }
            ) })
          }
        )
      ] }),
      /* @__PURE__ */ jsxs6("p", { className: "text-sm text-slate-600 leading-relaxed", children: [
        "Need a new AI token? Generate a free or paid key in",
        " ",
        /* @__PURE__ */ jsx6(
          "a",
          {
            href: "https://aistudio.google.com/apikey",
            target: "_blank",
            rel: "noopener noreferrer",
            className: "theme-accent-text font-semibold underline",
            children: "Google AI Studio"
          }
        ),
        ", then paste it into your ",
        /* @__PURE__ */ jsx6("code", { className: "bg-slate-100 px-1 rounded", children: ".env" }),
        " file or override it below for this browser."
      ] }),
      /* @__PURE__ */ jsxs6("div", { className: "text-xs bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1 text-slate-600", children: [
        /* @__PURE__ */ jsxs6("div", { children: [
          "Active model: ",
          /* @__PURE__ */ jsx6("strong", { className: "text-slate-800", children: getConfiguredModel() })
        ] }),
        /* @__PURE__ */ jsxs6("div", { children: [
          "Key status:",
          " ",
          /* @__PURE__ */ jsx6("strong", { className: hasApiKey() ? "text-emerald-600" : "text-red-600", children: getCustomApiKey() ? "Using custom browser key" : hasApiKey() ? "Using server .env key" : "No API key configured" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs6("form", { onSubmit: handleSaveApiKey, className: "space-y-3", children: [
        /* @__PURE__ */ jsxs6("div", { children: [
          /* @__PURE__ */ jsx6("label", { className: "block text-xs font-semibold text-slate-700 mb-1", children: "Browser Override API Key (optional)" }),
          /* @__PURE__ */ jsx6(
            "input",
            {
              type: "password",
              value: apiKeyInput,
              onChange: (e) => setApiKeyInput(e.target.value),
              placeholder: "AIzaSy...",
              className: "w-full p-2.5 rounded-lg border border-slate-300 text-sm outline-none"
            }
          )
        ] }),
        apiKeySavedMsg && /* @__PURE__ */ jsx6("p", { className: "text-xs font-semibold text-emerald-600", children: apiKeySavedMsg }),
        /* @__PURE__ */ jsxs6("div", { className: "flex justify-end gap-2 pt-2", children: [
          /* @__PURE__ */ jsx6(
            "button",
            {
              type: "button",
              onClick: () => {
                setApiKeyInput("");
                setCustomApiKey("");
                setApiKeySavedMsg("Cleared custom key.");
              },
              className: "px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100",
              children: "Clear Override"
            }
          ),
          /* @__PURE__ */ jsx6(
            "button",
            {
              type: "submit",
              className: "px-4 py-2 rounded-lg theme-accent-bg text-white text-xs font-bold shadow",
              children: "Save Key"
            }
          )
        ] })
      ] })
    ] }) })
  ] });
};
var NavItem = ({ active, onClick, icon, label }) => /* @__PURE__ */ jsxs6(
  "button",
  {
    onClick,
    className: `w-full flex items-center space-x-3 p-3 rounded-xl transition-all ${active ? "theme-accent-bg text-white shadow-lg" : "text-white/70 hover:bg-white/10 hover:text-white"}`,
    children: [
      /* @__PURE__ */ jsx6("span", { className: `p-1 rounded-lg ${active ? "bg-white/20" : ""}`, children: icon }),
      /* @__PURE__ */ jsx6("span", { className: "font-medium text-sm", children: label })
    ]
  }
);
var DashboardCard = ({ title, desc, onClick }) => /* @__PURE__ */ jsxs6(
  "div",
  {
    onClick,
    className: "bg-white p-6 rounded-2xl shadow-sm border theme-card-border hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group",
    children: [
      /* @__PURE__ */ jsx6("div", { className: "w-12 h-12 theme-gradient rounded-xl mb-4 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform", children: /* @__PURE__ */ jsx6("svg", { className: "w-6 h-6", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6(
        "path",
        {
          strokeLinecap: "round",
          strokeLinejoin: "round",
          strokeWidth: 2,
          d: "M13 5l7 7-7 7M5 5l7 7-7 7"
        }
      ) }) }),
      /* @__PURE__ */ jsx6("h3", { className: "text-lg font-bold text-slate-800 mb-1", children: title }),
      /* @__PURE__ */ jsx6("p", { className: "text-slate-500 text-sm leading-relaxed", children: desc })
    ]
  }
);
var App_default = App;

// index.tsx
import { jsx as jsx7 } from "react/jsx-runtime";
var rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}
var root = ReactDOM.createRoot(rootElement);
root.render(
  /* @__PURE__ */ jsx7(React7.StrictMode, { children: /* @__PURE__ */ jsx7(App_default, {}) })
);
