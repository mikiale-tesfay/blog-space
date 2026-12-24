import { API } from "@/api/Axios";
import { BookOpen, Check, Plus, Trash2, UserPlus, Users, X } from "lucide-react";
import React, { useEffect, useState } from "react";
import ClassRequired from "./ClassRequired";
import { useTeacherClass } from "./useTeacherClass";
import DotLoader from "@/components/Loaders/DotLoader";

const Groups = () => {
  const { classId, subjectId } = useTeacherClass();

  const [groups, setGroups] = useState([]);
  const [students, setStudents] = useState([]);
  const [error, setError] = useState("");

  // Create / edit state
  const [selectionMode, setSelectionMode] = useState(false); // "create-group" | "add-student"
  const [groupName, setGroupName] = useState("");
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [activeGroupId, setActiveGroupId] = useState(null);
  const [editGroupMode, setEditGroupMode] = useState(false);
  const [loading, setLoading] = useState(false);

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!classId || !subjectId) return;

    const load = async () => {
      setLoading(true);
      try {
        const [groupsRes, studentsRes] = await Promise.all([
          API.get(`/api/classes/${classId}/groups/${subjectId}`),
          API.get(`/api/students?classId=${classId}`),
        ]);

        setGroups(groupsRes.data.groups || []);
        setStudents(studentsRes.data.students || []);
      } catch (error) {
        console.log(error);
        setError(error.response?.data?.message || "Failed to load groups");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [classId, subjectId, reloadKey]);

  const refreshAll = () => setReloadKey((k) => k + 1);

  const toggleSelection = (studentId) => {
    setSelectedStudents((prev) => (prev.includes(studentId) ? prev.filter((id) => id !== studentId) : [...prev, studentId]));
  };

  const cancelSelection = () => {
    setSelectionMode(false);
    setSelectedStudents([]);
    setGroupName("");
    setActiveGroupId(null);
  };

  const createGroup = async () => {
    if (!groupName.trim()) return alert("Please enter a group name");
    if (selectedStudents.length === 0) return alert("Please select at least one student");

    try {
      await API.post(`/api/classes/${classId}/groups/${subjectId}`, {
        groupName: groupName.trim(),
        students: selectedStudents,
      });
      cancelSelection();
      refreshAll();
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Error creating group");
    }
  };

  const addStudentsToGroup = async () => {
    try {
      await API.post(`/api/classes/${classId}/groups/${activeGroupId}/add-student`, {
        studentsIds: selectedStudents,
      });
      cancelSelection();
      refreshAll();
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Error adding students to group");
    }
  };

  const removeStudent = async (studentId, groupId) => {
    try {
      await API.delete(`/api/classes/${classId}/groups/${groupId}/remove-student`, {
        data: { groupId, studentId },
      });
      refreshAll();
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Error removing student");
    }
  };

  const deleteGroup = async (groupId) => {
    if (!window.confirm("Are you sure you want to delete this group?")) return;

    try {
      await API.delete(`/api/classes/${classId}/groups/${groupId}/delete`, {
        data: { groupId },
      });
      setEditGroupMode(false);
      refreshAll();
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Error deleting group");
    }
  };

  if (!loading && !classId) {
    return <ClassRequired />;
  }

  // Student selection view (create group / add students)
  if (selectionMode) {
    const isCreate = selectionMode === "create-group";
    const unassignedStudents = isCreate ? students.filter((stu) => !stu.group) : students.filter((stu) => !stu.group || stu.group !== activeGroupId);

    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">{isCreate ? "Create A Group" : "Add Students to Group"}</h2>
            <button onClick={cancelSelection} className="p-2 hover:bg-muted rounded-full transition-colors">
              <X className="w-5 h-5 text-foreground/60" />
            </button>
          </div>

          {isCreate && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-foreground/70 mb-2">Group Name</label>
              <input
                type="text"
                placeholder="Enter group name..."
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="input py-2 px-3"
              />
            </div>
          )}

          <div className="mb-4">
            <h3 className="font-semibold text-foreground/80 flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              Select Students to Add
            </h3>
          </div>

          {unassignedStudents.length === 0 ? (
            <div className="text-center py-8 text-foreground/60">
              <Users className="w-12 h-12 mx-auto text-foreground/20 mb-2" />
              <p>No students available</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {unassignedStudents.map((stu) => (
                <div
                  key={stu._id}
                  onClick={() => toggleSelection(stu._id)}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedStudents.includes(stu._id) ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-foreground">{stu.name}</h3>
                      <p className="text-sm text-foreground/60">{stu.email}</p>
                    </div>
                    {selectedStudents.includes(stu._id) && (
                      <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center">
                        <Check className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3 pt-4 border-t border-border">
            <button
              onClick={isCreate ? createGroup : addStudentsToGroup}
              disabled={selectedStudents.length === 0 || (isCreate && !groupName.trim())}
              className={`btn btn-primary ${selectedStudents.length === 0 || (isCreate && !groupName.trim()) ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              {isCreate ? "Create Group" : "Add to Group"}
            </button>
            <button onClick={cancelSelection} className="btn btn-outline">
              Cancel
            </button>
            {selectedStudents.length > 0 && (
              <span className="ml-auto text-sm text-foreground/60">
                {selectedStudents.length} student{selectedStudents.length > 1 ? "s" : ""} selected
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <DotLoader />
      </div>
    );
  }

  return (
    <div className="p-4 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Groups</h1>
        <div className="flex gap-2">
          {editGroupMode && (
            <button onClick={() => setEditGroupMode(false)} className="btn btn-outline">
              Done Editing
            </button>
          )}
          <button
            onClick={() => {
              setSelectionMode("create-group");
              setGroupName("");
              setSelectedStudents([]);
            }}
            className="btn btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Create Group
          </button>
        </div>
      </div>

      {error && (
        <div className="p-2 mb-4 border border-red-300 bg-red-50 max-w-md">
          <span className="text-sm">{error}</span>
        </div>
      )}

      {groups.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-gray-500">
          <BookOpen size={40} className="mb-3" />
          <p className="text-lg font-semibold italic">No groups created yet</p>
          <p className="text-sm mt-1">Group students for collaborative work.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {groups.map((group) => (
            <div key={group._id} className="card hover:shadow transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-bold text-lg text-foreground flex items-center gap-2">
                  {group.name}
                  <span className="badge badge-info text-xs">{group.students?.length || 0} members</span>
                </h3>
                <div className="flex gap-1">
                  {editGroupMode && (
                    <>
                      <button
                        onClick={() => deleteGroup(group._id)}
                        className="p-1.5 text-error hover:bg-error/10 rounded transition-colors"
                        title="Delete group"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setSelectionMode("add-student");
                          setActiveGroupId(group._id);
                          setSelectedStudents([]);
                        }}
                        className="p-1.5 text-primary hover:bg-primary/10 rounded transition-colors"
                        title="Add student"
                      >
                        <UserPlus className="w-4 h-4" />
                      </button>
                    </>
                  )}
                  {!editGroupMode && (
                    <button
                      onClick={() => setEditGroupMode(true)}
                      className="p-1.5 text-foreground/40 hover:text-foreground rounded transition-colors"
                      title="Edit group"
                    >
                      Edit
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                {group.students?.length === 0 && <p className="text-sm text-foreground/50">No members yet</p>}
                {group.students?.map((stu) => (
                  <div key={stu._id} className="flex items-center justify-between bg-muted p-2 rounded">
                    <span className="text-sm text-foreground/80">{stu.name}</span>
                    {editGroupMode && (
                      <button
                        onClick={() => removeStudent(stu._id, group._id)}
                        className="p-1 text-error hover:bg-error/10 rounded transition-colors"
                        title="Remove student"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Groups;
