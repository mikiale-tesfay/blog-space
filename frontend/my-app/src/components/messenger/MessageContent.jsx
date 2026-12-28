import React from "react";
import {
  Download,
  ExternalLink,
  File,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
  Presentation,
} from "lucide-react";

const EXT_META = {
  pdf: { icon: FileText, label: "PDF", color: "bg-red-100 text-red-700" },
  doc: { icon: FileText, label: "DOC", color: "bg-blue-100 text-blue-700" },
  docx: { icon: FileText, label: "DOC", color: "bg-blue-100 text-blue-700" },
  xls: { icon: FileSpreadsheet, label: "XLS", color: "bg-green-100 text-green-700" },
  xlsx: { icon: FileSpreadsheet, label: "XLS", color: "bg-green-100 text-green-700" },
  ppt: { icon: Presentation, label: "PPT", color: "bg-orange-100 text-orange-700" },
  pptx: { icon: Presentation, label: "PPT", color: "bg-orange-100 text-orange-700" },
  png: { icon: FileImage, label: "IMG", color: "bg-purple-100 text-purple-700" },
  jpg: { icon: FileImage, label: "IMG", color: "bg-purple-100 text-purple-700" },
  mp4: { icon: FileVideo, label: "VID", color: "bg-pink-100 text-pink-700" },
};

const extOf = (name = "") => name.split(".").pop().toLowerCase();

// Gradient placeholder used in place of a real image thumbnail (demo data)
const IMAGE_GRADIENTS = [
  "from-cyan-500 to-blue-600",
  "from-violet-500 to-purple-600",
  "from-emerald-500 to-teal-600",
  "from-amber-500 to-orange-600",
  "from-rose-500 to-pink-600",
];

export const FileCard = ({ file, mine }) => {
  const ext = extOf(file.name);
  const meta = EXT_META[ext] || { icon: File, label: ext.toUpperCase() || "FILE", color: "bg-gray-100 text-gray-600" };
  const Icon = meta.icon;
  return (
    <div className={`mt-2 flex items-center gap-2.5 rounded-lg border px-2.5 py-2 ${mine ? "border-cyan-400/40 bg-cyan-500/20" : "border-gray-200 bg-gray-50"}`}>
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${meta.color}`}>
        <Icon className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-xs font-medium ${mine ? "text-white" : "text-gray-800"}`}>{file.name}</span>
        <span className={`text-[10px] ${mine ? "text-cyan-100" : "text-gray-400"}`}>{meta.label} · {file.size || "—"}</span>
      </span>
      <button className={`shrink-0 rounded-md p-1.5 transition-colors ${mine ? "text-cyan-100 hover:bg-cyan-500/30" : "text-gray-400 hover:bg-gray-200 hover:text-gray-600"}`} aria-label={`Download ${file.name}`}>
        <Download className="h-4 w-4" />
      </button>
    </div>
  );
};

export const ImageAttachment = ({ image, mine }) => (
  <div className={`mt-2 overflow-hidden rounded-lg border ${mine ? "border-cyan-400/40" : "border-gray-200"}`}>
    <div className={`relative flex h-36 items-center justify-center bg-gradient-to-br ${IMAGE_GRADIENTS[image.seed % IMAGE_GRADIENTS.length]}`}>
      <FileImage className="h-10 w-10 text-white/70" />
      {image.caption && (
        <span className="absolute bottom-2 left-2 rounded bg-black/50 px-2 py-0.5 text-[10px] text-white">{image.caption}</span>
      )}
    </div>
    <div className={`flex items-center gap-2 px-2.5 py-1.5 text-xs ${mine ? "bg-cyan-700/60 text-cyan-100" : "bg-white text-gray-500"}`}>
      <FileImage className="h-3.5 w-3.5 shrink-0" />
      <span className="truncate">{image.name}</span>
      <span className="ml-auto shrink-0">{image.size}</span>
    </div>
  </div>
);

export const LinkCard = ({ link, mine }) => (
  <a
    href={link.url || "#"}
    target="_blank"
    rel="noreferrer"
    className={`mt-2 flex items-center gap-2.5 rounded-lg border px-2.5 py-2 transition-colors ${mine ? "border-cyan-400/40 bg-cyan-500/20 hover:bg-cyan-500/30" : "border-gray-200 bg-white hover:bg-gray-50"}`}
  >
    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${mine ? "bg-cyan-500/40" : "bg-gray-100"}`}>
      <ExternalLink className={`h-4 w-4 ${mine ? "text-cyan-100" : "text-gray-500"}`} />
    </span>
    <span className="min-w-0 flex-1">
      <span className={`block truncate text-xs font-medium ${mine ? "text-white" : "text-gray-800"}`}>{link.title}</span>
      <span className={`block truncate text-[10px] ${mine ? "text-cyan-200" : "text-gray-400"}`}>{link.domain}</span>
    </span>
  </a>
);

const Attachment = ({ att, mine }) => {
  if (att.type === "image") return <ImageAttachment image={att} mine={mine} />;
  if (att.type === "link") return <LinkCard link={att} mine={mine} />;
  return <FileCard file={att} mine={mine} />;
};

const MessageContent = ({ message, mine }) => (
  <div className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed sm:max-w-[75%] ${
    mine ? "rounded-br-sm bg-cyan-600 text-white" : "rounded-bl-sm border border-gray-200 bg-white text-gray-800"
  }`}>
    {message.text && <span className="whitespace-pre-wrap">{message.text}</span>}
    {message.attachments?.map((att, i) => (
      <Attachment key={i} att={att} mine={mine} />
    ))}
    <span className={`mt-0.5 block text-right text-[10px] ${mine ? "text-cyan-100" : "text-gray-400"}`}>{message.time}</span>
  </div>
);

export default MessageContent;
