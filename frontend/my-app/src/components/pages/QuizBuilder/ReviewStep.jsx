import { CheckCircle2 } from "lucide-react";
import React from "react";

export default function ReviewStep({ settings, questions }) {
  const stats = countByType(questions);
  const hasQuestions = questions.length > 0;
  const warnings = collectWarnings(questions);

  return (
    <div className="rounded-xl border border-gray-300 bg-white p-6 max-w-4xl mx-auto">
      <h3 className="mb-6 text-xl font-semibold text-gray-900">Review & Submit</h3>

      {/* Settings */}
      <div className="space-y-4">
        <Row label="Title" value={settings.title || "—"} />

        {settings.description && <Row label="Description" value={settings.description} />}

        <Row label="Topic" value={settings.topic || "—"} />
        <Row label="Duration" value={`${settings.duration || 30} min`} />
        <Row label="Schedule" value={settings.scheduleDate ? new Date(settings.scheduleDate).toLocaleString() : "Immediately"} />

        {settings.instructions && <Row label="Instructions" value={settings.instructions} />}
      </div>

      <hr className="my-6 border-gray-200" />

      {/* Stats */}
      <h4 className="mb-3 text-base font-semibold text-gray-900">Questions overview</h4>

      {hasQuestions ? (
        <div className="space-y-2 text-base text-gray-900">
          <div>Total questions: {questions.length}</div>
          <div>Multiple choice: {stats.MCQ}</div>
          <div>True / False: {stats.TrueFalse}</div>
          <div>Short answer: {stats.ShortAnswer}</div>
        </div>
      ) : (
        <p className="text-base text-gray-900">No questions yet — this quiz can only be saved as a draft.</p>
      )}

      {/* Warnings */}
      {warnings.length > 0 ? (
        <>
          <hr className="my-6 border-gray-200" />
          <h4 className="mb-3 text-base font-semibold text-gray-900">Issues ({warnings.length})</h4>
          <ul className="list-disc space-y-1 pl-5 text-base text-gray-900">
            {warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </>
      ) : (
        <SuccessBanner />
      )}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center gap-2">
      <div className="text-sm font-medium text-gray-500">{label}: </div>
      <div className="whitespace-pre-line text-base text-gray-900">{value}</div>
    </div>
  );
}

function collectWarnings(questions) {
  const warnings = [];

  questions.forEach((q, i) => {
    const n = i + 1;

    if (q.type === "MCQ" && q.options && !q.options.includes(q.correctAnswer)) {
      warnings.push(`Question ${n}: correct answer doesn't match any option.`);
    }
    if (!q.question?.trim()) {
      warnings.push(`Question ${n}: empty question text.`);
    }
  });

  return warnings;
}

function SuccessBanner() {
  return (
    <div className="flex items-center gap-2.5 mt-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-base text-green-800">
      <CheckCircle2 size={18} className="shrink-0 text-green-600" />
      Everything looks good — ready to submit.
    </div>
  );
}

function countByType(questions) {
  return questions.reduce(
    (acc, q) => {
      acc[q.type] = (acc[q.type] || 0) + 1;
      return acc;
    },
    { MCQ: 0, TrueFalse: 0, ShortAnswer: 0 },
  );
}
