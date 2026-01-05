// index.tsx
import React7 from "react";
import ReactDOM from "react-dom/client";

// App.tsx
import { useState as useState6 } from "react";

// components/WritingModule.tsx
import { useState } from "react";

// services/gemini.ts
import { GoogleGenAI, Type } from "@google/genai";
var getEnv = () => {
  if (typeof window !== "undefined" && window.process && window.process.env) {
    return window.process.env;
  }
  return {};
};
var env = getEnv();
var apiKey = env.API_KEY;
if (!apiKey) {
  console.error("CRITICAL: API_KEY is missing. Ensure .env is loaded and server is injecting variables.");
}
var ai = new GoogleGenAI({ apiKey });
var generateWritingTopic = async (type) => {
  const prompt = `Generate a single, realistic Cambridge C1 Advanced (CAE) exam writing prompt for a "${type}".
  The prompt should be challenging, approx 40-60 words, describing the context (e.g., for a magazine, a tutor, a manager) and what points need to be covered.
  Do not include instructions like "Write 220-260 words", just the topic scenario.`;
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt
  });
  return response.text || "Write about the importance of technology in education.";
};
var analyzeWriting = async (text, topic, type = "Essay") => {
  const prompt = `
    Act as a strict C1 English Exam (CAE) examiner. Analyze the following text which is written as a **${type}** based on the prompt: "${topic}".
    
    Specific checks based on type:
    - If Report/Proposal: Check for headings, clear structure, and formal register.
    - If Review: Check for engagement, description/evaluation balance.
    - If Letter: Check for correct salutations and closings.
    - If Essay: Check for clear argument structure and linking words.

    Provide a score out of 100, detailed feedback, and a rewritten version.
    
    Input Text: "${text}"
  `;
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER },
          coherence: { type: Type.STRING },
          grammar: { type: Type.STRING },
          vocabulary: { type: Type.STRING },
          improvedVersion: { type: Type.STRING }
        },
        required: ["score", "coherence", "grammar", "vocabulary", "improvedVersion"]
      }
    }
  });
  if (response.text) {
    return JSON.parse(response.text);
  }
  throw new Error("Failed to analyze writing");
};
var generateVocabCards = async (topic) => {
  const prompt = `Generate 5 advanced C1-level English words, phrasal verbs, or idioms specifically useful for **Essay Writing** or **Speaking Part 3/4** related to: "${topic}".
  Focus on words that are often misused or impress examiners (e.g., 'ubiquitous', 'exacerbate', 'mitigate').
  Crucially, provide a 'memoryAid' (a mnemonic or logic to remember it) and 'usageContext' (e.g., Use in formal essays to introduce a contrast).`;
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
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
    return JSON.parse(response.text);
  }
  return [];
};
var generateUseOfEnglish = async () => {
  const parts = ["multiple_choice_cloze", "open_cloze", "word_formation", "key_word_transformation"];
  const selectedPart = parts[Math.floor(Math.random() * parts.length)];
  const prompt = `Generate a Cambridge C1 Advanced (CAE) **Use of English Part: ${selectedPart}** exercise.
  
  Format requirements based on type:
  - multiple_choice_cloze: A text with 4 gaps. 'items' must include 'options' (array of 4 strings).
  - open_cloze: A text with 4 gaps. No options. User must type the word.
  - word_formation: A text with 4 gaps. 'question' contains the root word (e.g., "HAPPY"). Correct answer is the transformed word (e.g., "UNHAPPINESS").
  - key_word_transformation: 3 items. 'question' is the lead-in sentence + key word. 'correctAnswer' is the missing part of the second sentence (3-6 words).
  
  Provide an 'explanation' for each correct answer.`;
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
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
    return JSON.parse(response.text);
  }
  throw new Error("Failed to generate Use of English");
};
var generateReading = async () => {
  const prompt = `Generate a short but dense C1-level reading passage (approx 200 words) on a complex topic (e.g., Science, Sociology, History).
  Include 3 multiple-choice questions. 
  Crucially, for each question, provide an 'explanation' that explains WHY the correct answer is right AND specifically why the distractions (wrong options) are incorrect. This is for a user who wants to understand their mistakes.`;
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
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
    return JSON.parse(response.text);
  }
  throw new Error("Failed to generate Reading");
};

