import React, { useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Check, ListChecks, PlayCircle, ClipboardList, ExternalLink, FileText, Megaphone, HelpCircle } from "lucide-react";

const CardShell = ({ icon: Icon, badge, title, meta, children, action }) => (
  <div className="flex flex-col rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm">
    <div className="flex items-start gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cyan-50 text-cyan-700">
        <Icon className="h-4.5 w-4.5" />
      </span>
      <div className="min-w-0 flex-1">
        {badge && <span className="mb-0.5 inline-block rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-gray-500">{badge}</span>}
        <p className="truncate text-sm font-semibold text-gray-900">{title}</p>
        {meta && <p className="text-xs text-gray-500">{meta}</p>}
      </div>
      {action}
    </div>
    {children}
  </div>
);

const BookCard = ({ card }) => (
  <CardShell icon={BookOpen} badge="Book" title={card.title} meta={card.meta} action={<ExternalLink className="h-3.5 w-3.5 text-gray-300" />} />
);

const VideoCard = ({ card }) => (
  <CardShell
    icon={PlayCircle}
    badge="Video lesson"
    title={card.title}
    meta={card.meta}
    action={
      <button className="rounded-lg bg-cyan-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-cyan-700">Watch</button>
    }
  />
);

const QuizCard = ({ card }) => (
  <CardShell
    icon={ClipboardList}
    badge="Practice"
    title={card.title}
    meta={card.meta}
    action={
      <Link to="/student-dashboard/quizzes" className="rounded-lg bg-cyan-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-cyan-700">
        Take quiz
      </Link>
    }
  />
);

const ChecklistCard = ({ card }) => {
  const [checked, setChecked] = useState({});
  const done = Object.values(checked).filter(Boolean).length;

  return (
    <CardShell icon={ListChecks} badge="Checklist" title={card.title} meta={`${done}/${card.items.length} done`}>
      <ul className="mt-2.5 space-y-1.5">
        {card.items.map((item, i) => {
          const isChecked = !!checked[i];
          return (
            <li key={i}>
              <button
                onClick={() => setChecked((c) => ({ ...c, [i]: !c[i] }))}
                className="flex w-full items-center gap-2.5 rounded-lg px-1.5 py-1 text-left text-sm text-gray-700 hover:bg-gray-50"
              >
                <span
                  className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition-colors ${
                    isChecked ? "border-cyan-600 bg-cyan-600 text-white" : "border-gray-300 bg-white"
                  }`}
                >
                  {isChecked && <Check className="h-3 w-3" />}
                </span>
                <span className={isChecked ? "text-gray-400 line-through" : ""}>{item}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </CardShell>
  );
};

const ArticleCard = ({ card }) => (
  <CardShell icon={FileText} badge="Article" title={card.title} meta={card.meta} action={<ExternalLink className="h-3.5 w-3.5 text-gray-300" />} />
);

const AnnouncementCard = ({ card }) => (
  <CardShell icon={Megaphone} badge={card.badge || "Announcement"} title={card.title} meta={card.meta}>
    {card.description && <p className="mt-2 text-sm text-gray-600">{card.description}</p>}
  </CardShell>
);

const MCQCard = ({ card }) => {
  const [picked, setPicked] = useState(null);
  const answered = picked !== null;

  return (
    <CardShell icon={HelpCircle} badge="Quiz" title={card.question} meta={card.subject}>
      <div className="mt-2.5 space-y-1.5">
        {card.options.map((opt, i) => {
          const isCorrect = i === card.answer;
          const isPicked = picked === i;
          let cls = "border-gray-200 bg-white text-gray-700 hover:border-cyan-300";
          if (answered && isCorrect) cls = "border-green-500 bg-green-50 text-green-800";
          else if (answered && isPicked) cls = "border-red-400 bg-red-50 text-red-700";
          else if (answered) cls = "border-gray-200 bg-gray-50 text-gray-400";

          return (
            <button
              key={i}
              disabled={answered}
              onClick={() => setPicked(i)}
              className={`flex w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-sm transition-colors ${cls}`}
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-[10px] font-bold">
                {String.fromCharCode(65 + i)}
              </span>
              {opt}
              {answered && isCorrect && <Check className="ml-auto h-4 w-4 text-green-600" />}
            </button>
          );
        })}
      </div>
      {answered && (
        <p className={`mt-2.5 text-sm ${picked === card.answer ? "text-green-700" : "text-red-600"}`}>
          {picked === card.answer ? "Correct! " : "Not quite. "}
          {card.explanation}
        </p>
      )}
    </CardShell>
  );
};

const CARD_COMPONENTS = { book: BookCard, video: VideoCard, quiz: QuizCard, checklist: ChecklistCard, article: ArticleCard, announcement: AnnouncementCard, mcq: MCQCard };

const ChatCards = ({ cards }) => (
  <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
    {cards.map((card, i) => {
      const Comp = CARD_COMPONENTS[card.type];
      return Comp ? <Comp key={i} card={card} /> : null;
    })}
  </div>
);

export default ChatCards;
