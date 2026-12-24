import { API } from "@/api/Axios";
import AssessmentForm from "@/components/pages/AssessmentForm";
import { ClipboardList, Plus, Trash2 } from "lucide-react";
import React, { useEffect, useState } from "react";
import ClassRequired from "./ClassRequired";
import { useTeacherClass } from "./useTeacherClass";
import DotLoader from "@/components/Loaders/DotLoader";

const Assessments = () => {
  const { classId, subjectId } = useTeacherClass();
  const [assessments, setAssessments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!classId || !subjectId) return;

    const load = async () => {
      setLoading(true);
      try {
        const res = await API.get(`/api/classes/${classId}/assessments/${subjectId}`);
        setAssessments(res.data.assessments || []);
      } catch (error) {
        console.log(error);
        setError(error.response?.data?.message || "Failed to load assessments");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [classId, subjectId, reloadKey]);

  const refresh = () => setReloadKey((k) => k + 1);

  const handleDelete = async (assId) => {
    if (!window.confirm("Delete this assessment?")) return;
    try {
      await API.delete(`/api/classes/${classId}/assessments/${assId}`);
      refresh();
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Failed to delete assessment");
    }
  };

  if (!loading && !classId) {
    return <ClassRequired />;
  }

  if (showForm) {
    return (
      <AssessmentForm
        classId={classId}
        subjectId={subjectId}
        onDone={() => {
          setShowForm(false);
          refresh();
        }}
      />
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
    <div className="p-4 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Assessments</h1>
        <button onClick={() => setShowForm(true)} className="btn btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Create Assessment
        </button>
      </div>

      {error && (
        <div className="p-2 mb-4 border border-red-300 bg-red-50 max-w-md">
          <span className="text-sm">{error}</span>
        </div>
      )}

      {assessments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-gray-500">
          <ClipboardList size={40} className="mb-3" />
          <p className="text-lg font-semibold italic">No assessments yet</p>
          <p className="text-sm mt-1">Create assignments and track submissions here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {assessments.map((ass) => (
            <div key={ass._id} className="flex items-start justify-between p-4 border rounded bg-muted/50">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold">{ass.title}</h3>
                  {ass.status && <span className="badge text-xs badge-info">{ass.status}</span>}
                </div>
                {ass.content && <p className="text-sm text-foreground/70 mt-1 line-clamp-2">{ass.content}</p>}
                <p className="text-xs text-gray-400 mt-2">
                  {ass.submissions?.length || 0} submissions
                  {ass.dueDate ? ` • Due ${new Date(ass.dueDate).toLocaleDateString()}` : ""}
                </p>
              </div>
              <button
                onClick={() => handleDelete(ass._id)}
                className="p-2 text-error hover:bg-error/10 rounded transition-colors"
                title="Delete assessment"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Assessments;
