"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import "./blogposts.scss";

// ICON BACK & ADD
import { IoArrowBack } from "react-icons/io5";
import { IoMdAdd } from "react-icons/io";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://be.mastervisaku.com";

export default function BlogList() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  // FETCH DATA
  const fetchBlogs = async () => {
    try {
      const res = await fetch(`${API_URL}/api/blogposts`);
      if (!res.ok) throw new Error("Gagal fetch data");

      const data = await res.json();
      setBlogs(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Gagal ambil data", error);
      setBlogs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  // DELETE DATA
  const handleDelete = async (id) => {
    if (!confirm("Yakin ingin menghapus artikel ini?")) return;

    try {
      const res = await fetch(`${API_URL}/api/blogposts/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        alert("Berhasil dihapus!");
        fetchBlogs(); // Refresh tabel
      } else {
        alert("Gagal menghapus.");
      }
    } catch (error) {
      alert("Terjadi kesalahan server.");
    }
  };

  if (loading) return <div className="crud-container">Loading data...</div>;

  return (
    <div className="crud-container">
      {/* TOMBOL KEMBALI */}
      <Link href="/admin/dashboard" className="btn-back">
        <IoArrowBack />
        <span>Back to Dashboard</span>
      </Link>

      {/* HEADER */}
      <div className="crud-header">
        <h2 className="section-title">Manage Blog</h2>
        <Link href="/admin/dashboard/blogposts/create" className="btn-primary">
          <IoMdAdd />
          Buat Artikel Baru
        </Link>
      </div>

      {/* TABEL */}
      <table className="crud-table">
        <thead>
          <tr>
            <th>Thumbnail</th>
            <th>Judul</th>
            <th>Kategori</th> {/* ?? Kolom Baru */}
            <th>Tanggal Dibuat</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {blogs.length === 0 ? (
            <tr>
              <td colSpan="5" style={{ textAlign: "center", padding: "2rem" }}>
                Belum ada artikel. Silakan buat baru.
              </td>
            </tr>
          ) : (
            blogs.map((blog) => (
              <tr key={blog.id}>
                <td data-label="Thumbnail">
                  {blog.thumbnail ? (
                    <img
                      src={blog.thumbnail ? blog.thumbnail.replace("http://", "https://") : ""}
                      alt="thumb"
                      className="thumb-preview"
                    />
                  ) : (
                    <span style={{ fontSize: "0.8rem", color: "#999" }}>
                      No Img
                    </span>
                  )}
                </td>

                {/* JUDUL (Dibatasi lebarnya) */}
                <td data-label="Judul" style={{ maxWidth: "300px" }}>
                  <strong>{blog.title}</strong>
                </td>

                {/* KATEGORI (Baru) */}
                <td data-label="Kategori">
                  {blog.category ? (
                    <span
                      style={{
                        backgroundColor: "#e0e7ff",
                        color: "#3730a3",
                        padding: "4px 10px",
                        borderRadius: "50px",
                        fontSize: "0.8rem",
                        fontWeight: "600",
                      }}
                    >
                      {blog.category.name}
                    </span>
                  ) : (
                    <span
                      style={{
                        color: "#999",
                        fontStyle: "italic",
                        fontSize: "0.8rem",
                      }}
                    >
                      Uncategorized
                    </span>
                  )}
                </td>

                <td data-label="Tanggal Dibuat">
                  {new Date(blog.createdAt).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </td>
                <td data-label="Aksi" className="actions">
                  <Link
                    href={`/admin/dashboard/blogposts/edit/${blog.id}`}
                    className="btn-edit"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(blog.id)}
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
    </div>
  );
}