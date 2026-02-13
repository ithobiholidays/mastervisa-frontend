"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import CtaSection from "../components/CtaSection";
import "./blog-page.scss";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://be.mastervisaku.com";

const createExcerpt = (htmlContent, maxLength = 100) => {
  if (!htmlContent) return "";
  const plainText = htmlContent.replace(/<[^>]+>/g, "");
  return plainText.length > maxLength ? plainText.substring(0, maxLength) + "..." : plainText;
};

export default function BlogPage() {
  const router = useRouter();
  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const resBlogs = await fetch(`${API_URL}/api/blogposts`);
        const dataBlogs = await resBlogs.json();
        setBlogs(Array.isArray(dataBlogs) ? dataBlogs : []);

        const resCats = await fetch(`${API_URL}/api/blog-categories`);
        const dataCats = await resCats.json();
        setCategories(Array.isArray(dataCats) ? dataCats : []);
      } catch (err) {
        console.error("Gagal fetch data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredBlogs = selectedCategory === "all" 
    ? blogs 
    : blogs.filter(blog => blog.category && blog.category.id === selectedCategory);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentBlogs = filteredBlogs.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredBlogs.length / itemsPerPage);

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    setCurrentPage(1);
  };

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <>
      <section id="blog-hero-section">
        <div className="hero-content">
          <h2 className="section-title">TRAVEL INSIGHTS</h2>
        </div>
      </section>

      <section id="blog-list-section" className="section high">
        <div className="container">
          <div className="blog-categories-menu">
            <button className={selectedCategory === "all" ? "active" : ""} onClick={() => handleCategoryChange("all")}>Semua Posts</button>
            {categories.map((cat) => (
              <button key={cat.id} className={selectedCategory === cat.id ? "active" : ""} onClick={() => handleCategoryChange(cat.id)}>{cat.name}</button>
            ))}
          </div>

          <div className="blog-grid">
            {loading ? (
              <p style={{ textAlign: "center", width: "100%", gridColumn: "1/-1" }}>Loading articles...</p>
            ) : currentBlogs.length > 0 ? (
              currentBlogs.map((blog) => (
                <div className="blog-card" key={blog.id} onClick={() => router.push(`/blog/${blog.slug}`)} style={{ cursor: "pointer" }}>
                  <div className="card-image">
                    <Image src={blog.thumbnail || "/images/insight-1.png"} alt={blog.title} width={400} height={250} style={{ objectFit: "cover" }} unoptimized />
                  </div>
                  <div className="card-content">
                    <h3>{blog.title}</h3>
                    <p className="excerpt">{createExcerpt(blog.content, 120)}</p>
                    <span className="read-more-link" style={{ cursor: "pointer" }}>Read more »</span>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ textAlign: "center", gridColumn: "1/-1", padding: "3rem" }}>
                <p>Belum ada artikel untuk kategori ini.</p>
                <button onClick={() => handleCategoryChange("all")} style={{ marginTop: "1rem", color: "#2563eb", background: "none", border: "none", cursor: "pointer", textDecoration: "underline" }}>Lihat semua artikel</button>
              </div>
            )}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              {Array.from({ length: totalPages }, (_, i) => (
                <button key={i + 1} onClick={() => paginate(i + 1)} className={currentPage === i + 1 ? "active" : ""}>{i + 1}</button>
              ))}
            </div>
          )}
        </div>
      </section>
      <CtaSection />
    </>
  );
}
