"use client";

import dynamic from "next/dynamic";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import "../blogposts.scss"; // Import mundur 1 folder

// Load Editor
const Editor = dynamic(
  () => import("@tinymce/tinymce-react").then((m) => m.Editor),
  { ssr: false }
);

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://be.mastervisaku.com";

export default function CreateBlog() {
  const router = useRouter();
  const editorRef = useRef(null);
  const [title, setTitle] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [categories, setCategories] = useState([]); // State list kategori
  const [selectedCategory, setSelectedCategory] = useState(""); // State pilihan user

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await fetch(`${API_URL}/api/blog-categories`);
        if (res.ok) setCategories(await res.json());
      } catch (err) {
        console.error(err);
      }
    };
    fetchCats();
  }, []);


  // Upload Thumbnail
  const handleThumbnailChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("thumbnail", file);

    try {
      const res = await fetch(`${API_URL}/api/upload/blog/blog-thumbnail`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        setThumbnailUrl(data.url);
      } else {
        alert("Upload gagal");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  // Submit Data
  const handleSubmit = async () => {
    if (!editorRef.current) return;
    setIsSubmitting(true);

    const content = editorRef.current.getContent();
    const slug = title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-");

    if (!title || !content) {
      alert("Judul dan Konten wajib diisi!");
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/blogposts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, slug, content, thumbnail: thumbnailUrl }),
      });

      if (response.ok) {
        alert("Blog berhasil disimpan!");
        router.push("/admin/dashboard/blogposts"); // Redirect ke list
      } else {
        alert("Gagal menyimpan.");
      }
    } catch (error) {
      alert("Error server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="blog-container">
      <div className="editor-card">
        <div className="editor-header">
          <h1>Buat Artikel Baru</h1>
        </div>

        <div className="form-group">
          <label>Judul Artikel</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="input-title"
            placeholder="Ketik judul..."
          />
        </div>

        <div className="form-group">
          <label>Kategori</label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="input-select" // Style sama kayak input text
            style={{
              width: "100%",
              padding: "0.85rem",
              border: "2px solid #e5e7eb",
              borderRadius: "8px",
            }}
          >
            <option value="">-- Pilih Kategori --</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>


        <div className="form-group">
          <label>Thumbnail</label>
          <input type="file" onChange={handleThumbnailChange} />
          {isUploading && <p>Uploading...</p>}
          {thumbnailUrl && (
            <img
              src={thumbnailUrl}
              alt="Preview"
              style={{ marginTop: 10, maxHeight: 150, borderRadius: 8 }}
            />
          )}
        </div>

        <div className="form-group">
          <label>Konten</label>
          <Editor
            apiKey="x8xghgpenol95jtgpaxe49f2aamjznnayc6bihzwssm7blg2"
            onInit={(_, editor) => (editorRef.current = editor)}
            init={{
              height: 500,
              menubar: true,
              plugins:
                "advlist autolink lists link image charmap preview anchor searchreplace visualblocks code fullscreen insertdatetime media table help wordcount",
              toolbar:
                "undo redo | blocks | bold italic | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | image link | removeformat",
              image_title: true,
              automatic_uploads: true,
              file_picker_types: "image",
              images_upload_handler: (blobInfo) =>
                new Promise((resolve, reject) => {
                  const reader = new FileReader();
                  reader.readAsDataURL(blobInfo.blob());
                  reader.onload = () => resolve(reader.result);
                  reader.onerror = (error) => reject(error);
                }),
            }}
          />
        </div>

        <div className="editor-actions">
          <button
            onClick={handleSubmit}
            className="btn-publish"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Menyimpan..." : "Publish Artikel"}
          </button>
        </div>
      </div>
    </div>
  );
}
