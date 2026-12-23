import { API } from "@/api/Axios";
import { Sparkles, Search, Layers, BookOpen } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

/* ---------------------------------- */
/* Random graphic generation          */
/* ---------------------------------- */

const GRAPHIC_PALETTES = [
  { from: "#dbeafe", to: "#bfdbfe", accent: "#3b82f6" },
  { from: "#dcfce7", to: "#bbf7d0", accent: "#22c55e" },
  { from: "#fef3c7", to: "#fde68a", accent: "#f59e0b" },
  { from: "#fce7f3", to: "#fbcfe8", accent: "#ec4899" },
  { from: "#ede9fe", to: "#ddd6fe", accent: "#8b5cf6" },
  { from: "#cffafe", to: "#a5f3fc", accent: "#06b6d4" },
  { from: "#ffedd5", to: "#fed7aa", accent: "#f97316" },
];

// Simple deterministic hash so the same subject always gets the same graphic
const hashString = (str = "") => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
};

const generateGraphic = (seed = "") => {
  const hash = hashString(seed);
  const palette = GRAPHIC_PALETTES[hash % GRAPHIC_PALETTES.length];

  // Deterministic pseudo-random values
  const rand = (n, offset = 0) => (hash >> (offset * 3)) % n;

  const circles = Array.from({ length: 5 }, (_, i) => ({
    cx: 10 + rand(80, i),
    cy: 10 + rand(80, i + 1),
    r: 8 + rand(22, i + 2),
    opacity: 0.15 + rand(5, i) / 10,
  }));

  const rotation = rand(360);
  const blobX = 20 + rand(60);
  const blobY = 20 + rand(60);

  return { palette, circles, rotation, blobX, blobY };
};

const SubjectGraphic = ({ seed }) => {
  const { palette, circles, rotation, blobX, blobY } = useMemo(() => generateGraphic(seed), [seed]);

  const gradientId = useMemo(() => `grad-${hashString(seed)}`, [seed]);

  return (
    <div className="relative h-60 w-full overflow-hidden">
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.from} />
            <stop offset="100%" stopColor={palette.to} />
          </linearGradient>
        </defs>

        <rect width="100" height="100" fill={`url(#${gradientId})`} />

        {/* Rotated soft blob */}
        <g transform={`rotate(${rotation} ${blobX} ${blobY})`}>
          <ellipse cx={blobX} cy={blobY} rx="38" ry="26" fill={palette.accent} opacity="0.18" />
        </g>

        {/* Scattered circles */}
        {circles.map((c, i) => (
          <circle key={i} cx={c.cx} cy={c.cy} r={c.r} fill={palette.accent} opacity={c.opacity} />
        ))}

        {/* Subtle grid lines */}
        <g stroke={palette.accent} strokeWidth="0.3" opacity="0.15">
          {[25, 50, 75].map((pos) => (
            <line key={`h-${pos}`} x1="0" y1={pos} x2="100" y2={pos} />
          ))}
          {[25, 50, 75].map((pos) => (
            <line key={`v-${pos}`} x1={pos} y1="0" x2={pos} y2="100" />
          ))}
        </g>
      </svg>
    </div>
  );
};

/* ---------------------------------- */
/* Reusable bits                      */
/* ---------------------------------- */

const TABS = [
  { id: "resource", label: "Courses", buildLink: (id) => `/resources/${id}` },
  { id: "quiz", label: "Quizzes", buildLink: (id) => `/subjects/${id}/quizzes` },
  // { id: "assessment", label: "Assessments", buildLink: (id) => `/subjects/${id}/assessments` },
  { id: "past-exams", label: "Past Exams", buildLink: (id) => `/subjects/${id}/past-exams` },
];

const SubjectCardSkeleton = () => (
  <div className="h-72 animate-pulse overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
    <div className="h-60 w-full bg-slate-100" />
    <div className="space-y-2 p-5">
      <div className="h-5 w-32 rounded bg-slate-100" />
      <div className="h-4 w-48 rounded bg-slate-100" />
    </div>
  </div>
);

const EmptyState = ({ hasQuery }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
      <Layers className="h-6 w-6" />
    </div>
    <h3 className="text-base font-semibold text-slate-800">{hasQuery ? "No matching subjects found" : "No subjects available"}</h3>
    <p className="mt-1 max-w-sm text-sm text-slate-500">
      {hasQuery ? "Try a different search term or clear the query." : "Check back later when new subjects are published."}
    </p>
  </div>
);

/* ---------------------------------- */
/* Main component                     */
/* ---------------------------------- */

const HomePage = () => {
  const [subjects, setSubjects] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [tab, setTab] = useState("resource");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const fetchSubjects = async () => {
      try {
        const res = await API.get("/api/subjects");
        if (!cancelled) setSubjects(res.data.subjects || []);
      } catch (err) {
        console.error("Error fetching subjects:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchSubjects();
    return () => {
      cancelled = true;
    };
  }, []);

  const activeTab = TABS.find((t) => t.id === tab) ?? TABS[0];

  const filteredSubjects = useMemo(
    () => subjects.filter((sub) => sub.name?.toLowerCase().includes(searchQuery.trim().toLowerCase())),
    [subjects, searchQuery],
  );

  return (
    <>
      {/* Tabs */}
      <div className="mb-5 bg-slate-50 pt-5 md:pt-10 px-2 flex items-center gap-6 overflow-x-auto border-b border-border">
        {TABS.map(({ id, label }) => {
          const isActive = tab === id;
          return (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={[
                "whitespace-nowrap pb-2 text-lg font-medium transition-colors",
                isActive ? "border-b-2 border-blue-900 font-semibold text-blue-900" : "text-slate-600 hover:text-slate-900",
              ].join(" ")}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="min-h-screen px-2 md:px-6 pb-3 pt-2">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-500/10 text-primary">
              <Sparkles className="h-4 w-4" />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Learning Dashboard</h1>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search subjects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded border border-slate-200 bg-white py-2 pl-9 pr-4 text-sm text-slate-800 placeholder-slate-400 shadow-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <SubjectCardSkeleton key={i} />
            ))}
          </div>
        ) : filteredSubjects.length === 0 ? (
          <EmptyState hasQuery={Boolean(searchQuery.trim())} />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSubjects.map((sub) => (
              <Link
                key={sub._id}
                to={activeTab.buildLink(sub._id)}
                className="group flex flex-col overflow-hidden rounded border border-slate-200/80 bg-white shadow-sm transition-all duration-200"
              >
                <SubjectGraphic seed={sub._id || sub.name} />
                <div className="p-5">
                  <h3 className="text-lg font-bold text-slate-800 transition-colors group-hover:text-blue-900">{sub.name}</h3>
                  {sub.description && <p className="mt-1 line-clamp-2 text-sm text-slate-500">{sub.description}</p>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default HomePage;
