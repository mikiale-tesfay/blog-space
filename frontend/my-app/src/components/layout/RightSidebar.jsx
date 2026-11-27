import { useState } from "react";
import { TrendingUp, Flame, ChevronRight, X, Sparkles, ArrowUpRight } from "lucide-react";

const trendingPosts = [
  { title: "What's the best way to learn Rust in 2025?", community: "rust", votes: "3.4k" },
  { title: "Show off your dev setup", community: "webdev", votes: "1.9k" },
  { title: "Unpopular opinion: tabs > spaces", community: "programming", votes: "1.2k" },
  { title: "What's the best way to learn Rust in 2025?", community: "rust", votes: "3.4k" },
  { title: "Show off your dev setup", community: "webdev", votes: "1.9k" },
  { title: "Unpopular opinion: tabs > spaces", community: "programming", votes: "1.2k" },
  { title: "What's the best way to learn Rust in 2025?", community: "rust", votes: "3.4k" },
  { title: "Show off your dev setup", community: "webdev", votes: "1.9k" },
];

const popularCommunities = [
  { name: "askprogramming", members: "2.4m" },
  { name: "webdev", members: "1.2m" },
  { name: "design", members: "340k" },
  { name: "gaming", members: "2.1m" },
];

export default function RightSidebar() {
  const [visible, setVisible] = useState(true);

  if (!visible) {
    return (
      <button
        onClick={() => setVisible(true)}
        className="sticky top-4 self-start p-2 rounded-md bg-muted
          text-muted-foreground hover:bg-muted-hover"
        aria-label="Show sidebar"
      >
        <ChevronRight size={18} className="rotate-180" />
      </button>
    );
  }

  return (
    <aside className="sticky hidden md:block top-16 h-[calc(100vh-64px)] w-100 px-3 border-l border-border shrink-0 overflow-y-auto no-scrollbar py-4 space-y-4 text-foreground ">
      {/* Trending posts */}
      <section className="p-4 rounded-xl bg-muted">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2 px-3 pt-3 pb-1.5">
            <TrendingUp size={16} className="text-muted-foreground" />
            <h3 className="text-sm font-semibold">Trending Today</h3>
          </div>
          <button onClick={() => setVisible(false)} className="p-1.5 rounded-md text-muted-foreground hover:bg-muted" aria-label="Hide sidebar">
            <X size={16} />
          </button>
        </header>

        <ul className="">
          {trendingPosts.map((p, i) => (
            <li key={p.title}>
              <a href="#" className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-muted transition-colors">
                <span className="text-sm font-semibold text-gray-500 w-4">{i + 1}.</span>
                <span className="flex flex-col min-w-0">
                  <span className="text-sm leading-snug line-clamp-2">{p.title}</span>
                  <span className="text-xs text-muted-foreground mt-0.5">
                    r/{p.community} · {p.votes} votes
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <WidgetLink>See all trending</WidgetLink>
      </section>

      {/* Popular communities */}
      <section className="p-3 bg-muted rounded-xl">
        <div className="flex items-center gap-2 px-3 pt-3 pb-1.5">
          <Flame size={16} className="text-muted-foreground" />
          <h3 className="text-sm font-semibold">Popular communities</h3>
        </div>
        <ul className="space-y-0.5">
          {popularCommunities.map((c) => (
            <li key={c.name}>
              <a href="#" className="flex items-center gap-3 px-2 py-2 rounded-md">
                <span
                  className="h-7 w-7 rounded-full bg-background text-foreground
                    grid place-items-center text-xs font-semibold uppercase shrink-0"
                >
                  {c.name[0]}
                </span>
                <span className="flex flex-col min-w-0">
                  <span className="text-sm truncate">r/{c.name}</span>
                  <span className="text-xs text-muted-foreground">{c.members} members</span>
                </span>
                <ArrowUpRight size={14} className="ml-auto text-muted-foreground" />
              </a>
            </li>
          ))}
        </ul>
        <WidgetLink>Explore all</WidgetLink>
      </section>

      {/* About / platform card */}
      <section className="p-3 rounded-xl bg-muted">
        <div className="flex items-center gap-2 px-3 pt-3 pb-1.5">
          <Sparkles size={16} className="text-muted-foreground" />
          <h3 className="text-sm font-semibold">About Orbit</h3>
        </div>
        <p className="px-2 text-sm text-muted-foreground leading-relaxed">
          A place to share ideas, ask questions, and build communities around what you love.
        </p>
        <div className="mt-3 mx-2 grid grid-cols-2 gap-2">
          <Stat label="Communities" value="12.4k" />
          <Stat label="Members" value="89k" />
        </div>
        <WidgetLink>Learn more</WidgetLink>
      </section>

      <footer className="px-2 pt-2 text-xs text-muted-foreground flex flex-wrap gap-x-3 gap-y-1">
        <a href="#" className="hover:text-foreground">
          About
        </a>
        <a href="#" className="hover:text-foreground">
          Help
        </a>
        <a href="#" className="hover:text-foreground">
          Privacy
        </a>
        <a href="#" className="hover:text-foreground">
          Terms
        </a>
        <span className="w-full pt-1">© 2025 Orbit</span>
      </footer>
    </aside>
  );
}

/* ---------- Reusable bits ---------- */

function WidgetLink({ children }) {
  return (
    <a
      href="#"
      className="block mx-2 mt-1 px-2 py-1.5 rounded-md text-sm
        text-foreground hover:bg-background transition-colors"
    >
      {children}
    </a>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-md bg-background px-2.5 py-2">
      <div className="text-sm font-semibold text-foreground">{value}</div>
      <div className="text-[11px] text-muted-foreground">{label}</div>
    </div>
  );
}
