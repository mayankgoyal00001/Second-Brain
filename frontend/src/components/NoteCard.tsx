// src/components/NoteCard.tsx
import { FaTrash } from "react-icons/fa";
import React from "react";

export type NoteType =
  | "video"
  | "twitter"
  | "document"
  | "link"
  | "tip"
  | "project";

export interface NoteCardProps {
  id: string;
  title: string;
  content?: string; // description or link
  fileUrl?: string; // for all URLs/files
  tags: string[];
  date: string;
  type: NoteType;
  onDelete: (id: string) => void;
}

export const NoteCard: React.FC<NoteCardProps> = ({
  id,
  title,
  content,
  fileUrl,
  tags,
  date,
  type,
  onDelete,
}) => {
  const typeColors: Record<NoteType, string> = {
    project: "bg-green-100 text-green-600",
    tip: "bg-yellow-100 text-yellow-600",
    video: "bg-blue-100 text-blue-600",
    twitter: "bg-sky-100 text-sky-600",
    document: "bg-orange-100 text-orange-600",
    link: "bg-purple-100 text-purple-600",
  };

  // Helper to get a short label for links
  const getLinkLabel = (url: string) => {
    try {
      const hostname = new URL(url).hostname.replace("www.", "");
      return hostname.split(".")[0]; // e.g. google.com -> google
    } catch {
      return "External";
    }
  };

  return (
    <div className="bg-white rounded-xl p-4 shadow-md flex flex-col justify-between h-full">
      {/* Title + Delete */}
      <div className="flex justify-between items-start mb-2">
        <h2 className="font-bold text-lg break-words">{title}</h2>
        <button
          onClick={() => onDelete(id)}
          className="flex items-center gap-1 text-red-500 hover:text-red-700"
        >
          <FaTrash /> Delete
        </button>
      </div>

      {/* Content & Buttons */}
      <div className="mb-2">
        {/* Show description/content if available */}
        {/* {content && (
          <div className="bg-gray-100 rounded-md p-2 text-gray-600 min-h-[60px] whitespace-pre-wrap break-words">
            {content}
          </div>
        )} */}

        {/* Buttons for fileUrl */}
        {fileUrl && (
          <div className="mt-2">
            <a
              href={fileUrl.startsWith("http") ? fileUrl : `https://${fileUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`px-3 py-2 text-white rounded-lg hover:opacity-90 ${
                type === "document"
                  ? "bg-orange-500"
                  : type === "video"
                  ? "bg-blue-500"
                  : type === "twitter"
                  ? "bg-sky-500"
                  : type === "link"
                  ? "bg-purple-500"
                  : "bg-gray-500"
              }`}
            >
              {type === "document"
                ? "Open Document"
                : type === "video"
                ? "Watch Video"
                : type === "twitter"
                ? "View Tweet"
                : "Open Link"}
            </a>
          </div>
        )}
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mb-2">
        {tags.map((tag, idx) => (
          <span
            key={idx}
            className="text-purple-600 text-xs bg-purple-100 px-2 py-1 rounded-full"
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Footer (Type + Date) */}
      <div className="flex justify-between items-center mt-auto">
        <span
          className={`text-xs font-semibold px-2 py-1 rounded-full ${typeColors[type]}`}
        >
          {type.toUpperCase()}
        </span>
        <span className="text-gray-400 text-xs">Added on {date}</span>
      </div>
    </div>
  );
};
  