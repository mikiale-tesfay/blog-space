import { ArrowDown, ArrowUp, Pencil, Trash2 } from "lucide-react";

export default function QuestionList({ questions, onMove, onEdit, onRemove }) {
  if (questions.length === 0) return null;

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold text-gray-700">Staged questions ({questions.length})</span>

      {questions.map((q, i) => (
        <div
          key={i}
          className="relative shadow group flex items-center justify-between gap-2 rounded-lg border border-gray-200 bg-white py-2.5 px-4 text-sm"
        >
          <span className="min-w-0 overflow-hidden text-ellipsis line-clamp-3">
            {i + 1}. {q.question}
          </span>

          <span className="hidden group-hover:flex shrink-0 gap-1 absolute right-0 top-0 bg-background px-3 py-2 rounded-lg border border-border">
            <IconButton onClick={() => onMove(i, -1)} disabled={i === 0} title="Move up">
              <ArrowUp size={15} />
            </IconButton>

            <IconButton onClick={() => onMove(i, 1)} disabled={i === questions.length - 1} title="Move down">
              <ArrowDown size={15} />
            </IconButton>

            <IconButton onClick={() => onEdit(i)} title="Edit">
              <Pencil size={15} />
            </IconButton>

            <IconButton onClick={() => onRemove(i)} title="Remove" variant="danger">
              <Trash2 size={15} />
            </IconButton>
          </span>
        </div>
      ))}
    </div>
  );
}

function IconButton({ children, onClick, disabled, title, variant = "default" }) {
  const base = "rounded p-1 disabled:cursor-not-allowed disabled:opacity-40";
  const colors = variant === "danger" ? "bg-red-50 text-red-600 hover:bg-red-100" : "text-gray-600 hover:bg-gray-100";

  return (
    <button type="button" onClick={onClick} disabled={disabled} title={title} className={`${base} ${colors}`}>
      {children}
    </button>
  );
}
