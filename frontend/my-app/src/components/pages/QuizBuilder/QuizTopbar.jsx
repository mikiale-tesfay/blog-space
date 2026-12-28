import { Menu, X } from "lucide-react";
import React from "react";

const QuizTopbar = ({ setSidebarOpen, sidebarOpen, STEPS, canProceed, step, setStep, isSubmitting, questions, handleSubmit }) => {
  return (
    <nav className="flex max-md:flex-col md:h-15 px-3 items-start md:items-center md:justify-between gap-2 sticky top-0 w-full bg-slate-50 shadow-sm py-2 z-30">
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="md:hidden p-1.5 -ml-1 rounded border border-border text-gray-600"
          onClick={() => setSidebarOpen((v) => !v)}
          aria-label={sidebarOpen ? "Hide questions" : "Show questions"}
        >
          {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
        <div className="flex items-center gap-1 flex-wrap">
          {STEPS.map((s, i) => {
            const locked = i > step;
            const active = i === step;
            return (
              <div key={s.key} className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => !locked && setStep(i)}
                  disabled={locked}
                  className={`flex items-center gap-2 px-3 py-1 rounded-full border text-sm text-left transition-colors ${
                    active
                      ? "bg-cyan-600 text-white border-cyan-600 font-medium"
                      : locked
                        ? "text-gray-300 cursor-not-allowed"
                        : "text-gray-600 hover:bg-gray-100 border-border"
                  }`}
                >
                  {s.label}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 bg-white">
          <button
            className="px-3 py-1 border border-border rounded"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0 || isSubmitting}
          >
            ← Back
          </button>
        </div>

        {step < STEPS.length - 1 ? (
          <button
            className="px-3 py-1 border border-border rounded bg-white"
            onClick={() => canProceed() && setStep((s) => s + 1)}
            disabled={!canProceed()}
          >
            Next →
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button className="px-3 py-1.5 rounded border border-border bg-white" onClick={() => handleSubmit("Draft")} disabled={isSubmitting}>
              Save as Draft
            </button>
            <button className="btn py-1 btn-primary" onClick={() => handleSubmit("Published")} disabled={isSubmitting || questions.length === 0}>
              {isSubmitting ? "Submitting..." : "Publish"}
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default QuizTopbar;
