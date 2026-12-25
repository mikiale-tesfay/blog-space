import { API } from "@/api/Axios";
import { ChevronRight, Home } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";

// Static segment -> display label
const SEGMENT_LABELS = {
  "student-dashboard": "Dashboard",
  "teacher-dashboard": "Dashboard",
  teacher: "Teacher",
  admin: "Admin",
  campus: "Campus",
  community: "Community",
  courses: "Courses",
  subjects: "Subjects",
  chapters: "Chapters",
  quizzes: "Quizzes",
  assessments: "Assessments",
  groups: "Groups",
  messages: "Messages",
  notifications: "Notifications",
  settings: "Settings",
  profile: "Profile",
  departments: "Departments",
  classes: "Classes",
  teachers: "Teachers",
  school: "School",
  select: "Select Class",
  resources: "Resources",
  users: "Users",
  posts: "Posts",
  saved: "Saved",
  home: "Home",
  learn: "Learn",
  progress: "Progress",
  bookmarks: "Bookmarks",
  chat: "Chat",
  submissions: "Submissions",
  subject: "Subject",
  class: "Class",
};

// Segments that are actually route params or ids — resolve to a real name
const looksLikeId = (seg) => /^[a-f0-9]{24}$/i.test(seg) || /^\d+$/.test(seg);

// Fetch a display name for dynamic segments, keyed by the preceding static segment
const resolvers = {
  subject: async (id) => {
    const res = await API.get(`/api/subjects/${id}`);
    return res.data.subject?.name;
  },
  subjects: async (id) => {
    const res = await API.get(`/api/subjects/${id}`);
    return res.data.subject?.name;
  },
  class: async (id) => {
    const res = await API.get(`/api/classes/${id}`);
    return res.data.classRoom?.name;
  },
  classes: async (id) => {
    const res = await API.get(`/api/classes/${id}`);
    return res.data.classRoom?.name;
  },
  departments: async (id) => {
    const res = await API.get(`/api/departments/${id}`);
    return res.data.department?.name;
  },
  department: async (id) => {
    const res = await API.get(`/api/departments/${id}`);
    return res.data.department?.name;
  },
  quizzes: async (id) => {
    const res = await API.get(`/api/classes/class/quizzes/${id}`);
    return res.data.quiz?.title;
  },
  assessments: async (id) => {
    const res = await API.get(`/api/classes/class/assessments/${id}`);
    return res.data.assessment?.title;
  },
};

const humanize = (seg) => seg.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const Breadcrumbs = () => {
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const [resolved, setResolved] = useState({}); // "path-so-far" -> name
  const [subjectParamName, setSubjectParamName] = useState({ id: null, name: null });

  const segments = pathname.split("/").filter(Boolean);
  const subjectParam = searchParams.get("subject");

  // Resolve dynamic segments to names
  useEffect(() => {
    let cancelled = false;

    const resolveAll = async () => {
      const updates = {};
      let acc = "";

      for (let i = 0; i < segments.length; i++) {
        const seg = segments[i];
        acc += `/${seg}`;
        const prev = segments[i - 1];

        // Only resolve segments that look like ids or follow a known param parent
        const needsName = looksLikeId(seg) || (prev && resolvers[prev] && !SEGMENT_LABELS[seg]);
        if (!needsName || resolved[acc]) continue;

        const resolver = resolvers[prev] || resolvers[seg];
        if (!resolver) continue;

        try {
          const name = await resolver(seg);
          if (name && !cancelled) updates[acc] = name;
        } catch {
          // leave unresolved — falls back to humanized label
        }
      }

      if (!cancelled && Object.keys(updates).length) {
        setResolved((prev) => ({ ...prev, ...updates }));
      }
    };

    resolveAll();
    return () => {
      cancelled = true;
    };
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  // Resolve ?subject=<id> into a display name for the trailing crumb
  useEffect(() => {
    if (!subjectParam || subjectParamName.id === subjectParam) return;
    let cancelled = false;
    resolvers.subject(subjectParam)
      .then((name) => {
        if (!cancelled && name) setSubjectParamName({ id: subjectParam, name });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [subjectParam]); // eslint-disable-line react-hooks/exhaustive-deps

  const crumbs = segments.map((seg, i) => {
    const path = `/${segments.slice(0, i + 1).join("/")}`;
    const prev = segments[i - 1];
    const name = resolved[path] || SEGMENT_LABELS[seg] || (looksLikeId(seg) ? "Details" : humanize(seg));
    return { path, name, isLast: i === segments.length - 1 && !subjectParam, resolverKey: prev };
  });

  // ?subject=<id> on a section page (quizzes/assessments) becomes the final crumb
  if (subjectParam && /\/(quizzes|assessments)$/.test(pathname)) {
    crumbs.push({
      path: pathname,
      name: subjectParamName.id === subjectParam ? subjectParamName.name : "Subject",
      isLast: true,
    });
  }

  if (crumbs.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-500 overflow-x-auto">
      <Link to="/" className="flex items-center gap-1 hover:text-gray-800 transition-colors shrink-0">
        <Home className="w-3.5 h-3.5" />
      </Link>
      {crumbs.map((crumb) => (
        <React.Fragment key={crumb.path}>
          <ChevronRight className="w-3.5 h-3.5 shrink-0 text-gray-300" />
          {crumb.isLast ? (
            <span className="font-medium text-gray-800 whitespace-nowrap">{crumb.name}</span>
          ) : (
            <Link to={crumb.path} className="hover:text-gray-800 hover:underline whitespace-nowrap transition-colors">
              {crumb.name}
            </Link>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};

export default Breadcrumbs;
