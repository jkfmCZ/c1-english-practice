import { GoogleGenAI, Type } from "@google/genai";
import { WritingFeedback, VocabCard, UseOfEnglishExercise, ReadingExercise } from "../types";

// Helper to safely get the injected ENV variables from the window object
// This bypasses potential build-tool shadowing of process.env
const getEnv = () => {
  if (typeof window !== 'undefined' && (window as any).process && (window as any).process.env) {
    return (window as any).process.env;
  }
  return {};
};

const env = getEnv();
const apiKey = env.API_KEY;

if (!apiKey) {
  console.error("CRITICAL: API_KEY is missing. Ensure .env is loaded and server is injecting variables.");
}

// Instantiate the client
const ai = new GoogleGenAI({ apiKey });

// --- Writing Analysis ---
export const generateWritingTopic = async (type: string): Promise<string> => {
  const prompt = `Generate a single, realistic Cambridge C1 Advanced (CAE) exam writing prompt for a "${type}".
  The prompt should be challenging, approx 40-60 words, describing the context (e.g., for a magazine, a tutor, a manager) and what points need to be covered.
  Do not include instructions like "Write 220-260 words", just the topic scenario.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
  });

  return response.text || "Write about the importance of technology in education.";
};

export const analyzeWriting = async (text: string, topic: string, type: string = "Essay"): Promise<WritingFeedback> => {
  const prompt = `
    Act as a strict C1 English Exam (CAE) examiner. Analyze the following text which is written as a **${type}** based on the prompt: "${topic}".
    
    Specific checks based on type:
    - If Report/Proposal: Check for headings, clear structure, and formal register.
    - If Review: Check for engagement, description/evaluation balance.
    - If Letter: Check for correct salutations and closings.
    - If Essay: Check for clear argument structure and linking words.

    Provide a score out of 100 + band score(Content[0-5], Communicative Achievement[0-5], Organisation[0-5], Language[0-5] ), detailed feedback, and a rewritten version.
    
    Input Text: "${text}"
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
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
    }
  });

  if (response.text) {
    return JSON.parse(response.text) as WritingFeedback;
  }
  throw new Error("Failed to analyze writing");
};

// --- Vocabulary Generation ---
export const generateVocabCards = async (topic: string): Promise<VocabCard[]> => {
  const prompt = `Generate 5 advanced C1-level English words, phrasal verbs, or idioms specifically useful for **Essay Writing** or **Speaking Part 3/4** related to: "${topic}".
  Focus on words that are often misused or impress examiners (e.g., 'ubiquitous', 'exacerbate', 'mitigate').
  Crucially, provide a 'memoryAid' (a mnemonic or logic to remember it) and 'usageContext' (e.g., Use in formal essays to introduce a contrast).`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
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
          required: ["word", "definition", "example", "czechTranslation", "memoryAid", "usageContext"]
        }
      }
    }
  });

  if (response.text) {
    return JSON.parse(response.text) as VocabCard[];
  }
  return [];
};

// --- Use of English ---
export const generateUseOfEnglish = async (): Promise<UseOfEnglishExercise> => {
  // Randomly select a part type
  const parts = ['multiple_choice_cloze', 'open_cloze', 'word_formation', 'key_word_transformation'];
  const selectedPart = parts[Math.floor(Math.random() * parts.length)];

  const prompt = `Generate a Cambridge C1 Advanced (CAE) **Use of English Part: ${selectedPart}** exercise.
  
  Format requirements based on type:
  - multiple_choice_cloze: A text with 4 gaps. 'items' must include 'options' (array of 4 strings).
  - open_cloze: A text with 4 gaps. No options. User must type the word.
  - word_formation: A text with 4 gaps. 'question' contains the root word (e.g., "HAPPY"). Correct answer is the transformed word (e.g., "UNHAPPINESS").
  - key_word_transformation: 3 items. 'question' is the lead-in sentence + key word. 'correctAnswer' is the missing part of the second sentence (3-6 words).
  
  Provide an 'explanation' for each correct answer.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          type: { type: Type.STRING, enum: parts },
          title: { type: Type.STRING },
          text: { type: Type.STRING, description: "The main text with gaps labeled [1], [2], etc. (Not used for Key Word Transformation)" },
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.INTEGER },
                question: { type: Type.STRING, description: "Context, root word, or first sentence depending on type" },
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
    }
  });

  if (response.text) {
    return JSON.parse(response.text) as UseOfEnglishExercise;
  }
  throw new Error("Failed to generate Use of English");
};

// --- Reading ---
export const generateReading = async (): Promise<ReadingExercise> => {
  const prompt = `Generate a short but dense C1-level reading passage (approx 200 words) on a complex topic (e.g., Science, Sociology, History).
  Include 3 multiple-choice questions. 
  Crucially, for each question, provide an 'explanation' that explains WHY the correct answer is right AND specifically why the distractions (wrong options) are incorrect. This is for a user who wants to understand their mistakes.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          text: { type: Type.STRING },
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.INTEGER },
                questionText: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctAnswerIndex: { type: Type.INTEGER },
                explanation: { type: Type.STRING, description: "Detailed analysis of right vs wrong answers" }
              },
              required: ["id", "questionText", "options", "correctAnswerIndex", "explanation"]
            }
          }
        },
        required: ["title", "text", "questions"]
      }
    }
  });

  if (response.text) {
    return JSON.parse(response.text) as ReadingExercise;
  }
  throw new Error("Failed to generate Reading");
};