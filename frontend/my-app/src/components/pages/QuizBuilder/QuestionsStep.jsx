import { useState } from "react";
import JsonImport from "./JsonImport";
import QuestionBuilder from "./QuestionBuilder";
import { questionToBuilder } from "./questionUtils";
import { ClipboardPaste } from "lucide-react";

export default function QuestionsStep({ questions, setQuestions, editIndex, setEditIndex }) {
  // Builder is keyed so it resets when switching between add/edit
  const [builderKey, setBuilderKey] = useState(0);
  const [importJson, setImportJson] = useState(false);

  const editingQuestion = editIndex !== null ? questions[editIndex] : null;
  const editingBuilder = editingQuestion ? questionToBuilder(editingQuestion) : null;

  const handleSubmit = (q) => {
    if (editIndex !== null) {
      const next = [...questions];
      next[editIndex] = q;
      setQuestions(next);
    } else {
      setQuestions([...questions, q]);
    }
    setEditIndex(null);
    setBuilderKey((k) => k + 1);
  };

  const handleImport = (valid) => {
    setQuestions([...questions, ...valid]);
  };

  return (
    <div className="flex flex-col gap-5 flex-1 w-full max-w-4xl mx-auto">
      {/* Header + import */}
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold">
          Questions
          {questions.length > 0 && <span className="ml-1 font-normal text-gray-500">({questions.length})</span>}
        </h3>

        <button
          type="button"
          className="inline-flex items-center gap-1 rounded border border-gray-300 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
          onClick={() => setImportJson(!importJson)}
        >
          <ClipboardPaste size={14} />
          Import JSON
        </button>
      </div>
      {importJson && <JsonImport onImport={handleImport} />}

      {/* Builder */}
      <QuestionBuilder key={`${editIndex ?? "new"}-${builderKey}`} editing={editingBuilder} onSubmit={handleSubmit} />
    </div>
  );
}
