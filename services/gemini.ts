import {
  ExamLevel,
  ReadingExercise,
  ReadingPart,
  UseOfEnglishExercise,
  UseOfEnglishPart,
  VocabCard,
  WritingFeedback,
} from '../types';

// Held strictly in JS memory — never persisted to localStorage or sessionStorage
let authToken: string | null = null;
let onUnauthorizedCallback: (() => void) | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
};

export const getAuthToken = (): string | null => authToken;

export const setOnUnauthorized = (cb: (() => void) | null) => {
  onUnauthorizedCallback = cb;
};

async function postJson<T>(url: string, body?: Record<string, unknown>): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body ?? {}),
  });

  const data = await response.json().catch(() => ({}));
  if (response.status === 401) {
    authToken = null;
    if (onUnauthorizedCallback) {
      onUnauthorizedCallback();
    }
    throw new Error(
      typeof data?.error === 'string' ? data.error : 'Session expired. Please sign in again.'
    );
  }
  if (!response.ok) {
    throw new Error(
      typeof data?.error === 'string' ? data.error : `Request failed (${response.status})`
    );
  }
  return data as T;
}

// --- Writing Analysis ---
export const generateWritingTopic = async (
  type: string,
  level: ExamLevel = 'C1'
): Promise<string> => {
  const data = await postJson<{ topic: string }>('/api/gemini/writing-topic', { type, level });
  return data.topic;
};

export const analyzeWriting = async (
  text: string,
  topic: string,
  type: string = 'Essay',
  level: ExamLevel = 'C1'
): Promise<WritingFeedback> => {
  return postJson<WritingFeedback>('/api/gemini/analyze-writing', { text, topic, type, level });
};

// --- Vocabulary Generation ---
export const generateVocabCards = async (
  topic: string,
  level: ExamLevel = 'C1'
): Promise<VocabCard[]> => {
  return postJson<VocabCard[]>('/api/gemini/vocab-cards', { topic, level });
};

// --- Use of English ---
export const generateUseOfEnglish = async (
  level: ExamLevel = 'C1',
  forcedPart?: UseOfEnglishPart
): Promise<UseOfEnglishExercise> => {
  return postJson<UseOfEnglishExercise>('/api/gemini/use-of-english', { level, forcedPart });
};

// --- Reading ---
export const generateReading = async (
  level: ExamLevel = 'C1',
  part: ReadingPart = 'multiple_choice'
): Promise<ReadingExercise> => {
  return postJson<ReadingExercise>('/api/gemini/reading', { level, part });
};