// components/WritingModule.tsx
import { jsx, jsxs } from "react/jsx-runtime";
var WRITING_TYPES = [
  "Essay",
  "Report",
  "Proposal",
  "Review",
  "Formal Letter",
  "Informal Letter"
];
var WritingModule = () => {
  const [writingType, setWritingType] = useState(WRITING_TYPES[0]);
  const [topic, setTopic] = useState("The impact of remote work on city centers");
  const [essay, setEssay] = useState("");
  const [loading, setLoading] = useState(false);
  const [topicLoading, setTopicLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const handleGenerateTopic = async () => {
    setTopicLoading(true);
    try {
      const newTopic = await generateWritingTopic(writingType);
      setTopic(newTopic);
    } catch (error) {
      console.error(error);
      alert("Failed to generate topic");
    } finally {
      setTopicLoading(false);
    }
  };
  const handleAnalyze = async () => {
    if (!essay.trim())
      return;
    setLoading(true);
    try {
      const result = await analyzeWriting(essay, topic, writingType);
      setFeedback(result);
    } catch (error) {
      console.error(error);
      alert("Error analyzing text.");
    } finally {
      setLoading(false);
    }
  };
  return /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-6 h-full overflow-y-auto pb-10", children: [
    /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
      /* @__PURE__ */ jsxs("div", { className: "bg-white p-4 rounded-xl shadow-sm border border-slate-200", children: [
        /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Writing Task Type" }),
        /* @__PURE__ */ jsx(
          "select",
          {
            value: writingType,
            onChange: (e) => setWritingType(e.target.value),
            className: "w-full p-2 bg-white text-slate-900 border border-slate-300 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none",
            style: { backgroundColor: "white", color: "#0f172a" },
            children: WRITING_TYPES.map((t) => /* @__PURE__ */ jsx("option", { value: t, children: t }, t))
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "bg-white p-4 rounded-xl shadow-sm border border-slate-200", children: [
        /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Topic / Question Prompt" }),
        /* @__PURE__ */ jsxs("div", { className: "flex gap-2", children: [
          /* @__PURE__ */ jsx(
            "input",
            {
              type: "text",
              value: topic,
              onChange: (e) => setTopic(e.target.value),
              className: "flex-1 p-2 bg-white text-slate-900 border border-slate-300 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none",
              placeholder: "Enter or generate a topic...",
              style: { backgroundColor: "white", color: "#0f172a" }
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              onClick: handleGenerateTopic,
              disabled: topicLoading,
              className: "bg-indigo-100 text-indigo-700 px-4 rounded-md font-semibold hover:bg-indigo-200 transition-colors flex items-center justify-center min-w-[100px]",
              children: topicLoading ? /* @__PURE__ */ jsx("div", { className: "animate-spin h-4 w-4 border-2 border-indigo-700 rounded-full border-t-transparent" }) : "Generate"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex-1 flex flex-col", children: [
        /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Your Answer" }),
        /* @__PURE__ */ jsx(
          "textarea",
          {
            value: essay,
            onChange: (e) => setEssay(e.target.value),
            className: "w-full flex-1 p-4 bg-white text-slate-900 border border-slate-300 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none resize-none min-h-[300px]",
            placeholder: "Start writing here...",
            style: { backgroundColor: "white", color: "#0f172a" }
          }
        ),
        /* @__PURE__ */ jsx("div", { className: "mt-4 flex justify-end", children: /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: handleAnalyze,
            disabled: loading || !essay.trim(),
            className: "bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2",
            children: [
              loading ? "Analyzing..." : "Analyze Writing",
              !loading && /* @__PURE__ */ jsx("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M13 10V3L4 14h7v7l9-11h-7z" }) })
            ]
          }
        ) })
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "space-y-6", children: feedback ? /* @__PURE__ */ jsxs("div", { className: "bg-white rounded-xl shadow-lg border border-indigo-100 overflow-hidden", children: [
      /* @__PURE__ */ jsxs("div", { className: "bg-indigo-600 p-6 text-white flex justify-between items-center", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h3", { className: "text-2xl font-bold", children: "Analysis Result" }),
          /* @__PURE__ */ jsx("p", { className: "opacity-80 text-sm", children: "Target: C1 Advanced" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center bg-white/20 p-3 rounded-lg backdrop-blur-sm", children: [
          /* @__PURE__ */ jsx("span", { className: "text-3xl font-black", children: feedback.score }),
          /* @__PURE__ */ jsx("span", { className: "text-xs font-medium uppercase", children: "Score" })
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
            /* @__PURE__ */ jsx("h4", { className: "font-bold text-slate-700 mb-2 text-sm uppercase", children: "Coherence" }),
            /* @__PURE__ */ jsx("p", { className: "text-sm text-slate-600", children: feedback.coherence })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h4", { className: "font-bold text-indigo-600 mb-2 text-lg", children: "Improved Version" }),
          /* @__PURE__ */ jsx("div", { className: "bg-indigo-50 p-6 rounded-xl text-slate-700 leading-relaxed border-l-4 border-indigo-400 italic", children: feedback.improvedVersion })
        ] })
      ] })
    ] }) : /* @__PURE__ */ jsxs("div", { className: "h-full flex flex-col items-center justify-center text-slate-400 p-8 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50", children: [
      /* @__PURE__ */ jsx("svg", { className: "w-16 h-16 mb-4 opacity-50", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" }) }),
      /* @__PURE__ */ jsx("p", { className: "text-lg font-medium", children: "Your feedback will appear here" }),
      /* @__PURE__ */ jsx("p", { className: "text-sm mt-2 max-w-xs text-center", children: "Select a task type, write your response, and get instant C1-level grading." })
    ] }) })
  ] });
};

// components/UseOfEnglishModule.tsx
import { useState as useState2, useEffect } from "react";
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
var UseOfEnglishModule = ({ onDone }) => {
  const [exercise, setExercise] = useState2(null);
  const [userAnswers, setUserAnswers] = useState2({});
  const [submitted, setSubmitted] = useState2(false);
  const [loading, setLoading] = useState2(false);
  const loadExercise = async () => {
    setLoading(true);
    setSubmitted(false);
    setUserAnswers({});
    try {
      const data = await generateUseOfEnglish();
      setExercise(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    loadExercise();
  }, []);
  const handleAnswer = (id, value) => {
    setUserAnswers((prev) => ({ ...prev, [id]: value }));
  };
  const handleSubmit = () => {
    setSubmitted(true);
  };
  if (loading)
    return /* @__PURE__ */ jsx2("div", { className: "flex items-center justify-center h-full", children: /* @__PURE__ */ jsx2("div", { className: "animate-spin h-10 w-10 border-4 border-indigo-500 rounded-full border-t-transparent" }) });
  if (!exercise)
    return /* @__PURE__ */ jsxs2("div", { className: "text-center p-10", children: [
      "Failed to load exercise. ",
      /* @__PURE__ */ jsx2("button", { onClick: loadExercise, className: "text-indigo-600 underline", children: "Retry" })
    ] });
  const isMultipleChoice = exercise.type === "multiple_choice_cloze";
  return /* @__PURE__ */ jsxs2("div", { className: "max-w-3xl mx-auto p-4 pb-20 overflow-y-auto h-full", children: [
    /* @__PURE__ */ jsxs2("div", { className: "mb-6 flex justify-between items-center", children: [
      /* @__PURE__ */ jsxs2("div", { children: [
        /* @__PURE__ */ jsxs2("span", { className: "text-xs font-bold text-indigo-500 tracking-wider uppercase bg-indigo-50 px-2 py-1 rounded", children: [
          "Part: ",
          exercise.type.replace(/_/g, " ")
        ] }),
        /* @__PURE__ */ jsx2("h2", { className: "text-2xl font-bold text-slate-800 mt-2", children: exercise.title })
      ] }),
      !onDone && /* @__PURE__ */ jsxs2("button", { onClick: loadExercise, className: "text-sm text-slate-500 hover:text-indigo-600 flex items-center gap-1", children: [
        /* @__PURE__ */ jsx2("svg", { className: "w-4 h-4", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx2("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" }) }),
        "New Exercise"
      ] })
    ] }),
    exercise.text && /* @__PURE__ */ jsx2("div", { className: "bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-6 font-serif text-lg leading-relaxed text-slate-700 whitespace-pre-wrap", children: exercise.text }),
    /* @__PURE__ */ jsx2("div", { className: "space-y-4", children: exercise.items.map((item) => {
      const isCorrect = userAnswers[item.id]?.trim().toLowerCase() === item.correctAnswer.toLowerCase();
      return /* @__PURE__ */ jsx2("div", { className: `p-4 rounded-xl border transition-colors ${submitted ? isCorrect ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200" : "bg-white border-slate-200"}`, children: /* @__PURE__ */ jsxs2("div", { className: "flex flex-col md:flex-row gap-4 items-start md:items-center justify-between", children: [
        /* @__PURE__ */ jsxs2("div", { className: "flex-1", children: [
          /* @__PURE__ */ jsxs2("div", { className: "font-medium text-slate-800 mb-2", children: [
            /* @__PURE__ */ jsx2("span", { className: "inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-xs font-bold mr-2", children: item.id }),
            item.question
          ] }),
          submitted && !isCorrect && /* @__PURE__ */ jsxs2("div", { className: "text-sm text-red-600 mt-1", children: [
            "Correct: ",
            /* @__PURE__ */ jsx2("span", { className: "font-bold", children: item.correctAnswer })
          ] }),
          submitted && /* @__PURE__ */ jsx2("p", { className: "text-xs text-slate-500 mt-2 italic", children: item.explanation })
        ] }),
        /* @__PURE__ */ jsx2("div", { className: "w-full md:w-48", children: isMultipleChoice && item.options ? /* @__PURE__ */ jsxs2(
          "select",
          {
            disabled: submitted,
            className: "w-full p-2 rounded-lg border border-slate-300 bg-white text-slate-900",
            onChange: (e) => handleAnswer(item.id, e.target.value),
            value: userAnswers[item.id] || "",
            style: { backgroundColor: "white", color: "#0f172a" },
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
            className: "w-full p-2 rounded-lg border border-slate-300 bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none",
            placeholder: "Answer...",
            value: userAnswers[item.id] || "",
            onChange: (e) => handleAnswer(item.id, e.target.value),
            style: { backgroundColor: "white", color: "#0f172a" }
          }
        ) })
      ] }) }, item.id);
    }) }),
    /* @__PURE__ */ jsx2("div", { className: "mt-8 flex justify-end gap-4", children: !submitted ? /* @__PURE__ */ jsx2(
      "button",
      {
        onClick: handleSubmit,
        className: "px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg transition-transform active:scale-95",
        children: "Check Answers"
      }
    ) : onDone && /* @__PURE__ */ jsx2("button", { onClick: onDone, className: "px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold shadow-lg transition-transform active:scale-95", children: "Next Section \u2192" }) })
  ] });
};

// components/ReadingModule.tsx
import { useState as useState3, useEffect as useEffect2 } from "react";
import { jsx as jsx3, jsxs as jsxs3 } from "react/jsx-runtime";
var ReadingModule = ({ onDone }) => {
  const [exercise, setExercise] = useState3(null);
  const [selectedAnswers, setSelectedAnswers] = useState3({});
  const [showResults, setShowResults] = useState3(false);
  const [loading, setLoading] = useState3(false);
  const loadExercise = async () => {
    setLoading(true);
    setShowResults(false);
    setSelectedAnswers({});
    try {
      const data = await generateReading();
      setExercise(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };
  useEffect2(() => {
    loadExercise();
  }, []);
  const handleSelect = (qId, optionIdx) => {
    if (showResults)
      return;
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };
  if (loading)
    return /* @__PURE__ */ jsx3("div", { className: "flex items-center justify-center h-full", children: /* @__PURE__ */ jsx3("div", { className: "animate-spin h-10 w-10 border-4 border-teal-500 rounded-full border-t-transparent" }) });
  if (!exercise)
    return /* @__PURE__ */ jsx3("div", { children: "Failed to load." });
  return /* @__PURE__ */ jsxs3("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-6 h-full pb-20 overflow-hidden", children: [
    /* @__PURE__ */ jsxs3("div", { className: "lg:h-full overflow-y-auto bg-white p-6 rounded-xl shadow-sm border border-slate-200", children: [
      /* @__PURE__ */ jsx3("h2", { className: "text-xl font-bold text-slate-800 mb-4 font-serif", children: exercise.title }),
      /* @__PURE__ */ jsx3("p", { className: "text-slate-700 leading-8 text-lg font-serif whitespace-pre-wrap", children: exercise.text })
    ] }),
    /* @__PURE__ */ jsxs3("div", { className: "lg:h-full overflow-y-auto space-y-6 p-2", children: [
      exercise.questions.map((q, idx) => {
        const isCorrect = selectedAnswers[q.id] === q.correctAnswerIndex;
        const userSelection = selectedAnswers[q.id];
        return /* @__PURE__ */ jsxs3("div", { className: "bg-white p-5 rounded-xl shadow-sm border border-slate-200", children: [
          /* @__PURE__ */ jsxs3("h3", { className: "font-semibold text-slate-800 mb-3", children: [
            idx + 1,
            ". ",
            q.questionText
          ] }),
          /* @__PURE__ */ jsx3("div", { className: "space-y-2", children: q.options.map((opt, optIdx) => {
            let btnClass = "w-full text-left p-3 rounded-lg border transition-all text-sm ";
            if (showResults) {
              if (optIdx === q.correctAnswerIndex)
                btnClass += "bg-green-100 border-green-500 text-green-800 font-bold";
              else if (optIdx === userSelection && optIdx !== q.correctAnswerIndex)
                btnClass += "bg-red-100 border-red-500 text-red-800 opacity-60";
              else
                btnClass += "bg-slate-50 border-slate-200 opacity-50";
            } else {
              if (userSelection === optIdx)
                btnClass += "bg-indigo-50 border-indigo-500 text-indigo-700";
              else
                btnClass += "bg-white border-slate-200 hover:bg-slate-50";
            }
            return /* @__PURE__ */ jsxs3(
              "button",
              {
                onClick: () => handleSelect(q.id, optIdx),
                disabled: showResults,
                className: btnClass,
                children: [
                  String.fromCharCode(65 + optIdx),
                  ". ",
                  opt
                ]
              },
              optIdx
            );
          }) }),
          showResults && !isCorrect && /* @__PURE__ */ jsxs3("div", { className: "mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800", children: [
            /* @__PURE__ */ jsx3("strong", { children: "Why this is wrong:" }),
            " ",
            q.explanation
          ] }),
          showResults && isCorrect && /* @__PURE__ */ jsxs3("div", { className: "mt-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800", children: [
            /* @__PURE__ */ jsx3("strong", { children: "Analysis:" }),
            " ",
            q.explanation
          ] })
        ] }, q.id);
      }),
      /* @__PURE__ */ jsx3("div", { className: "pt-4 pb-10", children: !showResults ? /* @__PURE__ */ jsx3(
        "button",
        {
          onClick: () => setShowResults(true),
          className: "w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg",
          children: "Check Reading"
        }
      ) : /* @__PURE__ */ jsxs3("div", { className: "flex gap-4", children: [
        /* @__PURE__ */ jsx3("button", { onClick: loadExercise, className: "flex-1 py-4 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold", children: "Next Text" }),
        onDone && /* @__PURE__ */ jsx3("button", { onClick: onDone, className: "flex-1 py-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold", children: "Finish Quick Drill" })
      ] }) })
    ] })
  ] });
};

// components/VocabModule.tsx
import { useState as useState4, useEffect as useEffect3 } from "react";
import { jsx as jsx4, jsxs as jsxs4 } from "react/jsx-runtime";
var RANDOM_TOPICS = [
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
];
var VocabModule = ({ initialTopic = "", onDone }) => {
  const [cards, setCards] = useState4([]);
  const [loading, setLoading] = useState4(false);
  const [unknownWords, setUnknownWords] = useState4(/* @__PURE__ */ new Set());
  const generateRandomTopic = () => RANDOM_TOPICS[Math.floor(Math.random() * RANDOM_TOPICS.length)];
  const handleGenerate = async (searchTopic) => {
    setLoading(true);
    try {
      const newCards = await generateVocabCards(searchTopic);
      setCards(newCards);
      setUnknownWords(/* @__PURE__ */ new Set());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };
  useEffect3(() => {
    const topic = initialTopic || generateRandomTopic();
    handleGenerate(topic);
  }, []);
  const toggleUnknown = (word) => {
    const newSet = new Set(unknownWords);
    if (newSet.has(word)) {
      newSet.delete(word);
    } else {
      newSet.add(word);
    }
    setUnknownWords(newSet);
  };
  return /* @__PURE__ */ jsxs4("div", { className: "max-w-4xl mx-auto h-full overflow-y-auto pb-20 custom-scrollbar", children: [
    /* @__PURE__ */ jsxs4("div", { className: "text-center mb-6 flex flex-col items-center", children: [
      /* @__PURE__ */ jsx4("h2", { className: "text-xl font-bold text-slate-800 mb-1", children: "High-Yield C1 Vocabulary" }),
      /* @__PURE__ */ jsx4("p", { className: "text-slate-500 text-sm mb-4", children: "Mark words you don't know to emphasize them." }),
      !initialTopic && /* @__PURE__ */ jsxs4(
        "button",
        {
          onClick: () => handleGenerate(generateRandomTopic()),
          disabled: loading,
          className: "bg-indigo-100 text-indigo-700 px-4 py-2 rounded-full font-semibold text-sm hover:bg-indigo-200 transition-colors flex items-center gap-2",
          children: [
            /* @__PURE__ */ jsx4("svg", { className: "w-4 h-4", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx4("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" }) }),
            "Shuffle New Words"
          ]
        }
      )
    ] }),
    loading && /* @__PURE__ */ jsx4("div", { className: "flex justify-center py-20", children: /* @__PURE__ */ jsx4("div", { className: "animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" }) }),
    /* @__PURE__ */ jsx4("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-4", children: cards.map((card, idx) => {
      const isUnknown = unknownWords.has(card.word);
      return /* @__PURE__ */ jsxs4(
        "div",
        {
          className: `bg-white rounded-xl p-6 shadow-md border transition-all duration-300 flex flex-col group relative overflow-hidden ${isUnknown ? "border-red-400 ring-2 ring-red-100" : "border-slate-100 hover:shadow-xl"}`,
          children: [
            /* @__PURE__ */ jsx4("div", { className: "absolute top-0 right-0 w-16 h-16 bg-slate-50 rounded-bl-full -mr-8 -mt-8" }),
            /* @__PURE__ */ jsxs4("div", { className: "relative z-10", children: [
              /* @__PURE__ */ jsxs4("div", { className: "flex justify-between items-start mb-2", children: [
                /* @__PURE__ */ jsx4("h3", { className: `text-xl font-bold ${isUnknown ? "text-red-600" : "text-slate-800"}`, children: card.word }),
                /* @__PURE__ */ jsx4(
                  "button",
                  {
                    onClick: () => toggleUnknown(card.word),
                    className: `p-2 rounded-full ${isUnknown ? "bg-red-100 text-red-600" : "bg-slate-100 text-slate-400 hover:bg-slate-200"}`,
                    title: "Mark as unknown",
                    children: isUnknown ? /* @__PURE__ */ jsx4("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx4("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" }) }) : /* @__PURE__ */ jsxs4("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: [
                      /* @__PURE__ */ jsx4("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M15 12a3 3 0 11-6 0 3 3 0 016 0z" }),
                      /* @__PURE__ */ jsx4("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" })
                    ] })
                  }
                )
              ] }),
              /* @__PURE__ */ jsx4("p", { className: "text-slate-600 text-sm mb-4 leading-snug", children: card.definition }),
              /* @__PURE__ */ jsx4("div", { className: "bg-slate-50 p-3 rounded-md mb-3 border-l-4 border-indigo-400", children: /* @__PURE__ */ jsxs4("p", { className: "text-slate-700 text-sm italic", children: [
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
                  /* @__PURE__ */ jsx4("span", { className: "text-xs font-bold text-purple-600 uppercase tracking-wide", children: "Usage" }),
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
    onDone && cards.length > 0 && /* @__PURE__ */ jsx4("div", { className: "flex justify-center mt-8", children: /* @__PURE__ */ jsx4("button", { onClick: onDone, className: "bg-green-600 text-white px-8 py-3 rounded-xl font-bold text-lg shadow-lg hover:bg-green-700 hover:scale-105 transition-all", children: "Next Exercise \u2192" }) })
  ] });
};

// components/QuickSession.tsx
import { useState as useState5 } from "react";
import { jsx as jsx5, jsxs as jsxs5 } from "react/jsx-runtime";
var QuickSession = ({ onExit }) => {
  const [step, setStep] = useState5(0);
  const steps = [
    { name: "Vocabulary Injection", component: /* @__PURE__ */ jsx5(VocabModule, { initialTopic: "Random C1 Topic", onDone: () => setStep(1) }) },
    { name: "Use of English Drill", component: /* @__PURE__ */ jsx5(UseOfEnglishModule, { onDone: () => setStep(2) }) },
    { name: "Speed Reading", component: /* @__PURE__ */ jsx5(ReadingModule, { onDone: onExit }) }
  ];
  return /* @__PURE__ */ jsxs5("div", { className: "h-full flex flex-col", children: [
    /* @__PURE__ */ jsxs5("div", { className: "mb-6", children: [
      /* @__PURE__ */ jsxs5("div", { className: "flex justify-between items-center mb-2", children: [
        /* @__PURE__ */ jsx5("h2", { className: "text-xl font-bold text-slate-800", children: "Quick 20m Drill" }),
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
          className: "h-full bg-indigo-600 transition-all duration-500 ease-out",
          style: { width: `${(step + 1) / 3 * 100}%` }
        }
      ) })
    ] }),
    /* @__PURE__ */ jsx5("div", { className: "flex-1 overflow-hidden relative bg-white/50 rounded-2xl border border-slate-200", children: steps[step].component })
  ] });
};

// App.tsx
import { jsx as jsx6, jsxs as jsxs6 } from "react/jsx-runtime";
var App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState6(false);
  const [username, setUsername] = useState6("");
  const [password, setPassword] = useState6("");
  const [loginError, setLoginError] = useState6("");
  const [mode, setMode] = useState6("DASHBOARD" /* DASHBOARD */);
  const [sidebarOpen, setSidebarOpen] = useState6(false);
  const handleLogin = (e) => {
    e.preventDefault();
    const env2 = window.process?.env || {};
    const singleUser = env2.APP_USER;
    const singlePass = env2.APP_PASS;
    if (singleUser && username === singleUser && password === singlePass) {
      setIsAuthenticated(true);
      setLoginError("");
      return;
    }
    const usersList = env2.APP_USERS || "";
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
    return /* @__PURE__ */ jsx6("div", { className: "min-h-screen flex items-center justify-center bg-slate-100 p-4", children: /* @__PURE__ */ jsxs6("div", { className: "bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-200", children: [
      /* @__PURE__ */ jsxs6("div", { className: "text-center mb-8", children: [
        /* @__PURE__ */ jsx6("h1", { className: "text-3xl font-bold bg-gradient-to-r from-indigo-600 to-cyan-500 bg-clip-text text-transparent", children: "C1 Master" }),
        /* @__PURE__ */ jsx6("p", { className: "text-slate-500 mt-2", children: "Please log in to continue" })
      ] }),
      /* @__PURE__ */ jsxs6("form", { onSubmit: handleLogin, className: "space-y-6", children: [
        /* @__PURE__ */ jsxs6("div", { children: [
          /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Username" }),
          /* @__PURE__ */ jsx6(
            "input",
            {
              type: "text",
              value: username,
              onChange: (e) => setUsername(e.target.value),
              className: "w-full p-3 bg-white text-slate-900 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none",
              placeholder: "Enter username",
              style: { backgroundColor: "white", color: "#0f172a" }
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
              className: "w-full p-3 bg-white text-slate-900 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none",
              placeholder: "Enter password",
              style: { backgroundColor: "white", color: "#0f172a" }
            }
          )
        ] }),
        loginError && /* @__PURE__ */ jsx6("p", { className: "text-red-500 text-sm text-center font-medium", children: loginError }),
        /* @__PURE__ */ jsx6(
          "button",
          {
            type: "submit",
            className: "w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg active:scale-95",
            children: "Access App"
          }
        )
      ] })
    ] }) });
  }
  return /* @__PURE__ */ jsxs6("div", { className: "min-h-screen flex flex-col md:flex-row bg-slate-50 text-slate-800 font-sans overflow-hidden", children: [
    /* @__PURE__ */ jsxs6("div", { className: "md:hidden bg-slate-900 text-white p-4 flex justify-between items-center z-30 relative shadow-md", children: [
      /* @__PURE__ */ jsx6("h1", { className: "text-lg font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent", children: "C1 English Master" }),
      /* @__PURE__ */ jsx6("button", { onClick: () => setSidebarOpen(!sidebarOpen), className: "p-2 focus:outline-none text-white", children: sidebarOpen ? /* @__PURE__ */ jsx6("svg", { className: "w-6 h-6", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M6 18L18 6M6 6l12 12" }) }) : /* @__PURE__ */ jsx6("svg", { className: "w-6 h-6", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M4 6h16M4 12h16M4 18h16" }) }) })
    ] }),
    /* @__PURE__ */ jsxs6("aside", { className: `
        fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-white flex flex-col transform transition-transform duration-300 ease-in-out shadow-2xl
        md:relative md:translate-x-0 md:shadow-none
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
      `, children: [
      /* @__PURE__ */ jsxs6("div", { className: "p-6 border-b border-slate-800 hidden md:block", children: [
        /* @__PURE__ */ jsx6("h1", { className: "text-xl font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent cursor-pointer", onClick: () => handleNavClick("DASHBOARD" /* DASHBOARD */), children: "C1 English Master" }),
        /* @__PURE__ */ jsx6("p", { className: "text-xs text-slate-400 mt-1", children: "Gemini Powered Prep" })
      ] }),
      /* @__PURE__ */ jsxs6("nav", { className: "flex-1 p-4 space-y-2 mt-16 md:mt-0", children: [
        /* @__PURE__ */ jsx6(
          NavItem,
          {
            active: mode === "DASHBOARD" /* DASHBOARD */,
            onClick: () => handleNavClick("DASHBOARD" /* DASHBOARD */),
            icon: /* @__PURE__ */ jsx6("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" }) }),
            label: "Dashboard"
          }
        ),
        /* @__PURE__ */ jsx6("div", { className: "pt-4 pb-2 px-2 text-xs font-bold text-slate-500 uppercase", children: "Study Modules" }),
        /* @__PURE__ */ jsx6(
          NavItem,
          {
            active: mode === "USE_OF_ENGLISH" /* USE_OF_ENGLISH */,
            onClick: () => handleNavClick("USE_OF_ENGLISH" /* USE_OF_ENGLISH */),
            icon: /* @__PURE__ */ jsx6("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" }) }),
            label: "Use of English"
          }
        ),
        /* @__PURE__ */ jsx6(
          NavItem,
          {
            active: mode === "READING" /* READING */,
            onClick: () => handleNavClick("READING" /* READING */),
            icon: /* @__PURE__ */ jsx6("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" }) }),
            label: "Reading"
          }
        ),
        /* @__PURE__ */ jsx6(
          NavItem,
          {
            active: mode === "WRITING" /* WRITING */,
            onClick: () => handleNavClick("WRITING" /* WRITING */),
            icon: /* @__PURE__ */ jsx6("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" }) }),
            label: "Writing Coach"
          }
        ),
        /* @__PURE__ */ jsx6(
          NavItem,
          {
            active: mode === "VOCABULARY" /* VOCABULARY */,
            onClick: () => handleNavClick("VOCABULARY" /* VOCABULARY */),
            icon: /* @__PURE__ */ jsx6("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.778 0-2.675-2.154-1.415-3.414l5-5A2 2 0 009 4h-.172z" }) }),
            label: "Vocabulary"
          }
        ),
        /* @__PURE__ */ jsxs6("div", { className: "pt-6 mt-4 border-t border-slate-800", children: [
          /* @__PURE__ */ jsxs6(
            "button",
            {
              onClick: () => handleNavClick("QUICK_DRILL" /* QUICK_DRILL */),
              className: `w-full flex items-center space-x-3 p-3 rounded-xl transition-all ${mode === "QUICK_DRILL" /* QUICK_DRILL */ ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg" : "bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"}`,
              children: [
                /* @__PURE__ */ jsx6("span", { className: "p-1 bg-white/20 rounded-full", children: /* @__PURE__ */ jsx6("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M13 10V3L4 14h7v7l9-11h-7z" }) }) }),
                /* @__PURE__ */ jsx6("span", { className: "font-bold", children: "Quick 20m Drill" })
              ]
            }
          ),
          /* @__PURE__ */ jsx6("p", { className: "text-xs text-slate-500 text-center mt-2", children: "Perfect for short breaks" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs6("div", { className: "p-4 border-t border-slate-800 text-xs text-slate-500 text-center", children: [
        "Logged in as ",
        /* @__PURE__ */ jsx6("span", { className: "text-slate-300", children: username }),
        /* @__PURE__ */ jsx6("button", { onClick: () => setIsAuthenticated(false), className: "block w-full mt-2 text-red-400 hover:text-red-300", children: "Sign Out" })
      ] })
    ] }),
    /* @__PURE__ */ jsx6("main", { className: "flex-1 flex flex-col h-[calc(100vh-64px)] md:h-screen overflow-hidden relative", children: /* @__PURE__ */ jsxs6("div", { className: "flex-1 overflow-hidden p-4 md:p-6 lg:p-8", children: [
      mode === "DASHBOARD" /* DASHBOARD */ && /* @__PURE__ */ jsxs6("div", { className: "max-w-4xl mx-auto space-y-8 animate-fade-in pb-20 overflow-y-auto h-full", children: [
        /* @__PURE__ */ jsxs6("div", { className: "bg-gradient-to-r from-indigo-600 to-cyan-600 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden", children: [
          /* @__PURE__ */ jsx6("div", { className: "absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full -mr-16 -mt-16 blur-3xl" }),
          /* @__PURE__ */ jsxs6("div", { className: "relative z-10", children: [
            /* @__PURE__ */ jsxs6("h2", { className: "text-3xl font-bold mb-2", children: [
              "Welcome back, ",
              username,
              "!"
            ] }),
            /* @__PURE__ */ jsx6("p", { className: "opacity-90 max-w-lg", children: "Ready to master C1 Advanced? Choose a module from the sidebar or start a quick drill if you're short on time." }),
            /* @__PURE__ */ jsxs6(
              "button",
              {
                onClick: () => handleNavClick("QUICK_DRILL" /* QUICK_DRILL */),
                className: "mt-6 bg-white text-indigo-600 px-6 py-3 rounded-xl font-bold hover:bg-indigo-50 transition-colors shadow-lg flex items-center gap-2",
                children: [
                  /* @__PURE__ */ jsx6("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" }) }),
                  "Start 20m Session"
                ]
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxs6("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-6", children: [
          /* @__PURE__ */ jsx6(
            DashboardCard,
            {
              title: "Use of English",
              desc: "Master Part 1-4 grammar and vocab tasks",
              color: "bg-emerald-500",
              onClick: () => handleNavClick("USE_OF_ENGLISH" /* USE_OF_ENGLISH */)
            }
          ),
          /* @__PURE__ */ jsx6(
            DashboardCard,
            {
              title: "Reading",
              desc: "Complex text analysis with explanations",
              color: "bg-purple-500",
              onClick: () => handleNavClick("READING" /* READING */)
            }
          ),
          /* @__PURE__ */ jsx6(
            DashboardCard,
            {
              title: "Writing Coach",
              desc: "Get AI feedback on Essays and Reports",
              color: "bg-pink-500",
              onClick: () => handleNavClick("WRITING" /* WRITING */)
            }
          )
        ] })
      ] }),
      mode === "USE_OF_ENGLISH" /* USE_OF_ENGLISH */ && /* @__PURE__ */ jsx6(UseOfEnglishModule, {}),
      mode === "READING" /* READING */ && /* @__PURE__ */ jsx6(ReadingModule, {}),
      mode === "WRITING" /* WRITING */ && /* @__PURE__ */ jsx6(WritingModule, {}),
      mode === "VOCABULARY" /* VOCABULARY */ && /* @__PURE__ */ jsx6(VocabModule, {}),
      mode === "QUICK_DRILL" /* QUICK_DRILL */ && /* @__PURE__ */ jsx6(QuickSession, { onExit: () => setMode("DASHBOARD" /* DASHBOARD */) })
    ] }) })
  ] });
};
var NavItem = ({ active, onClick, icon, label }) => /* @__PURE__ */ jsxs6(
  "button",
  {
    onClick,
    className: `w-full flex items-center space-x-3 p-3 rounded-xl transition-all ${active ? "bg-indigo-600 text-white shadow-lg shadow-indigo-900/50" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`,
    children: [
      /* @__PURE__ */ jsx6("span", { className: `p-1 rounded-lg ${active ? "bg-white/20" : ""}`, children: icon }),
      /* @__PURE__ */ jsx6("span", { className: "font-medium", children: label })
    ]
  }
);
var DashboardCard = ({ title, desc, color, onClick }) => /* @__PURE__ */ jsxs6(
  "div",
  {
    onClick,
    className: "bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group",
    children: [
      /* @__PURE__ */ jsx6("div", { className: `w-12 h-12 ${color} rounded-xl mb-4 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform`, children: /* @__PURE__ */ jsx6("svg", { className: "w-6 h-6", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M13 5l7 7-7 7M5 5l7 7-7 7" }) }) }),
      /* @__PURE__ */ jsx6("h3", { className: "text-xl font-bold text-slate-800 mb-1", children: title }),
      /* @__PURE__ */ jsx6("p", { className: "text-slate-500 text-sm", children: desc })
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
