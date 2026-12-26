// questionUtils.js

export const TYPES = ["MCQ", "TrueFalse", "ShortAnswer"];

export const TYPE_LABELS = {
  MCQ: "Multiple choice",
  TrueFalse: "True / False",
  ShortAnswer: "Short answer",
};

export const emptyBuilder = {
  type: "MCQ",
  question: "",
  options: ["", "", "", ""],
  correctIndex: -1,
  tf: "",
  sa: "",
};

/** Normalize an imported JSON question into our stored shape; null if invalid. */
export function normalizeQuestion(raw) {
  if (!raw || typeof raw !== "object") return null;

  const type = String(raw.type || "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");

  const mapped = {
    mcq: "MCQ",
    multiplechoice: "MCQ",
    truefalse: "TrueFalse",
    shortanswer: "ShortAnswer",
    short: "ShortAnswer",
  }[type];

  if (!mapped) return null;

  const question = String(raw.question ?? raw.q ?? "").trim();
  if (!question) return null;

  const q = { type: mapped, question };

  if (mapped === "MCQ") {
    const source = Array.isArray(raw.options) ? raw.options : Array.isArray(raw.choices) ? raw.choices : [];
    const options = source.map((o) => String(o).trim());
    if (options.length < 2) return null;
    q.options = options;

    // correctAnswer may be the option text or an index into options
    let correct = raw.correctAnswer ?? raw.correct ?? raw.answer;
    if (typeof correct === "number" && options[correct] !== undefined) {
      correct = options[correct];
    }
    correct = String(correct ?? "").trim();
    if (!options.includes(correct)) return null;
    q.correctAnswer = correct;
  } else if (mapped === "TrueFalse") {
    const correct = String(raw.correctAnswer ?? raw.correct ?? raw.answer ?? "")
      .trim()
      .toLowerCase();
    if (!["true", "false"].includes(correct)) return null;
    q.correctAnswer = correct === "true" ? "True" : "False";
  } else {
    const correct = String(raw.correctAnswer ?? raw.correct ?? raw.answer ?? "").trim();
    if (!correct) return null;
    q.correctAnswer = correct;
  }

  return q;
}

/** Convert a stored question into the builder form shape. */
export function questionToBuilder(q) {
  if (q.type === "MCQ") {
    const existing = q.options || [];
    const opts = [...existing, "", "", "", ""].slice(0, Math.max(4, existing.length));
    return {
      type: q.type,
      question: q.question,
      options: opts,
      correctIndex: existing.indexOf(q.correctAnswer),
      tf: "",
      sa: "",
    };
  }

  if (q.type === "TrueFalse") {
    return { ...emptyBuilder, type: q.type, question: q.question, tf: q.correctAnswer };
  }

  return { ...emptyBuilder, type: q.type, question: q.question, sa: q.correctAnswer };
}

/** Validate the builder state and return a stored question, or an error string. */
export function buildQuestion(builder) {
  if (!builder.question.trim()) return { error: "Please enter question text." };

  const q = { type: builder.type, question: builder.question.trim() };

  if (builder.type === "MCQ") {
    const opts = builder.options.map((o) => o.trim()).filter(Boolean);
    if (opts.length < 2) return { error: "Please provide at least 2 options." };

    const correctText = builder.options[builder.correctIndex]?.trim();
    if (!correctText) return { error: "Select the correct option." };

    q.options = opts;
    q.correctAnswer = correctText;
  } else if (builder.type === "TrueFalse") {
    if (!builder.tf) return { error: "Select True or False." };
    q.correctAnswer = builder.tf;
  } else {
    if (!builder.sa.trim()) return { error: "Enter the expected answer." };
    q.correctAnswer = builder.sa.trim();
  }

  return { question: q };
}
