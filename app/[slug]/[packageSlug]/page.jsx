"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import CtaSection from "../../components/CtaSection";
import "./detail-page.scss";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://be.mastervisaku.com";

// --- ICON IMPORTS ---
import { IoArrowBack, IoCheckmarkOutline, IoClose, IoLogoWhatsapp } from "react-icons/io5";

// --- Helper Functions ---
const formatRupiah = (number) => {
  if (typeof number !== "number") return "Rp 0";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(number);
};

export default function PackageDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { slug: countrySlug, packageSlug } = params;

  // --- States untuk Data Halaman ---
  const [packageData, setPackageData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [personCount, setPersonCount] = useState(1);
  const [checkoutPrice, setCheckoutPrice] = useState(0);

  // --- States untuk Modal dan Form Checkout ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [customerInfo, setCustomerInfo] = useState({
    name: "",
    email: "",
    phone: "",
    departureDate: "",
    returnDate: "",
  });

  // --- useEffects untuk Fetch Data dan Kalkulasi ---
  useEffect(() => {
    if (!countrySlug || !packageSlug) return;
    const fetchPackage = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `${API_URL}/api/packages/${countrySlug}/${packageSlug}`
        );
        if (!res.ok) throw new Error("Package not found.");
        const data = await res.json();
        setPackageData(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPackage();
  }, [countrySlug, packageSlug]);

  // Update harga checkout - SELALU PAKAI PRICE1
  useEffect(() => {
    if (packageData) {
      // HANYA PAKAI price1 untuk semua kalkulasi
      setCheckoutPrice(packageData.price1 * personCount);
    }
  }, [personCount, packageData]);

  // --- Handlers ---
  const handleCountChange = (amount) => {
    setPersonCount((prev) => Math.max(1, prev + amount));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCustomerInfo((prev) => {
      const newInfo = { ...prev, [name]: value };
      if (
        name === "departureDate" &&
        newInfo.returnDate &&
        newInfo.returnDate < value
      ) {
        newInfo.returnDate = "";
      }
      return newInfo;
    });
  };

  // Handler untuk hubungi admin via WhatsApp
  const handleContactAdmin = () => {
    const message = `Halo Admin, saya tertarik dengan paket *${packageData.title}* (${packageData.country.name}) untuk *${personCount} orang*. Mohon info harga spesialnya.`;
    const whatsappUrl = `https://wa.me/6285925000659?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleCheckout = async () => {
    if (
      !customerInfo.name ||
      !customerInfo.email ||
      !customerInfo.phone ||
      !customerInfo.departureDate ||
      !customerInfo.returnDate
    ) {
      alert("Semua field wajib diisi.");
      return;
    }
    setIsProcessing(true);

    try {
      const orderDetails = {
        countryName: packageData.country.name,
        countryId: packageData.countryId,
        packageId: packageData.id,
        packageTitle: packageData.title,
        personCount: personCount,
        totalAmount: checkoutPrice,
        customerName: customerInfo.name,
        customerEmail: customerInfo.email,
        customerPhone: customerInfo.phone,
        departureDate: customerInfo.departureDate,
        returnDate: customerInfo.returnDate,
      };

      const response = await fetch(`${API_URL}/api/orders/create-invoice`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderDetails),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || "Gagal membuat invoice pembayaran.");
      }

      const { invoiceUrl } = await response.json();
      
      // Buka Xendit di tab baru (seperti target="_blank")
      window.open(invoiceUrl, '_blank');
      
      // Tutup modal dan reset form
      setIsModalOpen(false);
      setIsProcessing(false);
      
      // Reset customer info form
      setCustomerInfo({
        name: "",
        email: "",
        phone: "",
        departureDate: "",
        returnDate: "",
      });
      
      // Optional: Reset counter juga
      // setPersonCount(1);
      
    } catch (error) {
      alert(error.message);
      setIsProcessing(false);
    }
  };

  // --- Variabel untuk validasi form ---
  const isFormInvalid =
    !customerInfo.name ||
    !customerInfo.email ||
    !customerInfo.phone ||
    !customerInfo.departureDate ||
    !customerInfo.returnDate;

  // Cek apakah harus tampilkan button "Hubungi Admin"
  // LOGIKA: >2 orang (3+) = hubungi admin
  const showContactAdmin = personCount > 2;

  // --- Render Logic ---
  if (isLoading)
    return (
      <div
        className="loading-state"
        style={{ textAlign: "center", padding: "5rem", fontSize: "1.2rem" }}
      >
        Loading...
      </div>
    );
  if (error)
    return (
      <div
        className="error-state"
        style={{ textAlign: "center", padding: "5rem", color: "red" }}
      >
        Error: {error}
      </div>
    );
  if (!packageData)
    return (
      <div
        className="error-state"
        style={{ textAlign: "center", padding: "5rem" }}
      >
        Package not found.
      </div>
    );

  let services = { services: [] };
  try {
    services =
      typeof packageData.weServe === "string"
        ? JSON.parse(packageData.weServe)
        : packageData.weServe;
  } catch (e) {
    console.error("Failed to parse weServe JSON:", packageData.weServe);
  }

  return (
    <>
      <section id="detail-package-section" className="section high">
        <div className="container">
          <div className="detail-package-content">
            {/* Kolom Kiri - Detail Paket */}
            <div className="col-1">
              <button onClick={() => router.back()} className="back-link">
                <IoArrowBack /> Kembali
              </button>
              <div className="col-1-row-2">
                <span className="country-tag">{packageData.country.name}</span>
                <h3 className="package-title">{packageData.title}</h3>
                <p className="package-description">{packageData.description}</p>
                <ul className="services-list">
                  <p>Kami melayani:</p>
                  {services.services?.map((service, index) => (
                    <li className="service-item" key={index}>
                      <IoCheckmarkOutline />
                      <span>{service}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              {/* PRICING SECTION - HANYA PRICE1 */}
              <div className="col-1-row-3">
                <h4>Pricing</h4>
                <div className="pricing-simple">
                  <div className="price-display">
                    <div className="price-main">
                      <span className="price-label">Harga per orang</span>
                      <span className="price-value">{formatRupiah(packageData.price1)}</span>
                    </div>
                    <p className="price-note">Harga berlaku untuk pemesanan 1-2 orang</p>
                  </div>
                  
                  <div className="bulk-order-info">
                    <p className="bulk-title">
                      <strong>Pemesanan untuk 3 orang atau lebih?</strong>
                    </p>
                    <p className="bulk-description">
                      Dapatkan harga spesial! Hubungi admin kami untuk penawaran terbaik.
                    </p>
                    <button 
                      className="btn-contact-admin-inline"
                      onClick={handleContactAdmin}
                    >
                      <IoLogoWhatsapp /> Hubungi Admin untuk Harga Spesial
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Kolom Kanan - Box Checkout */}
            <div className="col-2">
              <aside className="sidebar">
                <div className="checkout-box">
                  <h4>Berapa banyak orang yang akan mendaftar?</h4>
                  <div className="number-stepper">
                    <button
                      onClick={() => handleCountChange(-1)}
                      disabled={personCount <= 1}
                    >
                      -
                    </button>
                    <input type="text" value={personCount} readOnly />
                    <button onClick={() => handleCountChange(1)}>+</button>
                  </div>
                  
                  {/* Tampilkan subtotal atau info hubungi admin */}
                  {!showContactAdmin ? (
                    <>
                      <div className="subtotal">
                        <p>
                          Total Pembayaran <span>({personCount} orang)</span>
                        </p>
                        <h3>{formatRupiah(checkoutPrice)}</h3>
                      </div>
                      <button
                        className="checkout-btn"
                        onClick={() => setIsModalOpen(true)}
                      >
                        Checkout Sekarang
                      </button>
                    </>
                  ) : (
                    <div className="admin-contact-section">
                      <div className="info-box-admin">
                        <p>
                          Untuk pemesanan <strong>{personCount} orang atau lebih</strong>, silakan hubungi admin untuk mendapatkan harga spesial.
                        </p>
                      </div>
                      <button
                        className="btn-contact-admin"
                        onClick={handleContactAdmin}
                      >
                        <IoLogoWhatsapp /> Hubungi Admin
                      </button>
                    </div>
                  )}
                </div>
              </aside>
            </div>
          </div>
        </div>
      </section>

      {/* Bar checkout khusus untuk mobile */}
      <div className="mobile-checkout-bar">
        <div className="applicant-details">
          <span>Jumlah applicants</span>
          <div className="number-stepper">
            <button
              onClick={() => handleCountChange(-1)}
              disabled={personCount <= 1}
            >
              -
            </button>
            <input type="text" value={personCount} readOnly />
            <button onClick={() => handleCountChange(1)}>+</button>
          </div>
        </div>
        
        {!showContactAdmin ? (
          <button
            className="checkout-btn-mobile"
            onClick={() => setIsModalOpen(true)}
          >
            Checkout - {formatRupiah(checkoutPrice)}
          </button>
        ) : (
          <button
            className="checkout-btn-mobile contact-admin"
            onClick={handleContactAdmin}
          >
            <IoLogoWhatsapp /> Hubungi Admin
          </button>
        )}
      </div>

      {/* --- MODAL/POPUP UNTUK INFO PELANGGAN --- */}
      {/* Modal hanya muncul jika personCount <= 2 */}
      {isModalOpen && !showContactAdmin && (
        <div
          className="modal-overlay"
          onClick={() => !isProcessing && setIsModalOpen(false)}
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button
              className="close-btn"
              onClick={() => !isProcessing && setIsModalOpen(false)}
              disabled={isProcessing}
            >
              <IoClose />
            </button>
            <h2>Masukkan informasi Anda</h2>
            <div className="form-group">
              <label htmlFor="name">Nama</label>
              <input
                type="text"
                id="name"
                name="name"
                placeholder="Masukkan nama Anda"
                value={customerInfo.name}
                onChange={handleInputChange}
              />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                placeholder="contoh@email.com"
                value={customerInfo.email}
                onChange={handleInputChange}
              />
            </div>
            <div className="form-group">
              <label htmlFor="phone">Nomor Telepon</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                placeholder="Contoh: 08123456789"
                value={customerInfo.phone}
                onChange={handleInputChange}
              />
            </div>
            <div className="date-inputs">
              <div className="form-group">
                <label htmlFor="departureDate">Tanggal Keberangkatan</label>
                <input
                  type="date"
                  id="departureDate"
                  name="departureDate"
                  value={customerInfo.departureDate}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label htmlFor="returnDate">Tanggal Kepulangan</label>
                <input
                  type="date"
                  id="returnDate"
                  name="returnDate"
                  value={customerInfo.returnDate}
                  onChange={handleInputChange}
                  min={customerInfo.departureDate}
                  disabled={!customerInfo.departureDate}
                />
              </div>
            </div>
            <div className="info-box">
              <p>
                Setelah mengisi form ini, Anda akan diarahkan ke halaman
                pembayaran. Tim kami akan menghubungi Anda melalui WhatsApp
                untuk memandu proses pengajuan visa setelah pembayaran berhasil.
              </p>
            </div>
            <button
              className="next-step-btn"
              onClick={handleCheckout}
              disabled={isProcessing || isFormInvalid}
            >
              {isProcessing ? "Memproses..." : "Lanjut ke Pembayaran"}
            </button>
          </div>
        </div>
      )}

      <CtaSection />
    </>
  );
}