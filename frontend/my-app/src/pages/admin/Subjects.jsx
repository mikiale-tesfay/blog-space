import { API } from "@/api/Axios";
import { useAuthStore } from "@/store/useAuthStore";
import React, { useEffect, useState } from "react";

const Subjects = () => {
  const user = useAuthStore((s) => s.user);
  const [subjects, setSubjects] = useState([]);
  const [departments, setDepartments] = useState([]);

  // Create subject form
  const [subjectName, setSubjectName] = useState("");
  const [code, setCode] = useState("");
  const [department, setDepartment] = useState("");

  // Chapters & topics
  const [openSubject, setOpenSubject] = useState(null);
  const [openChapter, setOpenChapter] = useState(null);
  const [chaptersMap, setChaptersMap] = useState({});
  const [topicsMap, setTopicsMap] = useState({});
  const [newChapterName, setNewChapterName] = useState("");
  const [newTopicName, setNewTopicName] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchSubjects = async () => {
    try {
      const res = await API.get("/api/subjects/admin");
      setSubjects(res.data.subjects || []);
    } catch (error) {
      console.log(error);
      setError("Failed to load subjects");
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const [subjectsRes, departmentsRes] = await Promise.all([
          API.get("/api/subjects/admin"),
          API.get(`/api/departments?schoolId=${user?.schoolId}`),
        ]);
        setSubjects(subjectsRes.data.subjects || []);
        setDepartments(departmentsRes.data.departments || []);
      } catch (error) {
        console.log(error);
        setError("Failed to load data");
      }
    };
    init();
  }, []);

  const fetchChapters = async (subjectId) => {
    try {
      const res = await API.get(`/api/subjects/${subjectId}/chapters`);
      setChaptersMap((prev) => ({ ...prev, [subjectId]: res.data.chapters || [] }));
    } catch (error) {
      console.log(error);
      setError("Failed to load chapters");
    }
  };

  const fetchTopics = async (chapterId) => {
    try {
      const res = await API.get(`/api/topics/${chapterId}`);
      setTopicsMap((prev) => ({ ...prev, [chapterId]: res.data.topics || [] }));
    } catch (error) {
      console.log(error);
      setError("Failed to load topics");
    }
  };

  const toggleSubject = (subjectId) => {
    setError("");
    setSuccess("");
    if (openSubject === subjectId) {
      setOpenSubject(null);
      setOpenChapter(null);
    } else {
      setOpenSubject(subjectId);
      setOpenChapter(null);
      if (!chaptersMap[subjectId]) {
        fetchChapters(subjectId);
      }
    }
  };

  const toggleChapter = (chapterId) => {
    setError("");
    setSuccess("");
    if (openChapter === chapterId) {
      setOpenChapter(null);
    } else {
      setOpenChapter(chapterId);
      if (!topicsMap[chapterId]) {
        fetchTopics(chapterId);
      }
    }
  };

  const handleCreateSubject = async (e) => {
    e.preventDefault();

    if (!subjectName.trim()) {
      setError("Subject name is required");
      return;
    }

    setIsLoading(true);
    setError("");
    setSuccess("");

    try {
      await API.post("/api/subjects", {
        name: subjectName.trim(),
        code: code.trim(),
        department: department || undefined,
      });
      setSubjectName("");
      setCode("");
      setDepartment("");
      setSuccess("Subject created successfully");
      fetchSubjects();
    } catch (error) {
      console.log(error);
      setError(error.response?.data?.message || "Failed to create subject");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateChapter = async (e) => {
    e.preventDefault();
    if (!newChapterName.trim() || !openSubject) {
      setError("Chapter name is required");
      return;
    }

    setIsLoading(true);
    setError("");
    setSuccess("");

    try {
      await API.post("/api/chapters", {
        subjectId: openSubject,
        name: newChapterName.trim(),
      });
      setNewChapterName("");
      setSuccess("Chapter created successfully");
      fetchChapters(openSubject);
      fetchSubjects();
    } catch (error) {
      console.log(error);
      setError(error.response?.data?.message || "Failed to create chapter");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTopic = async (e) => {
    e.preventDefault();
    if (!newTopicName.trim() || !openChapter) {
      setError("Topic name is required");
      return;
    }

    setIsLoading(true);
    setError("");
    setSuccess("");

    try {
      await API.post(`/api/chapters/${openChapter}/topics`, {
        chapterId: openChapter,
        name: newTopicName.trim(),
      });
      setNewTopicName("");
      setSuccess("Topic created successfully");
      fetchTopics(openChapter);
    } catch (error) {
      console.log(error);
      setError(error.response?.data?.message || "Failed to create topic");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-2 mx-auto sm:p-4 lg:p-6 max-w-7xl">
      {/* Header */}
      <div className="mb-6">
        <h1 className="mb-2 text-3xl font-bold text-foreground">ADMINISTRATOR</h1>
        <p className="ml-2">Manage Subjects, Chapters & Topics</p>
      </div>

      {error && (
        <div className="p-2 mb-4 border border-red-300 bg-red-50 max-w-md">
          <span className="text-sm">{error}</span>
        </div>
      )}
      {success && (
        <div className="p-2 mb-4 border border-green-300 bg-green-50 max-w-md">
          <span className="text-sm">{success}</span>
        </div>
      )}

      {/* Create Subject Form */}
      <form onSubmit={handleCreateSubject} className="max-w-2xl p-4 mb-8 border rounded">
        <h2 className="mb-4 text-lg font-bold">Create Subject</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="subjectName" className="block mb-2 text-sm font-medium">
              Subject Name
            </label>
            <input
              id="subjectName"
              type="text"
              value={subjectName}
              onChange={(e) => setSubjectName(e.target.value)}
              placeholder="e.g. Mathematics"
              className="w-full px-3 py-2 border rounded"
              disabled={isLoading}
            />
          </div>
          <div>
            <label htmlFor="code" className="block mb-2 text-sm font-medium">
              Code
            </label>
            <input
              id="code"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. MTH101"
              className="w-full px-3 py-2 border rounded"
              disabled={isLoading}
            />
          </div>
          <div>
            <label htmlFor="department" className="block mb-2 text-sm font-medium">
              Department
            </label>
            <select
              id="department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3 py-2 border rounded"
              disabled={isLoading}
            >
              <option value="">Select</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button type="submit" className="px-4 py-2 mt-4 border rounded hover:bg-gray-100" disabled={isLoading}>
          {isLoading ? "Creating..." : "Create Subject"}
        </button>
      </form>

      {/* Subjects List */}
      <h2 className="mb-3 text-xl font-bold">Subjects ({subjects.length})</h2>
      {subjects.length === 0 ? (
        <p className="text-gray-500">No subjects yet.</p>
      ) : (
        <div className="space-y-2">
          {subjects.map((s) => (
            <div key={s._id} className="border rounded">
              {/* Subject row */}
              <button
                type="button"
                onClick={() => toggleSubject(s._id)}
                className="flex items-center justify-between w-full p-3 text-left hover:bg-gray-50"
              >
                <div>
                  <span className="font-medium">{s.name}</span>
                  {s.code && <span className="ml-2 text-sm text-gray-500">{s.code}</span>}
                  {s.department?.name && <span className="ml-2 text-sm text-gray-500">({s.department.name})</span>}
                </div>
                <span className="text-sm text-gray-500">
                  {s.chapters?.length || 0} chapters • {openSubject === s._id ? "Hide" : "Show"}
                </span>
              </button>

              {/* Chapters */}
              {openSubject === s._id && (
                <div className="p-3 border-t">
                  <form onSubmit={handleCreateChapter} className="flex gap-2 mb-3">
                    <input
                      type="text"
                      value={newChapterName}
                      onChange={(e) => setNewChapterName(e.target.value)}
                      placeholder="Enter chapter name"
                      className="flex-1 px-3 py-2 border rounded"
                      disabled={isLoading}
                    />
                    <button type="submit" className="px-4 py-2 border rounded hover:bg-gray-100" disabled={isLoading}>
                      {isLoading ? "..." : "Add Chapter"}
                    </button>
                  </form>

                  {!chaptersMap[s._id] ? (
                    <p className="text-sm text-gray-500">Loading chapters...</p>
                  ) : chaptersMap[s._id].length === 0 ? (
                    <p className="text-sm text-gray-500">No chapters yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {chaptersMap[s._id].map((c) => (
                        <div key={c._id} className="border rounded">
                          <button
                            type="button"
                            onClick={() => toggleChapter(c._id)}
                            className="flex items-center justify-between w-full p-2 text-left hover:bg-gray-50"
                          >
                            <span className="text-sm font-medium">{c.name}</span>
                            <span className="text-xs text-gray-500">{openChapter === c._id ? "Hide topics" : "Show topics"}</span>
                          </button>

                          {/* Topics */}
                          {openChapter === c._id && (
                            <div className="p-3 border-t">
                              <form onSubmit={handleCreateTopic} className="flex gap-2 mb-3">
                                <input
                                  type="text"
                                  value={newTopicName}
                                  onChange={(e) => setNewTopicName(e.target.value)}
                                  placeholder="Enter topic name"
                                  className="flex-1 px-3 py-2 border rounded"
                                  disabled={isLoading}
                                />
                                <button type="submit" className="px-4 py-2 border rounded hover:bg-gray-100" disabled={isLoading}>
                                  {isLoading ? "..." : "Add Topic"}
                                </button>
                              </form>

                              {!topicsMap[c._id] ? (
                                <p className="text-sm text-gray-500">Loading topics...</p>
                              ) : topicsMap[c._id].length === 0 ? (
                                <p className="text-sm text-gray-500">No topics yet.</p>
                              ) : (
                                <ul className="space-y-1">
                                  {topicsMap[c._id].map((t) => (
                                    <li key={t._id} className="px-3 py-2 text-sm border rounded">
                                      {t.name}
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Subjects;
