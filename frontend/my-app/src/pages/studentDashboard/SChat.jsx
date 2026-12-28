import { API } from "@/api/Axios";
import ChatCards from "@/components/ChatCards";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Plus, SendHorizonal, Sparkles } from "lucide-react";

/* ---------------- fake reply engine (free-text fallback) ---------------- */

const FAKE_REPLIES = [
  "That's a great question! Let me break it down for you step by step.",
  "Here's a simple way to think about it: start with the core concept, then work through an example.",
  "Good thinking! The key thing to remember is [concept]. Want me to give you a practice question?",
  "I can help with that. Try approaching it this way and let me know if it clicks.",
  "Here's a summary: focus on understanding why, not just memorizing the steps.",
];

const GREETING_RE = /^(hi|hello|hey|yo|sup|good (morning|afternoon|evening))\b/i;
const STUDY_RE = /(study|what should i|resources?|homework|exam|test|quiz|learn|practice|stuck|explain|help me|focus)/i;

const buildStudyCards = (subjects) => {
  const names = (subjects || []).map((s) => s.name).filter(Boolean);
  const [s1 = "Core subject", s2 = names[1] || "Elective"] = names.length ? [names[0], names[1] || names[0]] : [];

  return [
    { type: "book", title: `${s1}: Key concepts`, meta: `${s1} · Chapter review · ~15 min read` },
    { type: "video", title: `${s1} lesson: fundamentals`, meta: `${s1} · 12 min video` },
    { type: "book", title: `${s2}: Workbook`, meta: `${s2} · Practice problems` },
    {
      type: "checklist",
      title: "Today's study checklist",
      items: [`Review ${s1} notes`, `Watch one ${s1} video lesson`, "Do 5 practice questions", `Take a short ${s2} quiz`, "Review mistakes"],
    },
    { type: "quiz", title: `${s1} quick check`, meta: "10 questions · ~5 min" },
  ];
};

const generateReply = (text, student, subjects) => {
  const firstName = student?.name?.split(" ")[0];

  if (GREETING_RE.test(text.trim())) {
    return {
      text: `Hi${firstName ? ` ${firstName}` : ""}! I'm your study assistant. Ask me what to study, for resources, or for help with${student?.classId?.name ? ` your ${student.classId.name} class` : " your courses"}.`,
    };
  }

  if (STUDY_RE.test(text)) {
    return {
      text: `Based on${student?.classId?.name ? ` your ${student.classId.name} class` : " your courses"}${student?.departmentId?.name ? ` (${student.departmentId.name})` : ""}, here's what I'd focus on right now:`,
      cards: buildStudyCards(subjects),
    };
  }

  return { text: FAKE_REPLIES[Math.floor(Math.random() * FAKE_REPLIES.length)] };
};

/* ---------------- scripted demo threads ---------------- */

