import React, { useEffect, useRef, useState } from "react";
import {
  Search,
  SendHorizonal,
  X,
  BellOff,
  Pin,
  Calendar,
  Archive,
  Mail,
  PenSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Info,
  ArrowLeft,
  Paperclip,
  FileText,
  Image as ImageIcon,
  Link2,
  Mic,
} from "lucide-react";
import MessageContent, { FileCard, LinkCard } from "./MessageContent";
import { CONVERSATIONS } from "./demoData";

const Avatar = ({ initials, color, size = "h-9 w-9", online, verified }) => (
  <span className={`relative flex ${size} shrink-0 items-center justify-center rounded-full ${color} text-xs font-bold text-white`}>
    {initials}
    {verified && (
      <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-600 text-[9px] text-white ring-2 ring-white">
        ✓
      </span>
    )}
    {online !== undefined && !verified && (
      <span className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white ${online ? "bg-green-500" : "bg-gray-300"}`} />
    )}
  </span>
);

/* ---------------- Left: Messages Sidebar ---------------- */
const ConversationList = ({ activeId, onSelect, threads, collapsed, onToggleCollapse, mobileOpen }) => (
  <aside
    className={`
      h-[calc(100vh-64px)] flex-col border-r border-gray-200 bg-white
      transition-all duration-200
      md:flex md:shrink-0 md:sticky md:top-16 md:overflow-hidden
      ${mobileOpen ? "flex w-full" : "hidden md:flex"}
      ${collapsed ? "md:w-14 md:hover:w-72" : "md:w-72"}
    `}
  >
    <div className="flex h-full w-full flex-col md:w-72">
      {/* Header: Search + Collapse Toggle */}
      <div className="flex items-center gap-2 border-b border-gray-200 px-3 py-3">
        <div className="flex flex-1 items-center gap-2 rounded-full bg-gray-100 px-3 py-1.5">
          <Search className="h-4 w-4 shrink-0 text-gray-400" />
          <input placeholder="Search in Temari.et" className="w-full bg-transparent text-xs text-gray-700 placeholder-gray-400 focus:outline-none" />
        </div>
        {/* Collapse button only on desktop */}
        <button
          onClick={onToggleCollapse}
          className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 md:flex"
          aria-label={collapsed ? "Pin messages open" : "Collapse messages"}
          title={collapsed ? "Pin open" : "Collapse"}
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
      </div>

      {/* Section Label */}
      <div className="flex items-center justify-between px-4 pt-3 pb-1">
        <span className="text-xs font-semibold text-gray-700">Temari.et</span>
        <span className="text-[11px] text-gray-400">{threads.length} chats</span>
      </div>

      {/* Threads */}
      <div className="flex-1 space-y-1 overflow-y-auto no-scrollbar p-2">
        {threads.map((c) => {
          const last = c.messages[c.messages.length - 1];
          const lastPreview = last?.text || (last?.attachments?.length ? `Shared ${last.attachments[0].name || "an attachment"}` : "");
          const active = activeId === c.id;
          return (
            <button
              key={c.id}
              onClick={() => onSelect(c.id)}
              className={`relative flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors ${
                active ? "bg-cyan-800/10" : "hover:bg-gray-50"
              }`}
            >
              {active && <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-cyan-700" />}
              <Avatar initials={c.initials} color={c.color} online={c.online} />
              <span className="min-w-0 flex-1">
                <span className={`block truncate text-sm font-semibold ${active ? "text-cyan-900" : "text-gray-800"}`}>{c.name}</span>
                <span className={`block truncate text-xs text-gray-400 ${collapsed ? "hidden md:group-hover:block" : ""}`}>{lastPreview}</span>
              </span>
              <span className={`shrink-0 text-[10px] text-gray-400 ${collapsed ? "hidden md:group-hover:block" : ""}`}>{last?.time}</span>
            </button>
          );
        })}
      </div>

      {/* Floating Compose Button */}
      <div className="relative p-3">
        <button
          className="ml-auto flex h-10 w-10 items-center justify-center rounded-full bg-cyan-700 text-white shadow-md transition-colors hover:bg-cyan-800"
          aria-label="New message"
        >
          <PenSquare className="h-4 w-4" />
        </button>
      </div>
    </div>
  </aside>
);

/* ---------------- Right: Chat Details Sidebar ---------------- */
const ChatDetailsSidebar = ({ convo, open, onClose, mobileOpen }) => {
  const [tab, setTab] = useState("Media");
  const tabs = ["Media", "Files", "Links", "Voice"];

  // Collect every attachment shared in this conversation
  const shared = convo.messages.flatMap((m) =>
    (m.attachments || []).map((a) => ({ ...a, from: m.from, time: m.time }))
  );
  const media = shared.filter((a) => a.type === "image");
  const files = shared.filter((a) => a.type === "file");
  const links = shared.filter((a) => a.type === "link");

  const TAB_CONTENT = {
    Media: media,
    Files: files,
    Links: links,
    Voice: [],
  };
  const current = TAB_CONTENT[tab] || [];
  const tabMeta = {
    Media: { icon: ImageIcon, label: "photos and videos" },
    Files: { icon: FileText, label: "documents and files" },
    Links: { icon: Link2, label: "links" },
    Voice: { icon: Mic, label: "voice messages" },
  };
  const meta = tabMeta[tab];
  const MetaIcon = meta.icon;

  return (
    <aside
      className={`
        h-[calc(100vh-64px)] flex-col border-l border-gray-200 bg-white
        transition-all duration-200
        md:flex md:shrink-0 md:sticky md:top-16 md:overflow-hidden
        ${mobileOpen ? "flex w-full" : "hidden md:flex"}
        ${open ? "md:w-80" : "md:w-0 md:border-l-0"}
      `}
    >
      <div className="flex h-full w-full flex-col md:w-80">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
          <div className="flex items-center gap-2">
            {/* Back button on mobile */}
            <button
              onClick={onClose}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 md:hidden"
              aria-label="Back to chat"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <p className="text-sm font-semibold text-gray-800">Conversation details</p>
          </div>
          <button
            onClick={onClose}
            className="hidden h-7 w-7 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 md:flex"
            aria-label="Close details"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar">
          {/* Profile summary */}
          <div className="flex flex-col items-center gap-2 px-4 pt-6 pb-4 text-center">
            <Avatar initials={convo.initials} color={convo.color} size="h-16 w-16 text-lg" verified />
            <p className="mt-1 text-base font-bold text-gray-900">{convo.name}</p>
            <p className="text-xs text-gray-500">{convo.role || "Official Temari.et channel"}</p>
          </div>

          {/* Action grid */}
          <div className="grid grid-cols-2 gap-2 px-4 pb-4">
            <button className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-gray-50/70 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-100">
              <BellOff className="h-3.5 w-3.5" /> Mute
            </button>
            <button className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-gray-50/70 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-100">
              <Pin className="h-3.5 w-3.5" /> Pin
            </button>
            <button className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-gray-50/70 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-100">
              <Search className="h-3.5 w-3.5" /> Search
            </button>
            <button className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-gray-50/70 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-100">
              <Calendar className="h-3.5 w-3.5" /> Jump to
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-200 px-2">
            {tabs.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 border-b-2 py-2.5 text-xs font-medium transition-colors ${
                  tab === t ? "border-cyan-700 text-cyan-800" : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Tab content */}
          {tab === "Media" && media.length > 0 && (
            <div className="grid grid-cols-2 gap-2 px-4 pb-4">
              {media.map((img, i) => (
                <div key={i} className="overflow-hidden rounded-xl border border-gray-200">
                  <div className={`flex h-24 items-center justify-center bg-gradient-to-br ${
                    ["from-cyan-500 to-blue-600", "from-violet-500 to-purple-600", "from-emerald-500 to-teal-600", "from-amber-500 to-orange-600"][img.seed % 4]
                  }`}>
                    <ImageIcon className="h-8 w-8 text-white/70" />
                  </div>
                  <p className="truncate px-2 py-1.5 text-[10px] text-gray-500">{img.name}</p>
                </div>
              ))}
            </div>
          )}

          {tab === "Files" && files.length > 0 && (
            <div className="space-y-2 px-4 pb-4">
              {files.map((f, i) => <FileCard key={i} file={f} mine={f.from === "me"} />)}
            </div>
          )}

          {tab === "Links" && links.length > 0 && (
            <div className="space-y-2 px-4 pb-4">
              {links.map((l, i) => <LinkCard key={i} link={l} mine={false} />)}
            </div>
          )}

          {/* Empty state */}
          {current.length === 0 && (
            <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-500">
                <MetaIcon className="h-5 w-5" />
              </div>
              <p className="text-sm font-semibold text-gray-800">No {meta.label} yet</p>
              <p className="mt-1 text-xs leading-relaxed text-gray-400">
                {tab === "Media" && "Pictures and videos shared here will appear in this tab."}
                {tab === "Files" && "Documents and files shared here will appear in this tab."}
                {tab === "Links" && "Links shared in this conversation will appear here."}
                {tab === "Voice" && "Voice messages will appear here."}
              </p>
            </div>
          )}
        </div>

        {/* Bottom actions */}
        <div className="border-t border-gray-200 p-2">
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50">
            <Mail className="h-4 w-4 text-gray-500" /> Mark as unread
          </button>
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50">
            <Archive className="h-4 w-4 text-gray-500" /> Archive chat
          </button>
        </div>
      </div>
    </aside>
  );
};

/* ---------------- Chat Pane ---------------- */
const ChatPane = ({ convo, onSend, onAttach, onToggleDetails, detailsOpen, onBackToList }) => {
  const [draft, setDraft] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView();
  }, []);

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    onSend({ text });
    setDraft("");
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
  };

  const messages = convo.messages;

  return (
    <div className="flex flex-1 flex-col min-w-0 bg-white">
      {/* Floating Header */}
      <div className="px-3 pt-3">
        <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-2.5 shadow-sm">
          {/* Back button on mobile */}
          <button
            onClick={onBackToList}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 md:hidden"
            aria-label="Back to chats"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <Avatar initials={convo.initials} color={convo.color} online={convo.online} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <p className="truncate text-sm font-semibold text-gray-900">{convo.name}</p>
              <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-cyan-600 text-[8px] text-white">✓</span>
            </div>
            <p className="truncate text-xs text-gray-400">{convo.role}</p>
          </div>
          <button
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            aria-label="Search in chat"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            onClick={onToggleDetails}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
              detailsOpen ? "bg-cyan-800/15 text-cyan-900" : "text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            }`}
            aria-label="Toggle details"
            title="Toggle details"
          >
            <Info className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-3 overflow-y-auto no-scrollbar bg-gray-50/60 px-4 py-4">
        <div className="mx-auto flex max-w-2xl flex-col gap-2">
          {messages.map((m, i) => {
            const mine = m.from === "me";
            return (
              <div key={i} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <MessageContent message={m} mine={mine} />
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 bg-white px-4 py-3">
        <div className="mx-auto flex max-w-2xl items-end gap-2">
          <button
            onClick={onAttach}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-300 text-gray-500 transition-colors hover:bg-gray-50"
            aria-label="Attach file"
            title="Attach file"
          >
            <Paperclip className="w-4 h-4" />
          </button>
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-gray-300 bg-white px-3 py-2">
            <Search className="h-4 w-4 shrink-0 text-gray-300" />
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder={`Message ${convo.name.split(" ")[0]}...`}
              className="w-full bg-transparent text-sm focus:outline-none"
            />
          </div>
          <button
            onClick={send}
            disabled={!draft.trim()}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-600 text-white transition-colors hover:bg-cyan-700 disabled:opacity-40"
            aria-label="Send"
          >
            <SendHorizonal className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

/* ---------------- Messenger ---------------- */
const Messenger = () => {
  const [activeId, setActiveId] = useState(CONVERSATIONS[0].id);
  const [threads, setThreads] = useState(CONVERSATIONS);
  const [messagesCollapsed, setMessagesCollapsed] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(true);

  // Mobile view state: "list" | "chat" | "details"
  const [mobileView, setMobileView] = useState("list");

  const convo = threads.find((c) => c.id === activeId) || threads[0];

  const sendMessage = (msg) => {
    setThreads((ts) =>
      ts.map((c) => (c.id === convo.id ? { ...c, messages: [...c.messages, { from: "me", time: "now", ...msg }] } : c))
    );
  };

  // Paperclip demo: cycles through sample educational attachments
  const attachSamples = [
    { type: "file", name: "Lecture_Notes_Ch4.pdf", size: "1.8 MB" },
    { type: "file", name: "Lab_Data_Sheet.xlsx", size: "64 KB" },
    { type: "file", name: "Essay_Draft.docx", size: "120 KB" },
    { type: "file", name: "Presentation_Slides.pptx", size: "4.2 MB" },
    { type: "image", name: "whiteboard_photo.jpg", size: "980 KB", caption: "Shared photo", seed: 3 },
    { type: "link", title: "Study guide — this week's topic", domain: "school.edu/resources" },
  ];
  const attachIndex = useRef(0);
  const handleAttach = () => {
    const att = attachSamples[attachIndex.current % attachSamples.length];
    attachIndex.current += 1;
    sendMessage({ text: "", attachments: [att] });
  };

  const handleSelectChat = (id) => {
    setActiveId(id);
    setMobileView("chat"); // On mobile, tapping a chat opens the chat pane
  };

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden bg-white">
      {/* LEFT SIDEBAR */}
      <ConversationList
        activeId={activeId}
        onSelect={handleSelectChat}
        threads={threads}
        collapsed={messagesCollapsed}
        onToggleCollapse={() => setMessagesCollapsed((v) => !v)}
        mobileOpen={mobileView === "list"}
      />

      {/* CHAT PANE */}
      <div className={`flex-1 min-w-0 ${mobileView === "chat" ? "flex" : "hidden"} md:flex`}>
        <ChatPane
          key={convo.id}
          convo={convo}
          onSend={sendMessage}
          onAttach={handleAttach}
          detailsOpen={detailsOpen}
          onToggleDetails={() => {
            setDetailsOpen((v) => !v);
            setMobileView("details");
          }}
          onBackToList={() => setMobileView("list")}
        />
      </div>

      {/* RIGHT DETAILS SIDEBAR */}
      <ChatDetailsSidebar
        convo={convo}
        open={detailsOpen}
        onClose={() => {
          setDetailsOpen(false);
          setMobileView("chat");
        }}
        mobileOpen={mobileView === "details"}
      />
    </div>
  );
};

export default Messenger;
