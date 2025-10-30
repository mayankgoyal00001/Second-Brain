// src/pages/Dashboard.tsx
import { useState, useEffect } from "react";
import { FaShare } from "react-icons/fa";
import { NoteCard, type NoteType } from "../components/NoteCard";
import { Sidebar } from "../components/Sidebar";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import AddContentModal from "../components/AddContentModal";

interface Note {
  id: string;
  title: string;
  description?: string;
  fileUrl?: string; // all URLs/files stored here
  type: NoteType | "link" | "twitter" | "document";
  tags: string[];
  date?: string;
}

export default function Dashboard() {
  const [filter, setFilter] = useState<NoteType | "link" | "twitter" | "document" | "all">("all");
  const [notes, setNotes] = useState<Note[]>([]);
  const [showForm, setShowForm] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newFileUrl, setNewFileUrl] = useState(""); // all URLs/files
  const [newType, setNewType] = useState<NoteType | "link" | "twitter" | "document">("link");
  const [newFile, setNewFile] = useState<File | null>(null);

  const navigate = useNavigate();

  // Fetch notes from backend
  const fetchNotes = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/signin");
        return;
      }

      const res = await axios.get("http://localhost:3000/api/v1/content", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const fetchedNotes: Note[] = res.data.content.map((item: any) => ({
        id: item._id,
        title: item.title || item.fileUrl || "Untitled",
        description: item.description,
        fileUrl: item.fileUrl,
        type: item.type,
        tags: item.tags || [],
        date: item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "",
      }));

      setNotes(fetchedNotes);
    } catch (err) {
      console.error(err);
      navigate("/signin");
    }
  };

  useEffect(() => {
    fetchNotes();
  }, [navigate]);

  const filteredNotes =
    filter === "all" ? notes : notes.filter((note) => note.type === filter);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/signin");
  };

  // Add content handler
  const handleAddContent = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const formData = new FormData();
      formData.append("title", newTitle);
      formData.append("description", newDescription);
      formData.append("type", newType);

      if (newType === "document" && newFile) {
        formData.append("file", newFile);
      } else {
        formData.append("link", newFileUrl); // store all URLs in fileUrl
      }

      await axios.post("http://localhost:3000/api/v1/content", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      // reset form
      setNewTitle("");
      setNewDescription("");
      setNewFileUrl("");
      setNewType("link");
      setNewFile(null);
      setShowForm(false);

      fetchNotes(); // refresh list
    } catch (err) {
      console.error("Error adding content:", err);
    }
  };

  // Delete content handler
  const handleDelete = async (id: string) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      await axios.delete("http://localhost:3000/api/v1/content", {
        headers: { Authorization: `Bearer ${token}` },
        data: { contentId: id },
      });

      fetchNotes();
    } catch (err) {
      console.error("Error deleting note:", err);
    }
  };

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar filter={filter} setFilter={setFilter} />

      <div className="flex-1 p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">All Notes</h1>
          <div className="flex gap-2">
            <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
              <FaShare /> Share Brain
            </button>
            <button
              onClick={() => setShowForm(true)}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              + Add Content
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Notes grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredNotes.map((note) => (
            <NoteCard
              key={note.id}
              id={note.id}
              title={note.title}
              content={note.description || note.fileUrl || ""}
              fileUrl={note.fileUrl}
              tags={note.tags}
              date={note.date || ""}
              type={note.type as NoteType}
              onDelete={handleDelete}
            />
          ))}
        </div>
      </div>

      <AddContentModal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        onSubmit={handleAddContent}
        newTitle={newTitle}
        setNewTitle={setNewTitle}
        newDescription={newDescription}
        setNewDescription={setNewDescription}
        newFileUrl={newFileUrl}        
        setNewFileUrl={setNewFileUrl}  
        newType={newType}
        setNewType={setNewType}
        newFile={newFile}
        setNewFile={setNewFile}
      />
    </div>
  );
}
