import {
  FaStickyNote,
  FaVideo,
  FaTwitter,
  FaFileAlt,
  FaLink,
  FaLightbulb,
  FaProjectDiagram,
} from "react-icons/fa";
import type { NoteType } from "./NoteCard";

interface SidebarProps {
  filter: NoteType | "link" | "twitter" | "document" | "all";
  setFilter: (filter: NoteType | "link" | "twitter" | "document" | "all") => void;
}

export const Sidebar = ({ filter, setFilter }: SidebarProps) => {
  const sidebarItems = [
    { name: "All Notes", icon: <FaStickyNote />, type: "all" },
    { name: "Videos", icon: <FaVideo />, type: "video" },
    { name: "Twitter", icon: <FaTwitter />, type: "twitter" },
    { name: "Documents", icon: <FaFileAlt />, type: "document" },
    { name: "Links", icon: <FaLink />, type: "link" },
    { name: "Projects", icon: <FaProjectDiagram />, type: "project" },
    { name: "Tips", icon: <FaLightbulb />, type: "tip" },
  ] as const;

  return (
    <div className="w-64 bg-white border-r border-gray-200 min-h-screen p-6 flex flex-col">
      <h1 className="text-2xl font-bold mb-6">My Brain</h1>
      <div className="flex flex-col gap-2">
        {sidebarItems.map((item, idx) => (
          <button
            key={idx}
            onClick={() => setFilter(item.type)}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors duration-200
              ${filter === item.type
                ? "bg-purple-100 text-purple-600 font-semibold"
                : "text-gray-600 hover:bg-gray-100"
              }`}
          >
            {item.icon}
            <span>{item.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
