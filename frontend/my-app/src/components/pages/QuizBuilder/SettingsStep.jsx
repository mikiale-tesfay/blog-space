import React from "react";

const SettingsStep = ({ settings, onChange }) => (
  <div className="flex flex-col gap-7 max-w-3xl mx-auto">
    <h3 className="text-xl font-semibold text-gray-900">Quiz Settings</h3>

    {/* ---------- Basic info ---------- */}
    <section className="flex flex-col gap-5">
      <Field label="Title" required>
        <input
          type="text"
          placeholder="e.g. Week 2 Pop Quiz"
          value={settings.title}
          onChange={(e) => onChange({ title: e.target.value })}
          className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-base text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        />
      </Field>

      <Field label="Description">
        <textarea
          rows={3}
          placeholder="What this quiz covers..."
          value={settings.description}
          onChange={(e) => onChange({ description: e.target.value })}
          className="w-full resize-y rounded-lg border border-gray-300 px-3.5 py-2.5 text-base text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        />
      </Field>
    </section>

    <Divider />

    {/* ---------- Topic & duration ---------- */}
    <section className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <Field label="Topic">
        <input
          type="text"
          placeholder="e.g. Photosynthesis"
          value={settings.topic}
          onChange={(e) => onChange({ topic: e.target.value })}
          className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-base text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        />
      </Field>

      <Field label="Duration (minutes)">
        <input
          type="number"
          min="1"
          value={settings.duration}
          onChange={(e) => onChange({ duration: e.target.value })}
          className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-base text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        />
      </Field>
    </section>

    <Divider />

    {/* ---------- Scheduling ---------- */}
    <section>
      <Field label="Schedule date" hint="Leave empty to make it available immediately.">
        <input
          type="datetime-local"
          value={settings.scheduleDate}
          onChange={(e) => onChange({ scheduleDate: e.target.value })}
          className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-base text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 sm:w-auto"
        />
      </Field>
    </section>

    <Divider />

    {/* ---------- Instructions ---------- */}
    <section>
      <Field label="Instructions" hint="One instruction per line.">
        <textarea
          rows={3}
          placeholder={"Read each question carefully.\nNo negative marking."}
          value={settings.instructions}
          onChange={(e) => onChange({ instructions: e.target.value })}
          className="w-full resize-y rounded-lg border border-gray-300 px-3.5 py-2.5 text-base text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        />
      </Field>
    </section>
  </div>
);

/* ---------- small presentational helpers ---------- */

function Field({ label, required, hint, children }) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-base font-medium text-gray-800">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
      {hint && <span className="text-sm text-gray-500">{hint}</span>}
    </div>
  );
}

function Divider() {
  return <hr className="border-gray-200" />;
}

export default SettingsStep;
