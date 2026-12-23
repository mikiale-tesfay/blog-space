import React, { useEffect } from "react";
import { BookOpen, MessageSquare, Users, ArrowUpRight, FileText, Layers, Send, Compass, Zap, Globe, GraduationCap, CheckCircle2 } from "lucide-react";
import HomeNavbar from "@/components/HomeNavbar";
import { useAuthStore } from "@/store/useAuthStore";
import { useNavigate } from "react-router-dom";

export default function LandingPage() {
  const user = useAuthStore((s) => s.user);

  const navigate = useNavigate();

  useEffect(() => {
    const mount = () => {
      user?.role === "student"
        ? navigate("/student-dashboard/home")
        : user?.role === "teacher"
          ? navigate("/teacher-dashboard")
          : user?.role === "admin"
            ? navigate("/admin")
            : navigate("/");
    };

    mount();
  }, [user?.role, navigate]);
  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-orange-500/10 selection:text-gray-800">
      <HomeNavbar />
      {/* ================= HERO SECTION ================= */}
      <section className="relative pt-20 pb-28 px-6 lg:px-16 max-w-7xl mx-auto">
        <div className="absolute bottom-10 right-20 w-96 h-96 bg-linear-to-tr from-pink-500/15 to-orange-400/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 right-10 text-indigo-600 pointer-events-none hidden lg:block">
          <Compass className="w-20 h-20 stroke-[1.5]" />
        </div>

        <div className="relative z-10 grid lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Copy & CTA */}
          <div className="lg:col-span-7 space-y-8">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight leading-[1.08] text-slate-900">
              Your Campus{" "}
              <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-600 via-red-500 to-pink-500">Library & Student Union</span> in
              One Hub.
            </h1>

            <p className="text-xl text-slate-600 max-w-2xl leading-relaxed">
              Give every school its own dedicated space to organize learning materials, share resources, and build a thriving academic community
              through posts, discussions, and peer connections.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => navigate("/auth/register")}
                className="px-8 py-2 rounded-full bg-linear-to-r from-orange-600 to-red-500 text-white font-bold text-lg shadow-lg shadow-orange-500/25 transition-all flex items-center gap-2"
              >
                <span>Launch Your Campus Hub</span>
                <ArrowUpRight className="w-6 h-6" />
              </button>
              <button className="px-8 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-lg transition-all flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-orange-600" />
                <span>Explore Materials</span>
              </button>
            </div>

            {/* Quick Stats / Trust */}
            <div className="pt-6 grid grid-cols-3 gap-6 border-t border-slate-100 max-w-lg">
              <div>
                <p className="text-3xl font-bold text-slate-900">100%</p>
                <p className="text-sm text-slate-500 font-medium">Private Campus Spaces</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-slate-900">2-in-1</p>
                <p className="text-sm text-slate-500 font-medium">Study & Community</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-slate-900">24/7</p>
                <p className="text-sm text-slate-500 font-medium">Peer Collaboration</p>
              </div>
            </div>
          </div>

          {/* Right Column: Visual Card Representation */}
          <div className="lg:col-span-5"></div>
        </div>
      </section>

      {/* ================= CORE PILLARS (LARGE ICONS) ================= */}
      <section className="py-24 px-6 lg:px-16 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 text-orange-600 font-bold text-sm uppercase tracking-wider mb-3">
            <Layers className="w-5 h-5" />
            <span>Two Worlds, One Platform</span>
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900">Where Quiet Study Meets Active Community</h2>
          <p className="text-lg text-slate-600 mt-4">
            Unlike generic course marketplaces, our platform gives each school a cohesive space where resources spark discussions.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-10">
          {/* Card 1: Learning Materials */}
          <div className="relative group rounded-3xl p-8 sm:p-10 bg-gradient-to-br from-orange-50 via-white to-amber-50 border border-orange-100 hover:shadow-xl transition-all">
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-orange-500 to-red-500 text-white flex items-center justify-center shadow-lg shadow-orange-500/25 mb-8 group-hover:scale-105 transition-transform">
              <BookOpen className="w-14 h-14" />
            </div>
            <h3 className="text-3xl font-bold text-slate-900 mb-3">The Digital Library</h3>
            <p className="text-slate-600 text-lg mb-6">
              Organize study resources cleanly by faculty, course, or year. No noise, just what students need to pass and excel.
            </p>
            <ul className="space-y-3 text-slate-700 font-medium">
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-orange-600 shrink-0" />
                <span>Folder trees for courses & modules</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-orange-600 shrink-0" />
                <span>In-context "Discuss this material" button</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-orange-600 shrink-0" />
                <span>Versioned PDFs, links & past papers</span>
              </li>
            </ul>
          </div>

          {/* Card 2: Community & Communication */}
          <div className="relative group rounded-3xl p-8 sm:p-10 bg-gradient-to-br from-indigo-50 via-white to-pink-50 border border-indigo-100 hover:shadow-xl transition-all">
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-indigo-600 to-pink-500 text-white flex items-center justify-center shadow-lg shadow-indigo-500/25 mb-8 group-hover:scale-105 transition-transform">
              <Users className="w-14 h-14" />
            </div>
            <h3 className="text-3xl font-bold text-slate-900 mb-3">The Student Commons</h3>
            <p className="text-slate-600 text-lg mb-6">
              A social layer built for academics. Follow peers, share updates, like helpful answers, and build study circles.
            </p>
            <ul className="space-y-3 text-slate-700 font-medium">
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-indigo-600 shrink-0" />
                <span>Posts, threaded comments & likes</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-indigo-600 shrink-0" />
                <span>Follow classmates & lecturers</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-indigo-600 shrink-0" />
                <span>Course-tagged channels (#Physics101)</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* ================= MULTI-CAMPUS ARCHITECTURE ================= */}
      <section className="py-24 px-6 lg:px-16 bg-slate-950 text-white relative overflow-hidden">
        {/* Gradient glow */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-orange-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-orange-400 font-semibold text-sm mb-6">
                <Globe className="w-4 h-4" />
                <span>Multi-Tenant by Design</span>
              </div>
              <h2 className="text-4xl sm:text-5xl font-bold leading-tight">
                One Platform.{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-pink-400">Every Campus Its Own Space.</span>
              </h2>
              <p className="text-slate-300 text-lg mt-6 leading-relaxed">
                Whether you manage a single university or a network of colleges, each institution gets an isolated, branded environment. Students only
                see their campus; administrators control their own ecosystem.
              </p>

              <div className="mt-8 grid sm:grid-cols-2 gap-6">
                <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
                  <GraduationCap className="w-12 h-12 text-orange-400 mb-3" />
                  <h4 className="font-bold text-lg">Dedicated Sub-Hubs</h4>
                  <p className="text-sm text-slate-400 mt-1">Custom URL, branding, and member roster per school.</p>
                </div>
                <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
                  <Zap className="w-12 h-12 text-pink-400 mb-3" />
                  <h4 className="font-bold text-lg">Instant Engagement</h4>
                  <p className="text-sm text-slate-400 mt-1">Students switch from reading a PDF to asking a question in one click.</p>
                </div>
              </div>
            </div>

            {/* Visual Diagram of Multi-Campus */}
            <div className="space-y-4">
              {[
                {
                  name: "State Engineering College",
                  members: "4,200 Students",
                  active: "128 posts today",
                  color: "from-orange-500 to-red-500",
                },
                {
                  name: "St. Jude Medical University",
                  members: "2,850 Students",
                  active: "94 materials uploaded",
                  color: "from-indigo-500 to-purple-500",
                },
                {
                  name: "Westfield High School",
                  members: "1,100 Students",
                  active: "56 active discussions",
                  color: "from-emerald-500 to-teal-500",
                },
              ].map((campus, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${campus.color} flex items-center justify-center font-black text-xl shadow-lg`}
                    >
                      {campus.name[0]}
                    </div>
                    <div>
                      <h4 className="font-bold text-lg text-white">{campus.name}</h4>
                      <p className="text-sm text-slate-400">{campus.members}</p>
                    </div>
                  </div>
                  <span className="px-4 py-1.5 rounded-full bg-white/5 text-xs font-semibold text-slate-300 border border-white/10">
                    {campus.active}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================= HOW IT WORKS / CREATIVE BENTO ================= */}
      <section className="py-24 px-6 lg:px-16 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-4xl font-bold text-slate-900">Designed for Real Campus Flow</h2>
          <p className="text-slate-600 text-lg mt-3">
            No clunky LMS navigation. Everything feels as intuitive as modern social apps, but built for learning.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200/80 hover:bg-white hover:shadow-lg transition-all">
            <FileText className="w-16 h-16 text-orange-600 mb-6 stroke-[1.5]" />
            <h3 className="text-2xl font-bold mb-2">1. Share Materials</h3>
            <p className="text-slate-600">Lecturers and students upload notes, slides, and reading lists into structured folders.</p>
          </div>

          <div className="p-8 rounded-3xl bg-linear-to-b from-orange-50 to-white border border-orange-200/80 hover:shadow-lg transition-all">
            <MessageSquare className="w-16 h-16 text-rose-600 mb-6 stroke-[1.5]" />
            <h3 className="text-2xl font-bold mb-2">2. Spark Discussion</h3>
            <p className="text-slate-600">Comment directly on materials or post general questions to the campus-wide community feed.</p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200/80 hover:bg-white hover:shadow-lg transition-all">
            <Users className="w-16 h-16 text-indigo-600 mb-6 stroke-[1.5]" />
            <h3 className="text-2xl font-bold mb-2">3. Build Your Circle</h3>
            <p className="text-slate-600">Follow peers and study groups so you never miss updates, shared notes, or upcoming study sessions.</p>
          </div>
        </div>
      </section>

      {/* ================= CALL TO ACTION + FOOTER (INSPIRED BY SCREENSHOT) ================= */}
      <section className="relative bg-linear-to-br from-orange-50 via-white to-pink-50 border-t border-slate-200/80 pt-20 pb-16 px-6 lg:px-16 overflow-hidden">
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-linear-to-tl from-pink-400/30 to-transparent rounded-tl-full pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Newsletter / Campus Request Bar */}
          <div className="grid lg:grid-cols-12 gap-12 pb-16 border-b border-slate-200">
            <div className="lg:col-span-6 space-y-6">
              <h2 className="text-4xl font-bold text-slate-900">Bring Your Campus Together</h2>
              <p className="text-slate-600 text-lg max-w-md">
                Request a demo hub for your university or school, or subscribe for updates on new community features.
              </p>

              {/* Pill Input like screenshot */}
              <div className="relative max-w-md">
                <input
                  type="email"
                  placeholder="Enter your school or university email..."
                  className="w-full pl-6 pr-16 py-4 rounded-full bg-white border border-slate-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500 text-slate-800 placeholder:text-slate-400"
                />
                <button
                  aria-label="Submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-gradient-to-r from-orange-600 to-red-500 text-white flex items-center justify-center hover:scale-105 transition-transform shadow-md"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Brand & Support Info (Right side like screenshot, adapted content) */}
            <div className="lg:col-span-6 lg:pl-12 space-y-8">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-600 to-red-500 flex items-center justify-center text-white font-black text-2xl shadow-md">
                  C
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 tracking-tight">CampusHub</h3>
                  <p className="text-xs font-bold tracking-widest text-slate-400 uppercase">Learning & Community System</p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-slate-500 font-medium">Institutional Support</p>
                  <p className="text-xl font-bold text-slate-900 mt-1">(303) 1800 033 5555</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500 font-medium">Campus Onboarding</p>
                  <p className="text-xl font-bold text-slate-900 mt-1">hello@campushub.edu</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <div className="px-5 py-3 rounded-xl bg-slate-900 text-white flex items-center gap-3 shadow-sm">
                  <BookOpen className="w-6 h-6 text-orange-400" />
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">Student Portal</p>
                    <p className="text-sm font-bold">Open Web App</p>
                  </div>
                </div>
                <div className="px-5 py-3 rounded-xl bg-slate-900 text-white flex items-center gap-3 shadow-sm">
                  <MessageSquare className="w-6 h-6 text-pink-400" />
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">Community Feed</p>
                    <p className="text-sm font-bold">Live Activity</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Navigation Links (Adapted from screenshot structure) */}
          <div className="pt-12 grid md:grid-cols-4 gap-10">
            <div>
              <h4 className="font-bold text-lg text-slate-900 mb-4">Study Resources</h4>
              <ul className="space-y-3 text-slate-600 font-medium">
                <li>
                  <a href="#materials" className="flex items-center gap-2 hover:text-orange-600 transition-colors">
                    <ArrowUpRight className="w-4 h-4 text-orange-500" />
                    Course Library
                  </a>
                </li>
                <li>
                  <a href="#departments" className="flex items-center gap-2 hover:text-orange-600 transition-colors">
                    <ArrowUpRight className="w-4 h-4 text-orange-500" />
                    Departments
                  </a>
                </li>
                <li>
                  <a href="#past-papers" className="flex items-center gap-2 hover:text-orange-600 transition-colors">
                    <ArrowUpRight className="w-4 h-4 text-orange-500" />
                    Past Papers
                  </a>
                </li>
                <li>
                  <a href="#study-guides" className="flex items-center gap-2 hover:text-orange-600 transition-colors">
                    <ArrowUpRight className="w-4 h-4 text-orange-500" />
                    Study Guides
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-lg text-slate-900 mb-4">Campus Life</h4>
              <ul className="space-y-3 text-slate-600 font-medium">
                <li>
                  <a href="#feed" className="flex items-center gap-2 hover:text-orange-600 transition-colors">
                    <ArrowUpRight className="w-4 h-4 text-orange-500" />
                    Community Feed
                  </a>
                </li>
                <li>
                  <a href="#groups" className="flex items-center gap-2 hover:text-orange-600 transition-colors">
                    <ArrowUpRight className="w-4 h-4 text-orange-500" />
                    Study Circles
                  </a>
                </li>
                <li>
                  <a href="#members" className="flex items-center gap-2 hover:text-orange-600 transition-colors">
                    <ArrowUpRight className="w-4 h-4 text-orange-500" />
                    Student Directory
                  </a>
                </li>
                <li>
                  <a href="#events" className="flex items-center gap-2 hover:text-orange-600 transition-colors">
                    <ArrowUpRight className="w-4 h-4 text-orange-500" />
                    Academic Events
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-lg text-slate-900 mb-4">For Universities</h4>
              <ul className="space-y-3 text-slate-600 font-medium">
                <li>
                  <a href="#multitenant" className="flex items-center gap-2 hover:text-orange-600 transition-colors">
                    <ArrowUpRight className="w-4 h-4 text-orange-500" />
                    Multi-Campus Setup
                  </a>
                </li>
                <li>
                  <a href="#admin" className="flex items-center gap-2 hover:text-orange-600 transition-colors">
                    <ArrowUpRight className="w-4 h-4 text-orange-500" />
                    Admin Controls
                  </a>
                </li>
                <li>
                  <a href="#privacy" className="flex items-center gap-2 hover:text-orange-600 transition-colors">
                    <ArrowUpRight className="w-4 h-4 text-orange-500" />
                    Data Privacy
                  </a>
                </li>
                <li>
                  <a href="#contact" className="flex items-center gap-2 hover:text-orange-600 transition-colors">
                    <ArrowUpRight className="w-4 h-4 text-orange-500" />
                    Book a Demo
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-lg text-slate-900 mb-4">Platform</h4>
              <ul className="space-y-3 text-slate-600 font-medium">
                <li>
                  <a href="#about" className="flex items-center gap-2 hover:text-orange-600 transition-colors">
                    <ArrowUpRight className="w-4 h-4 text-orange-500" />
                    About CampusHub
                  </a>
                </li>
                <li>
                  <a href="#security" className="flex items-center gap-2 hover:text-orange-600 transition-colors">
                    <ArrowUpRight className="w-4 h-4 text-orange-500" />
                    Security
                  </a>
                </li>
                <li>
                  <a href="#status" className="flex items-center gap-2 hover:text-orange-600 transition-colors">
                    <ArrowUpRight className="w-4 h-4 text-orange-500" />
                    System Status
                  </a>
                </li>
                <li>
                  <a href="#help" className="flex items-center gap-2 hover:text-orange-600 transition-colors">
                    <ArrowUpRight className="w-4 h-4 text-orange-500" />
                    Help Center
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Copyright Bar */}
          <div className="mt-16 pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
            <p>
              Copyright © {new Date().getFullYear()} <span className="text-orange-600 font-bold">CampusHub</span>. All Rights Reserved.
            </p>
            <div className="flex flex-wrap gap-6 font-medium">
              <a href="#help" className="hover:text-slate-900">
                Help
              </a>
              <a href="#terms" className="hover:text-slate-900">
                Terms & Conditions
              </a>
              <a href="#privacy" className="hover:text-slate-900">
                Privacy Policy
              </a>
              <a href="#academic-policy" className="hover:text-slate-900">
                Campus Guidelines
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
