"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import CtaSection from "../../components/CtaSection"; 
import "./requirements.scss"; // Kita buat stylenya di langkah 2

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function RequirementPage() {
  const { slug } = useParams();
  const router = useRouter();
  const [country, setCountry] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCountry = async () => {
      try {
        // Kita ambil data detail negara berdasarkan slug
        const res = await fetch(`${API_URL}/api/countries/slug/${slug}`);
        if (!res.ok) throw new Error("Negara tidak ditemukan");
        const data = await res.json();
        setCountry(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (slug) fetchCountry();
  }, [slug]);

  if (loading) return <div className="loading-container">Loading...</div>;
  if (!country) return <div className="error-container">Data tidak ditemukan. <Link href="/">Kembali</Link></div>;

  return (
    <>
      {/* HERO SECTION - Gambar dari Featured Image */}
      <section 
        className="req-hero-section"
        style={{ backgroundImage: `url(${country.featuredImage})` }}
      >
        <div className="overlay"></div>
        <div className="content">
          <h1>Syarat & Ketentuan Visa {country.name}</h1>
        </div>
      </section>

      {/* CONTENT SECTION */}
      <section className="req-content-section">
        <div className="container">
          
          <div className="content-card">
            {/* 1. Deskripsi (Dari Database) */}
            <div className="description-box">
              <h2>Tentang Visa {country.name}</h2>
              {/* Menampilkan deskripsi dengan line-break yang sesuai */}
              <p style={{ whiteSpace: "pre-line", lineHeight: "1.8", color: "#444" }}>
                {country.description || "Tidak ada deskripsi untuk negara ini."}
              </p>
            </div>

            <hr className="divider" />

            {/* 2. Tombol Download File */}
            <div className="download-section">
              <h3>Dokumen Persyaratan</h3>
              <p>Silakan unduh file lengkap persyaratan visa di bawah ini:</p>
              
              {country.requirementFile ? (
                <a 
                  href={country.requirementFile} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="btn-download"
                >
                  <i className="fa-solid fa-file-arrow-down"></i> Download Persyaratan PDF
                </a>
              ) : (
                <div className="no-file-alert">
                  File persyaratan belum tersedia untuk saat ini.
                </div>
              )}
            </div>

            {/* Tombol Kembali */}
            <div className="action-footer">
               <Link href="/" className="btn-back">
                 Kembali ke Beranda
               </Link>
               <Link href={`/${country.slug}/packages`} className="btn-booking">
                 Lihat Paket Visa
               </Link>
            </div>
          </div>

        </div>
      </section>

      <CtaSection />
    </>
  );
}