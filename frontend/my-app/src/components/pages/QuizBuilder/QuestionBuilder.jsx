import { useState } from "react";
import { Trash2 } from "lucide-react";
import { TYPES, TYPE_LABELS, emptyBuilder, buildQuestion } from "./questionUtils";

const inputClass =
  "w-full rounded-lg border border-gray-300 px-3.5 py-2 text-base text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100";

export default function QuestionBuilder({ onSubmit, editing }) {
  // Seed from `editing` on mount. The parent remounts this component via
  // `key` when switching between add/edit, so this runs at the right time.
  const [builder, setBuilder] = useState(editing ?? emptyBuilder);
  const [error, setError] = useState("");

  const set = (patch) => setBuilder((b) => ({ ...b, ...patch }));

  const reset = () => {
    setBuilder(emptyBuilder);
    setError("");
  };

  const handleSubmit = () => {
    const result = buildQuestion(builder);
    if (result.error) {
      setError(result.error);
      return;
    }
    onSubmit(result.question);
    reset();
  };

  return (
    <div className="flex flex-col gap-5 rounded-xl border border-dashed border-gray-300 bg-white p-6">
      {/* Type selector */}
      <div>
        <div className="flex flex-wrap gap-2">
          {TYPES.map((t) => (
            <TypeButton key={t} active={builder.type === t} onClick={() => set({ type: t, correctIndex: -1, tf: "", sa: "" })}>
              {TYPE_LABELS[t]}
            </TypeButton>
          ))}
        </div>
      </div>

      {/* Question prompt */}
      <div className="flex flex-col gap-2">
        <input
          type="text"
          placeholder="Type the question here..."
          value={builder.question}
          onChange={(e) => set({ question: e.target.value })}
          className={inputClass}
        />
      </div>

      {/* Type-specific fields */}
      {builder.type === "MCQ" && <McqFields builder={builder} set={set} />}

      {builder.type === "TrueFalse" && (
        <div className="flex flex-col gap-2">
          <p className="text-base font-medium text-gray-800">Correct answer</p>
          <div className="flex gap-2">
            {["True", "False"].map((v) => (
              <TypeButton key={v} active={builder.tf === v} onClick={() => set({ tf: v })} size="md">
                {v}
              </TypeButton>
            ))}
          </div>
        </div>
      )}

      {builder.type === "ShortAnswer" && (
        <div className="flex flex-col gap-2">
          <label className="text-base font-medium text-gray-800">Expected answer</label>
          <input
            type="text"
            placeholder="For reference — graded manually"
            value={builder.sa}
            onChange={(e) => set({ sa: e.target.value })}
            className={inputClass}
          />
        </div>
      )}

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      {/* Actions */}
      <div className="flex gap-3 pt-1">
        <button type="button" onClick={handleSubmit} className="rounded bg-gray-800 px-4 py-2 text-sm font-medium text-white">
          {editing ? "Save Changes" : "Add Question"}
        </button>

        {editing && (
          <button type="button" onClick={reset} className="rounded-lg border border-gray-300 px-4 py-2.5 text-base text-gray-700 hover:bg-gray-50">
            Cancel edit
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- MCQ option editor ---------- */

function McqFields({ builder, set }) {
  const updateOption = (i, value) => {
    const options = [...builder.options];
    options[i] = value;
    set({ options });
  };

  const removeOption = (i) => {
    const options = builder.options.filter((_, idx) => idx !== i);
    const nextCorrect = builder.correctIndex === i ? -1 : builder.correctIndex > i ? builder.correctIndex - 1 : builder.correctIndex;

    set({
      options: options.length >= 2 ? options : [...options, ""],
      correctIndex: nextCorrect,
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-base font-medium text-gray-800">
        Options
        <span className="ml-1 text-sm font-normal text-gray-500">(select the correct one)</span>
      </p>

      {builder.options.map((opt, i) => (
        <div key={i} className="flex items-center gap-3 rounded-lg">
          <input
            type="radio"
            name="correct-option"
            checked={builder.correctIndex === i}
            onChange={() => set({ correctIndex: i })}
            title="Mark as correct"
            className="h-5 w-5 shrink-0 accent-blue-600"
          />

          <input
            type="text"
            placeholder={`Option ${i + 1}`}
            value={opt}
            onChange={(e) => updateOption(i, e.target.value)}
            className="flex-1 rounded-lg border border-gray-300 bg-white px-3.5 p-2 text-base text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />

          {builder.options.length > 2 && (
            <button
              type="button"
              onClick={() => removeOption(i)}
              className="shrink-0 rounded-lg bg-red-50 p-2 py-1 text-red-600 hover:bg-red-100"
              title="Remove option"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      ))}

      {builder.options.length < 6 && (
        <button
          type="button"
          onClick={() => set({ options: [...builder.options, ""] })}
          className="self-start rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          + Add option
        </button>
      )}
    </div>
  );
}

/* ---------- small button helper ---------- */

function TypeButton({ active, onClick, children, size = "sm" }) {
  const sizing = size === "md" ? "px-5 py-2 text-base" : "px-3.5 py-1.5 text-sm";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg font-medium transition-colors ${sizing} ${
        active ? "bg-gray-100 dark:bg-muted border border-gray-400" : "border border-gray-200 text-gray-700 hover:bg-gray-50"
      }`}
    >
      {children}
    </button>
  );
}
