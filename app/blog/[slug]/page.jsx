"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import "./blog-detail.scss";

// ICONS
import { FaInstagram, FaTiktok, FaWhatsapp } from "react-icons/fa";

import { IoChevronBackCircleOutline } from "react-icons/io5";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://be.mastervisaku.com";

export default function BlogDetail() {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [recentPosts, setRecentPosts] = useState([]); // State untuk Recent Posts
  const [loading, setLoading] = useState(true);

  // 1. Fetch Artikel Utama & Recent Posts
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch Artikel Utama
        const resBlog = await fetch(`${API_URL}/api/blogposts/${slug}`);
        if (resBlog.ok) {
          const dataBlog = await resBlog.json();
          setBlog(dataBlog);
        }

        // Fetch Recent Posts (Ambil semua lalu potong 5 teratas)
        const resRecent = await fetch(`${API_URL}/api/blogposts`);
        if (resRecent.ok) {
          const dataRecent = await resRecent.json();
          // Filter agar artikel yang sedang dibuka tidak muncul di recent posts
          const filtered = dataRecent.filter((item) => item.slug !== slug);
          setRecentPosts(filtered.slice(0, 5));
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchData();
    }
  }, [slug]);

  if (loading) {
    return (
      <div className="blog-loading">
        <div className="spinner"></div>
        <p>Memuat artikel...</p>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="blog-not-found">
        <h1>Artikel Tidak Ditemukan</h1>
        <Link href="/" className="back-btn">
          Kembali ke Home
        </Link>
      </div>
    );
  }

  return (
    <section className="blog-detail-page section">
      <div className="container">
        {/* === KOLOM KIRI (SIDEBAR) === */}
        <aside className="blog-sidebar">
          <div className="sidebar-brand">
            <h2>MasterVisaku Blog</h2>
          </div>

          <div className="sidebar-section">
            <h3>About</h3>
            <p>
              Informasi terkini, tips travel, dan panduan lengkap pengurusan
              visa ke berbagai negara impian Anda bersama MasterVisaku.
            </p>
          </div>

          <div className="sidebar-section">
            <h3>Recent Posts</h3>
            <ul className="recent-posts-list">
              {recentPosts.map((post) => (
                <li key={post.id}>
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </li>
              ))}
              {recentPosts.length === 0 && <li>Belum ada artikel lain.</li>}
            </ul>
          </div>

          <div className="sidebar-section">
            <h3>Connect</h3>
            <div className="social-icons">
              <a href="#" target="_blank">
                <FaInstagram />
              </a>
              <a href="#" target="_blank">
                <FaTiktok />
              </a>
              <a href="#" target="_blank">
                <FaWhatsapp />
              </a>
            </div>
          </div>
        </aside>

        {/* === KOLOM KANAN (KONTEN ARTIKEL) === */}
        <main className="blog-main-content">
          <div className="article-header">
            <h1>{blog.title}</h1>
            <div className="art-and-cat">
              {/* Kategori */}
              <span className="article-category">
                {blog.category ? blog.category.name : "Uncategorized"}
              </span>

              {/* Tanggal */}
              <span className="article-date">
                {new Date(blog.createdAt).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>

          {blog.thumbnail && (
            <div className="article-featured-image">
              <img src={blog.thumbnail} alt={blog.title} />
            </div>
          )}

          <article
            className="article-body"
            dangerouslySetInnerHTML={{ __html: blog.content }}
          />

          <div className="article-footer">
            <Link href="/" className="back-link">
              <IoChevronBackCircleOutline />
              Kembali ke Beranda
            </Link>
          </div>
        </main>
      </div>
    </section>
  );
}