const buildDemoChats = (subjects, student) => {
  const names = (subjects || []).map((s) => s.name).filter(Boolean);
  const [s1 = "Mathematics", s2 = names[1] || "Science", s3 = names[2] || "Humanities"] = names.length
    ? [names[0], names[1] || names[0], names[2] || names[0]]
    : [];
  const cls = student?.classId?.name ? ` your ${student.classId.name} class` : " your classes";

  const msg = (id, role, text, cards) => ({ id, role, text, ...(cards ? { cards } : {}) });

  return [
    {
      id: "demo-study",
      title: "Study plan",
      subtitle: "What to study right now",
      messages: [
        msg("d1-u1", "user", "What should I study today?"),
        msg(
          "d1-a1",
          "assistant",
          `Based on${cls}, here's a focused plan for today — short sessions beat long cramming:`,
          buildStudyCards(subjects),
        ),
        msg("d1-a2", "assistant", "Work through the checklist top to bottom. Want me to quiz you on any of these topics?"),
      ],
    },
    {
      id: "demo-tutor",
      title: "Subject tutor",
      subtitle: "Ask any topic question",
      messages: [
        msg("d2-u1", "user", `Explain ${s1} simply`),
        msg(
          "d2-a1",
          "assistant",
          `${s1} comes down to a few core ideas. Think of it like building blocks — master the basics and everything else stacks on top. Here's the simplest way to approach it:`,
          [
            {
              type: "checklist",
              title: `${s1}: learn in this order`,
              items: ["Definitions & vocabulary", "Core principles", "Worked examples", "Practice problems", "Mixed review"],
            },
            { type: "video", title: `${s1}: the 5-minute intuition`, meta: `${s1} · 5 min video` },
          ],
        ),
        msg("d2-a2", "assistant", "Ask me about any specific part — I can go deeper or give you practice questions."),
      ],
    },
    {
      id: "demo-resources",
      title: "Resource finder",
      subtitle: "Books, videos & articles",
      messages: [
        msg("d3-u1", "user", `Find me resources for ${s2}`),
        msg(
          "d3-a1",
          "assistant",
          `Here are the best resources I found for ${s2} — pick whatever matches your learning style:`,
          [
            { type: "book", title: `${s2}: Complete guide`, meta: `${s2} · Book · ~200 pages` },
            { type: "video", title: `${s2}: video course`, meta: `${s2} · 24 lessons · 6h total` },
            { type: "article", title: `Top 10 ${s2} tips`, meta: `${s2} · Reading · 8 min` },
            { type: "book", title: `${s2}: practice workbook`, meta: `${s2} · 150 exercises` },
          ],
        ),
        msg("d3-a2", "assistant", "Want me to narrow these down — e.g. only videos, or beginner-friendly?"),
      ],
    },
    {
      id: "demo-announcements",
      title: "Announcements",
      subtitle: "What's new at school",
      messages: [
        msg("d4-u1", "user", "Any new announcements?"),
        msg(
          "d4-a1",
          "assistant",
          `Here's what's new${cls ? ` for${cls}` : ""}:`,
          [
            {
              type: "announcement",
              badge: "Event",
              title: "Science fair — sign-ups open",
              meta: "Due Friday · Science dept",
              description: "Students in all classes can register projects. Groups of 1–3 allowed.",
            },
            {
              type: "announcement",
              badge: "Deadline",
              title: "Term paper submissions close",
              meta: "Due in 5 days · All departments",
              description: "Submit via the portal before Friday 11:59 PM. Late work loses 10%.",
            },
            {
              type: "announcement",
              badge: "News",
              title: `New ${s3} lab resources available`,
              meta: "Updated today · Library",
              description: `New ${s3} reference books and simulation software are now on the library portal.`,
            },
          ],
        ),
        msg("d4-a2", "assistant", "I can set reminders for deadlines or dig deeper into any announcement — just ask."),
      ],
    },
    {
      id: "demo-quiz",
      title: "Practice quiz",
      subtitle: "Quiz me interactively",
      messages: [
        msg("d5-u1", "user", `Quiz me on ${s1}`),
        msg(
          "d5-a1",
          "assistant",
          `Alright — ${s1} rapid fire. Answer each question; I'll tell you immediately if you're right.`,
          [
            {
              type: "mcq",
              question: `Which of these is a core ${s1} concept?`,
              options: ["Cellular respiration", "The water cycle", "Supply and demand", "Plate tectonics"],
              answer: 0,
              explanation: "Cellular respiration is a foundational concept in biology.",
              subject: s1,
            },
            {
              type: "mcq",
              question: `What should you do first when solving a ${s1} problem?`,
              options: ["Memorize formulas", "Identify what's being asked", "Guess the answer", "Skip to the end"],
              answer: 1,
              explanation: "Always identify the goal first — it tells you which method to use.",
              subject: s1,
            },
          ],
        ),
        msg("d5-a2", "assistant", "How did you do? Want another round, or a different subject?"),
      ],
    },
  ];
};

const SUGGESTIONS = [
  { label: "What should I study?", chatId: "demo-study" },
  { label: "Quiz me", chatId: "demo-quiz" },
  { label: "Find resources", chatId: "demo-resources" },
  { label: "Latest announcements", chatId: "demo-announcements" },
];

/* ---------------- component ---------------- */

const EMPTY_MESSAGES = [];

