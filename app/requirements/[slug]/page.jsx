"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import CtaSection from "../../components/CtaSection"; 
import "./requirements.scss";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://be.mastervisaku.com";

export default function RequirementPage() {
  const { slug } = useParams();
  const router = useRouter();
  const [country, setCountry] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCountry = async () => {
      try {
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
          <h1>Syarat & Ketentuan <br /> Visa {country.name}</h1>
        </div>
      </section>

      {/* CONTENT SECTION */}
      <section className="req-content-section">
        <div className="container">
          
          {/* Download Card - Design Baru dari Gambar */}
          {country.requirementFile && (
            <div className="download-card-top">
              <div className="download-icon">
                <i className="fa-solid fa-file-pdf"></i>
              </div>
              <div className="download-info">
                <h3>Dokumen Persyaratan Lengkap</h3>
                <p>Download file PDF berisi semua informasi persyaratan visa {country.name}</p>
              </div>
              <a 
                href={country.requirementFile} 
                target="_blank" 
                rel="noopener noreferrer"
                className="btn-download-primary"
              >
                <i className="fa-solid fa-download"></i>
                <span>Download PDF</span>
              </a>
            </div>
          )}

          <div className="content-card">
            {/* 1. Deskripsi (Dari Database) - Render HTML dari TinyMCE */}
            <div className="description-box">
              <h2>Tentang Visa {country.name}</h2>
              {/* Menampilkan deskripsi HTML dari TinyMCE */}
              {country.description ? (
                <div 
                  className="description-content"
                  dangerouslySetInnerHTML={{ __html: country.description }}
                />
              ) : (
                <p style={{ color: "#999", fontStyle: "italic" }}>
                  Tidak ada deskripsi untuk negara ini.
                </p>
              )}
            </div>

            <hr className="divider" />

            {/* 2. Tombol Download File - Section Original */}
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
               <Link href={`/${country.slug}`} className="btn-booking">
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