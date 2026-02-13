"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { IoMdArrowBack, IoMdAdd } from "react-icons/io";
import { FaTrash } from "react-icons/fa"; // Ganti icon trash biar seragam
import "./blog-categories.scss";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://be.mastervisaku.com";

export default function BlogCategories() {
  const [categories, setCategories] = useState([]);
  const [newName, setNewName] = useState("");
  const [loading, setLoading] = useState(true);

  // State untuk Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${API_URL}/api/blog-categories`);
      if (res.ok) setCategories(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAdd = async () => {
    if (!newName) return alert("Nama kategori tidak boleh kosong");

    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/api/blog-categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName }),
      });
      if (res.ok) {
        setNewName("");
        setIsModalOpen(false); // Tutup modal setelah sukses
        fetchCategories();
      } else {
        alert("Gagal menambah kategori");
      }
    } catch (err) {
      alert("Error server");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (
      !confirm(
        "Hapus kategori ini? Artikel yang pakai kategori ini akan jadi 'Uncategorized'."
      )
    )
      return;
    await fetch(`${API_URL}/api/blog-categories/${id}`, { method: "DELETE" });
    fetchCategories();
  };

  if (loading) return <div className="crud-container">Loading data...</div>;

  return (
    <div className="crud-container">
      {/* Tombol Back */}
      <Link href="/admin/dashboard" className="btn-back">
        <IoMdArrowBack />
        <span>Back to Dashboard</span>
      </Link>

      {/* Header */}
      <div className="crud-header">
        <h2 className="section-title">Manage Blog Categories</h2>
        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
          <IoMdAdd />
          Tambah Kategori
        </button>
      </div>

      {/* Tabel */}
      <table className="crud-table">
        <thead>
          <tr>
            <th>Nama Kategori</th>
            <th>Slug</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {categories.length === 0 ? (
            <tr>
              <td colSpan="3" style={{ textAlign: "center", padding: "2rem" }}>
                Belum ada kategori.
              </td>
            </tr>
          ) : (
            categories.map((cat) => (
              <tr key={cat.id}>
                <td data-label="Nama">
                  <strong>{cat.name}</strong>
                </td>
                <td data-label="Slug" style={{ color: "#666" }}>
                  {cat.slug}
                </td>
                <td data-label="Aksi" className="actions">
                  <button
                    onClick={() => handleDelete(cat.id)}
                    className="btn-delete"
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* MODAL TAMBAH KATEGORI */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Tambah Kategori Baru</h2>

            <div className="form-group">
              <label>Nama Kategori</label>
              <input
                type="text"
                placeholder="Contoh: Tips Travel, Promo..."
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                autoFocus
              />
            </div>

            <div className="modal-actions">
              <button
                className="btn btn-secondary"
                onClick={() => setIsModalOpen(false)}
              >
                Batal
              </button>
              <button
                className="btn btn-primary"
                onClick={handleAdd}
                disabled={isSubmitting}
              >
                {isSubmitting ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}