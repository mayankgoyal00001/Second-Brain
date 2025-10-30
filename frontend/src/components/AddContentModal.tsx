// src/components/AddContentModal.tsx
import type { Dispatch, SetStateAction } from "react";
import type { NoteType } from "./NoteCard";

interface AddContentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  newTitle: string;
  setNewTitle: (v: string) => void;
  newDescription: string;
  setNewDescription: (v: string) => void;
  newFileUrl: string;
  setNewFileUrl: (v: string) => void;
  newType: NoteType | "link" | "twitter" | "document";
  setNewType: Dispatch<SetStateAction<NoteType | "link" | "twitter" | "document">>;
  newFile: File | null;
  setNewFile: Dispatch<SetStateAction<File | null>>;
}

export default function AddContentModal({
  isOpen,
  onClose,
  onSubmit,
  newTitle,
  setNewTitle,
  newDescription,
  setNewDescription,
  newFileUrl,
  setNewFileUrl,
  newType,
  setNewType,
  newFile,
  setNewFile,
}: AddContentModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Add New Content</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✖</button>
        </div>

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="Enter title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="border border-gray-300 rounded-lg p-2"
            required
          />

          <textarea
            placeholder="Why are you saving this?"
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            className="border border-gray-300 rounded-lg p-2"
          />

          {/* Use one field for all URLs */}
          {(newType !== "document") && (
            <input
              type="text"
              placeholder="Enter URL (YouTube, Twitter, Project, Tip...)"
              value={newFileUrl}
              onChange={(e) => setNewFileUrl(e.target.value)}
              className="border border-gray-300 rounded-lg p-2"
              required
            />
          )}

          <select
            value={newType}
            onChange={(e) =>
              setNewType(e.target.value as NoteType | "link" | "twitter" | "document")
            }
            className="border border-gray-300 rounded-lg p-2"
          >
            <option value="link">Link</option>
            <option value="twitter">Twitter</option>
            <option value="document">Document</option>
            <option value="video">Video</option>
            <option value="project">Project</option>
            <option value="tip">Tip</option>
          </select>

          {/* File upload for documents */}
          {newType === "document" && (
            <input
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx"
              onChange={(e) => {  
                if (e.target.files && e.target.files[0]) {
                  setNewFile(e.target.files[0]);
                  setNewFileUrl(`http://localhost:3000/uploads/${e.target.files[0].name}`); // store in fileUrl
                }
              }}
              className="border border-gray-300 rounded-lg p-2"
              required
            />
          )}

          <div className="flex justify-end gap-2 mt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}
