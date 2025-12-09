"use client";
import { useState } from "react";
import Image from "next/image";
import { IoClose } from "react-icons/io5";

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Fungsi untuk membuka/menutup menu (tetap sama)
  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  // --- FUNGSI BARU DI SINI ---
  // Fungsi ini akan dipanggil setiap kali link di menu mobile diklik
  const handleMobileLinkClick = () => {
    // Cukup ubah state untuk menutup menu
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      <header id="header-section" className="section">
        <div className="container">
          <a href="/">
            <Image
              className="logo"
              src="/images/logo.png"
              alt="Master Visa Logo"
              width={150}
              height={50}
            />
          </a>
          <nav>
            <ul>
              <li>
                <a href="/service-list">List Layanan Visa</a>
              </li>
              <li>
                <a href="/#why-us-section">Cara Kerja</a>
              </li>
              <li>
                <a href="/#review-section">Testimoni</a>
              </li>
              <li>
                <a href="/#faq-section">FAQ</a>
              </li>
              <li>
                <a href="/blog">Blog</a>
              </li>
            </ul>
          </nav>
          <div className="burger-menu" onClick={toggleMobileMenu}>
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      </header>

      {/* --- PANEL MENU MOBILE BARU --- */}
      <div className={`mobile-menu-panel ${isMobileMenuOpen ? "open" : ""}`}>
        <div className="mobile-menu-header">
          <button onClick={toggleMobileMenu} className="close-mobile-menu">
            <IoClose size={32} color="#333" />
          </button>
        </div>
        <nav className="mobile-nav">
          <ul>
            {/* --- PERUBAHAN DI SINI: Tambahkan onClick di setiap link --- */}
            <li>
              <a href="/service-list" onClick={handleMobileLinkClick}>
                List Layanan Visa
              </a>
            </li>
            <li>
              <a href="/#why-us-section" onClick={handleMobileLinkClick}>
                Cara Kerja
              </a>
            </li>
            <li>
              <a href="/#review-section" onClick={handleMobileLinkClick}>
                Testimoni
              </a>
            </li>
            <li>
              <a href="/#faq-section" onClick={handleMobileLinkClick}>
                FAQ
              </a>
            </li>
            <li>
              <a href="/blog" onClick={handleMobileLinkClick}>
                Blog
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </>
  );
}
