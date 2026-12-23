import { API } from "@/api/Axios";
import React, { useState } from "react";

const AssessmentForm = ({ classId, subjectId, onDone }) => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      await API.post(`/api/classes/${classId}/assessments`, {
        classId,
        subjectId,
        title: title.trim(),
        content: content.trim(),
        dueDate: dueDate || undefined,
        instructions: [],
        tags: [],
      });
      onDone?.();
    } catch (error) {
      console.log(error);
      setError(error.response?.data?.message || "Failed to create assessment");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl p-4 border rounded">
      <h2 className="mb-4 text-lg font-bold">Create Assessment</h2>

      {error && (
        <div className="p-2 mb-4 border border-red-300 bg-red-50">
          <span className="text-sm">{error}</span>
        </div>
      )}

      <div className="mb-4">
        <label htmlFor="assTitle" className="block mb-2 text-sm font-medium">
          Title
        </label>
        <input
          id="assTitle"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Essay 1: Cell Biology"
          className="w-full px-3 py-2 border rounded"
          disabled={isSubmitting}
        />
      </div>

      <div className="mb-4">
        <label htmlFor="assContent" className="block mb-2 text-sm font-medium">
          Instructions / Content
        </label>
        <textarea
          id="assContent"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Describe the assignment, requirements, marking scheme..."
          rows={6}
          className="w-full px-3 py-2 border rounded"
          disabled={isSubmitting}
        />
      </div>

      <div className="mb-4">
        <label htmlFor="assDueDate" className="block mb-2 text-sm font-medium">
          Due Date
        </label>
        <input
          id="assDueDate"
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="w-full px-3 py-2 border rounded"
          disabled={isSubmitting}
        />
      </div>

      <div className="flex gap-2">
        <button type="submit" className="px-4 py-2 border rounded hover:bg-gray-100" disabled={isSubmitting}>
          {isSubmitting ? "Creating..." : "Create Assessment"}
        </button>
        {onDone && (
          <button type="button" onClick={onDone} className="px-4 py-2 border rounded hover:bg-gray-100" disabled={isSubmitting}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default AssessmentForm;
