"use client";

import dynamic from "next/dynamic";
import { useState, useRef, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import "../../blogposts.scss";

const Editor = dynamic(
  () => import("@tinymce/tinymce-react").then((m) => m.Editor),
  { ssr: false }
);

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://be.mastervisaku.com";

export default function EditBlog() {
  const { id } = useParams();
  const router = useRouter();
  const editorRef = useRef(null);

  const [title, setTitle] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [initialContent, setInitialContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [categories, setCategories] = useState([]); 
  const [selectedCategory, setSelectedCategory] = useState(""); 

  // 1. Fetch List Kategori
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

  // 2. FETCH DATA BLOG UNTUK EDIT
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${API_URL}/api/blogposts`);
        const data = await res.json();

        // Cari blog yang ID-nya cocok
        const found = data.find((b) => b.id === Number(id));

        if (found) {
          setTitle(found.title);
          setThumbnailUrl(found.thumbnail);
          setInitialContent(found.content);
          
          // ?? PERBAIKAN 1: Set kategori agar terpilih otomatis
          if (found.categoryId) {
            setSelectedCategory(found.categoryId);
          }
        } else {
          alert("Blog tidak ditemukan");
          router.push("/admin/dashboard/blogposts");
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchData();
  }, [id, router]);

  // Upload Thumbnail
  const handleThumbnailChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("thumbnail", file);
    try {
      const res = await fetch(`${API_URL}/api/upload/blog/blog-thumbnail`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok) setThumbnailUrl(data.url);
    } catch (err) {
      console.error(err);
    }
  };

  // 3. UPDATE DATA
  const handleUpdate = async () => {
    if (!editorRef.current) return;
    setIsSubmitting(true);

    const content = editorRef.current.getContent();
    const slug = title.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-");

    try {
      const response = await fetch(`${API_URL}/api/blogposts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
            title, 
            slug, 
            content, 
            thumbnail: thumbnailUrl,
            // ?? PERBAIKAN 2: Kirim kategori yang dipilih ke backend
            categoryId: selectedCategory 
        }),
      });

      if (response.ok) {
        alert("Blog berhasil diupdate!");
        router.push("/admin/dashboard/blogposts");
      } else {
        alert("Gagal update.");
      }
    } catch (error) {
      alert("Error server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <div className="blog-container">Loading data editor...</div>;

  return (
    <div className="blog-container">
      <div className="editor-card">
        <div className="editor-header">
          <h1>Edit Artikel</h1>
        </div>

        <div className="form-group">
          <label>Judul Artikel</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="input-title"
          />
        </div>

        <div className="form-group">
          <label>Kategori</label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="input-select"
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
          <label>Thumbnail (Ganti jika perlu)</label>
          <input type="file" onChange={handleThumbnailChange} />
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
            initialValue={initialContent}
            init={{
              height: 500,
              menubar: true,
              plugins: "advlist autolink lists link image charmap preview anchor searchreplace visualblocks code fullscreen insertdatetime media table help wordcount",
              toolbar: "undo redo | blocks | bold italic | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | image link | removeformat",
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
            onClick={handleUpdate}
            className="btn-publish"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Menyimpan..." : "Update Artikel"}
          </button>
        </div>
      </div>
    </div>
  );
}