"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation"; // 1. IMPORT USEROUTER
import "../styles/hero-service-section.scss";
import "../styles/service-list-section.scss";
import CtaSection from "../components/CtaSection";
import SearchBar from "../components/SearchBar";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://be.mastervisaku.com";

const initialFormState = {
  namaLengkap: "",
  noHp: "",
  email: "",
  namaPerusahaan: "",
  negaraTujuan: "",
  jenisVisa: "",
  jumlahPerson: 1,
  keterangan: "",
};

const CorporateView = ({ countries }) => {
  const [formData, setFormData] = useState(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handlePersonCount = (amount) => {
    setFormData((prev) => ({
      ...prev,
      jumlahPerson: Math.max(1, parseInt(prev.jumlahPerson || 1) + amount),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitMessage("");
    setSubmitSuccess(false);

    try {
      const response = await fetch(
        `${API_URL}/api/inquiries/corporate-offering`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        }
      );

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Gagal mengirim permintaan.");
      }

      setSubmitMessage(result.message);
      setSubmitSuccess(true);
      setFormData(initialFormState);
    } catch (error) {
      setSubmitMessage(
        error.message || "Terjadi kesalahan. Silakan coba lagi nanti."
      );
      setSubmitSuccess(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="corporate-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="namaLengkap">Nama Lengkap</label>
          <input
            type="text"
            id="namaLengkap"
            value={formData.namaLengkap}
            onChange={handleInputChange}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="noHp">No. HP</label>
          <input
            type="tel"
            id="noHp"
            value={formData.noHp}
            onChange={handleInputChange}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            value={formData.email}
            onChange={handleInputChange}
            placeholder="nama@perusahaan.com"
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="namaPerusahaan">Nama Perusahaan</label>
          <input
            type="text"
            id="namaPerusahaan"
            value={formData.namaPerusahaan}
            onChange={handleInputChange}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="negaraTujuan">Negara Tujuan</label>
          <select
            id="negaraTujuan"
            value={formData.negaraTujuan}
            onChange={handleInputChange}
            required
          >
            <option value="">Pilih negara tujuan</option>
            {countries.map((country) => (
              <option key={country.id} value={country.name}>
                {country.name}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="jenisVisa">Jenis Visa</label>
          <select
            id="jenisVisa"
            value={formData.jenisVisa}
            onChange={handleInputChange}
            required
          >
            <option value="">Pilih jenis visa</option>
            <option value="Turis">Turis</option>
            <option value="Bisnis">Bisnis</option>
          </select>
        </div>
        <div className="form-group full-width">
          <label htmlFor="jumlahPerson">Jumlah Person</label>
          <div className="number-stepper">
            <button type="button" onClick={() => handlePersonCount(-1)}>
              -
            </button>
            <input
              type="number"
              id="jumlahPerson"
              value={formData.jumlahPerson}
              onChange={handleInputChange}
              min="1"
              required
            />
            <button type="button" onClick={() => handlePersonCount(1)}>
              +
            </button>
          </div>
        </div>
        <div className="form-group full-width">
          <label htmlFor="keterangan">Keterangan Tambahan</label>
          <textarea
            id="keterangan"
            rows="6"
            value={formData.keterangan}
            onChange={handleInputChange}
          ></textarea>
        </div>
      </div>

      <button type="submit" className="submit-btn" disabled={isSubmitting}>
        {isSubmitting ? "Mengirim..." : "Dapatkan Penawaran"}
      </button>

      {submitMessage && (
        <p className={`submit-message ${submitSuccess ? "success" : "error"}`}>
          {submitMessage}
        </p>
      )}
    </form>
  );
};

const IndividuView = ({ countries, isLoading, error }) => {
  const router = useRouter(); // 2. INISIALISASI ROUTER DI SINI

  if (isLoading)
    return (
      <p style={{ textAlign: "center", padding: "3rem" }}>
        Loading countries...
      </p>
    );
  if (error)
    return (
      <p style={{ textAlign: "center", color: "red", padding: "3rem" }}>
        Error: {error}
      </p>
    );

  if (countries.length === 0) {
    return (
      <p style={{ textAlign: "center", padding: "3rem", color: "#666" }}>
        Negara tidak ditemukan.
      </p>
    );
  }

  return (
    <div className="country-grid">
      {countries.map((country) => (
        <div
          className="country-card"
          key={country.id}
          style={{ backgroundImage: `url(${country.featuredImage})`, cursor: "pointer" }}
          // 3. TAMBAHKAN ONCLICK DI CARD
          onClick={() => router.push(`/${country.slug}/packages`)}
        >
          <div className="card-content">
            <h3>{country.name}</h3>
            <div className="card-buttons">
              <Link 
                  href={`/requirements/${country.slug}`} 
                  className="global-btn card-btn btn-requirement"
                  // 4. STOP PROPAGATION TOMBOL
                  onClick={(e) => e.stopPropagation()} 
              >
                  Persyaratan
              </Link>
              <Link
                href={`/${country.slug}/packages`}
                className="card-btn btn-booking"
                // 5. STOP PROPAGATION TOMBOL
                onClick={(e) => e.stopPropagation()}
              >
                Booking
                <div>
                  <i className="fa-solid fa-arrow-right"></i>
                </div>
              </Link>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default function ServiceList() {
  const [activeView, setActiveView] = useState("individu");
  const [countries, setCountries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchCountries = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API_URL}/api/countries`);
        if (!res.ok) throw new Error("Could not fetch countries data.");
        const data = await res.json();
        setCountries(data);
      } catch (err) {
        setError(err.message);
        console.error("Error fetching countries:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCountries();
  }, []);

  const filteredCountries = countries.filter((country) =>
    country.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <section id="hero-service-section">
        <div className="container">
          <div className="hero-service-ctn">
            <h2 className="section-title">
              Keliling Dunia Nggak Perlu Repot Karena Ada MasterVisa
            </h2>
            <SearchBar
              value={searchQuery}
              onSearch={(val) => setSearchQuery(val)}
            />
          </div>
        </div>
      </section>

      <section id="service-list-section" className="section">
        <div className="container">
          <div className="view-toggle">
            <span
              className={activeView === "individu" ? "active" : ""}
              onClick={() => setActiveView("individu")}
            >
              Individu
            </span>
            <label className="switch">
              <input
                type="checkbox"
                onChange={() =>
                  setActiveView(
                    activeView === "individu" ? "corporate" : "individu"
                  )
                }
                checked={activeView === "corporate"}
              />
              <span className="slider"></span>
            </label>
            <span
              className={activeView === "corporate" ? "active" : ""}
              onClick={() => setActiveView("corporate")}
            >
              Corporate
            </span>
          </div>

          <div className="view-content">
            {activeView === "individu" ? (
              <IndividuView
                countries={filteredCountries}
                isLoading={isLoading}
                error={error}
              />
            ) : (
              <CorporateView countries={countries} />
            )}
          </div>
        </div>
      </section>

      <CtaSection />
    </>
  );
}