const SChat = () => {
  const [userChats, setUserChats] = useState([]); // chats created via "New chat"
  const [extraMessages, setExtraMessages] = useState({}); // live messages appended per chat id
  const [activeChat, setActiveChat] = useState(null);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [student, setStudent] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const bottomRef = useRef(null);

  // Student context: profile + department subjects
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await API.get("/api/students/me");
        const s = res.data.student;
        if (cancelled) return;
        setStudent(s);
        const deptId = s?.departmentId?._id || s?.departmentId;
        if (deptId) {
          const subRes = await API.get(`/api/subjects?departmentId=${deptId}`);
          if (!cancelled) setSubjects(subRes.data.subjects || []);
        }
      } catch (err) {
        console.error("Error loading student context:", err);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  // Scripted demo threads — derived, rebuilds when real subjects arrive
  const demoChats = useMemo(() => buildDemoChats(subjects, student), [subjects, student]);
  const chats = [...userChats, ...demoChats];

  const activeChatId = chats.some((c) => c.id === activeChat) ? activeChat : chats[0]?.id;
  const active = chats.find((c) => c.id === activeChatId);
  const messages = useMemo(
    () => [...(active?.messages || EMPTY_MESSAGES), ...(extraMessages[activeChatId] || EMPTY_MESSAGES)],
    [active, extraMessages, activeChatId],
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing, activeChatId]);

  const appendTo = (chatId, msg) => {
    setExtraMessages((m) => ({ ...m, [chatId]: [...(m[chatId] || []), msg] }));
  };

  const send = (presetText) => {
    const text = (presetText ?? input).trim();
    if (!text || typing || !activeChatId) return;

    appendTo(activeChatId, { id: `u-${Date.now()}`, role: "user", text });
    if (!presetText) setInput("");
    setTyping(true);

    setTimeout(
      () => {
        appendTo(activeChatId, { id: `a-${Date.now()}`, role: "assistant", ...generateReply(text, student, subjects) });
        setTyping(false);
      },
      900 + Math.random() * 800,
    );
  };

  const newChat = () => {
    const id = `c-${Date.now()}`;
    setUserChats((cs) => [{ id, title: "New chat", subtitle: "Ask me anything", messages: [] }, ...cs]);
    setActiveChat(id);
  };

  return (
    <div className="flex h-[calc(100vh-64px)] bg-white font-display">
      {/* Chat history sidebar */}
      <aside className="hidden sm:flex w-64 shrink-0 h-[calc(100vh-64px)] flex-col border-r border-gray-200 bg-gray-50 sticky top-16">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
          <span className="text-sm font-semibold text-gray-800">Demos</span>
          <button onClick={newChat} className="p-1.5 rounded-lg hover:bg-gray-200/60 text-gray-500" title="New chat">
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {chats.map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveChat(c.id)}
              className={`w-full text-left rounded-lg px-3 py-2 transition-colors ${
                activeChatId === c.id ? "bg-cyan-800/15 text-cyan-900" : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <p className="truncate text-md font-medium">{c.title}</p>
              <p className="text-xs text-gray-400">{c.subtitle}</p>
            </button>
          ))}
        </div>
      </aside>

      {/* Chat main */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <div className="mx-auto flex max-w-2xl flex-col gap-4">
            {chats.length === 0 && <p className="text-center text-sm text-gray-400 py-10">Loading demos…</p>}

            {/* Welcome / suggestion chips for empty chats */}
            {active && messages.length === 0 && !typing && (
              <div className="flex flex-col items-center gap-4 py-10 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cyan-50 text-cyan-700">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-lg font-semibold text-gray-900">Hi{student?.name ? `, ${student.name.split(" ")[0]}` : ""} — explore what I can do</p>
                  <p className="mt-1 text-sm text-gray-500">Each demo on the left shows a different capability. Pick one, or type anything below.</p>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s.chatId}
                      onClick={() => setActiveChat(s.chatId)}
                      className="rounded-full border border-cyan-200 bg-cyan-50 px-4 py-1.5 text-sm font-medium text-cyan-800 hover:bg-cyan-100"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                {m.role === "user" ? (
                  <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-cyan-600 px-4 py-2.5 text-sm leading-relaxed text-white">{m.text}</div>
                ) : (
                  <div className="w-full max-w-2xl">
                    <div className="max-w-[80%] rounded-2xl rounded-bl-sm bg-gray-100 px-4 py-2.5 text-sm leading-relaxed text-gray-800">{m.text}</div>
                    {m.cards && <ChatCards cards={m.cards} />}
                  </div>
                )}
              </div>
            ))}
            {typing && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-sm bg-gray-100 px-4 py-3">
                  <span className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-gray-400" style={{ animationDelay: `${i * 150}ms` }} />
                    ))}
                  </span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        </div>

        {/* Input */}
        <div className="border-t border-gray-200 px-4 py-3">
          <div className="mx-auto flex max-w-2xl items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              rows={1}
              placeholder="Ask anything..."
              className="flex-1 resize-none rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
            <button
              onClick={() => send()}
              disabled={!input.trim() || typing || !activeChatId}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-600 text-white transition-colors hover:bg-cyan-700 disabled:opacity-40"
              aria-label="Send"
            >
              <SendHorizonal className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SChat;
