import { API } from "@/api/Axios";
import { AlertCircle, ArrowLeft, BookOpen, Calendar } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import SubjectPicker from "./SubjectPicker";

const SSubjectAssessments = () => {
  const { subjectId: paramSubjectId } = useParams();
  const [searchParams] = useSearchParams();
  const subjectId = searchParams.get("subject") || paramSubjectId;
  const [assessments, setAssessments] = useState([]);
  const [student, setStudent] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const classId = student?.classId?._id;

  // FETCH STUDENT
  useEffect(() => {
    let cancelled = false;
    const getStudent = async () => {
      try {
        const res = await API.get(`/api/students/me`);
        if (!cancelled) setStudent(res.data.student || {});
      } catch (err) {
        console.error("Error fetching student profile:", err);
        if (!cancelled) setError("Failed to load profile data.");
      }
    };
    getStudent();
    return () => {
      cancelled = true;
    };
  }, []);

  // FETCH ASSESSMENTS FOR CLASS + SUBJECT
  useEffect(() => {
    if (!classId || !subjectId) return;
    let cancelled = false;

    const getAssessments = async () => {
      try {
        setIsLoading(true);
        const res = await API.get(`/api/classes/${classId}/assessments/${subjectId}`);
        if (!cancelled) setAssessments(res.data.assessments || []);
      } catch (err) {
        console.error("Error fetching assessments:", err);
        if (!cancelled) setError("Failed to load assessments.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    getAssessments();
    return () => {
      cancelled = true;
    };
  }, [classId, subjectId]);

  // No subject selected — show the subject picker
  if (!subjectId) {
    return <SubjectPicker section="assessments" title="Assessments" />;
  }

  if (error) {
    return (
      <div className="flex items-start max-w-lg gap-3 mx-auto my-8 border-l-4 card border-error">
        <AlertCircle className="w-5 h-5 text-error shrink-0 mt-0.5" />
        <p className="m-0 font-medium text-error">{error}</p>
      </div>
    );
  }

  return (
    <div className="py-3 mx-auto md:p-6 max-w-5xl">
      {/* Navigation & Header */}
      <div className="flex items-center gap-3 mb-6 ml-2">
        <h2 className="text-lg font-bold tracking-tight">Assessments</h2>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-12 text-center opacity-80 min-h-[50vh]">
          <div className="w-8 h-8 mb-4 border-b-2 rounded-full animate-spin border-primary"></div>
          <p className="text-sm font-medium tracking-wide">Loading assessments...</p>
        </div>
      ) : assessments.length === 0 ? (
        <div className="border-dashed opacity-75">
          <p className="m-0 text-base font-medium">All caught up! No assessments for this subject.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {assessments.map((ass) => (
            <Link
              key={ass._id}
              to={`/student-dashboard/assessments/${ass._id}`}
              className="flex flex-col justify-between gap-5 transition-shadow card min-h-40 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <h3 className="m-0 text-base font-bold leading-snug">{ass.title}</h3>
                  {ass.status && <span className="badge badge-info shrink-0 whitespace-nowrap">{ass.status}</span>}
                </div>
                {ass.content && <p className="mt-2 mb-0 text-sm leading-relaxed opacity-70 line-clamp-2">{ass.content}</p>}
              </div>
              <div className="flex items-center justify-between pt-4 mt-auto text-xs border-t border-border opacity-80">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 opacity-70" />
                  <span>{ass.dueDate ? `Due ${new Date(ass.dueDate).toLocaleDateString()}` : "No due date"}</span>
                </div>
                <span className="text-xs font-semibold text-primary">{ass.submissions?.length || 0} submissions</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default SSubjectAssessments;
