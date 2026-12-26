import { useState } from "react";
import { ClipboardPaste } from "lucide-react";
import { normalizeQuestion } from "./questionUtils";

export default function JsonImportPanel({ onImport }) {
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");

  const handleImport = () => {
    setMessage("");

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      setMessage("Invalid JSON — check the format and try again.");
      return;
    }

    const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.questions) ? parsed.questions : null;

    if (!list) {
      setMessage('Expected an array of questions or { "questions": [...] }.');
      return;
    }

    const valid = [];
    let skipped = 0;

    list.forEach((raw) => {
      const q = normalizeQuestion(raw);
      if (q) valid.push(q);
      else skipped++;
    });

    if (valid.length === 0) {
      setMessage("No valid questions found in the JSON.");
      return;
    }

    onImport(valid);
    setMessage(`Imported ${valid.length} question${valid.length === 1 ? "" : "s"}` + (skipped ? `, skipped ${skipped} invalid` : "") + ".");
    setText("");
  };

  return (
    <div>
      <div className="mt-3 flex flex-col gap-2 rounded-lg border border-dashed border-gray-300 p-3">
        <textarea
          rows={5}
          placeholder="Enter valid JSON question data."
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full rounded border border-gray-300 p-2 font-mono text-xs focus:border-blue-500 focus:outline-none"
        />

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleImport}
            disabled={!text.trim()}
            className="rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Import
          </button>

          {message && <span className={`text-xs ${message.startsWith("Imported") ? "text-green-600" : "text-red-600"}`}>{message}</span>}
        </div>
      </div>
    </div>
  );
}
