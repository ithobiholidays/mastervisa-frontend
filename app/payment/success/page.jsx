// frontend/app/payment/success/page.jsx

"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import "./success-page.scss"; // Kita akan buat file styling ini

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://be.mastervisaku.com";

const formatRupiah = (number) => {
  if (typeof number !== "number") return "Rp 0";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(number);
};

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!orderId) {
      setError("Order ID tidak ditemukan.");
      setIsLoading(false);
      return;
    }

    const fetchOrder = async () => {
      try {
        const res = await fetch(
          `${API_URL}/api/orders/by-external-id/${orderId}`
        );
        if (!res.ok) {
          throw new Error("Gagal memuat detail pesanan.");
        }
        const data = await res.json();
        setOrder(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  if (isLoading) {
    return <div className="status-message">Memuat detail pesanan Anda...</div>;
  }

  if (error) {
    return <div className="status-message error">Error: {error}</div>;
  }

  if (!order) {
    return <div className="status-message error">Pesanan tidak ditemukan.</div>;
  }

  return (
    <div className="success-container">
      <div className="icon-success">✓</div>
      <h1>Pembayaran Berhasil!</h1>
      <p className="subtitle">
        Terima kasih, {order.customerName}. Pesanan Anda telah kami terima.
      </p>
      <div className="order-summary">
        <h2>Rincian Pesanan</h2>
        <div className="summary-item">
          <span>ID Pesanan:</span>
          <span>{order.externalId}</span>
        </div>
        <div className="summary-item">
          <span>Negara Tujuan:</span>
          <span>{order.countryName}</span>
        </div>
        <div className="summary-item">
          <span>Paket Visa:</span>
          <span>{order.packageTitle}</span>
        </div>
        <div className="summary-item">
          <span>Jumlah Pendaftar:</span>
          <span>{order.personCount} orang</span>
        </div>
        <div className="summary-item total">
          <span>Total DP Dibayar:</span>
          <span>{formatRupiah(order.totalAmount)}</span>
        </div>
      </div>
      <p className="next-step">
        Tim kami akan segera menghubungi Anda melalui WhatsApp di nomor{" "}
        <strong>{order.customerPhone}</strong> untuk langkah selanjutnya.
      </p>
      <Link href="/" className="back-to-home">
        Kembali ke Beranda
      </Link>
    </div>
  );
}

export default function SuccessPage() {
  return (
    // Suspense diperlukan karena useSearchParams membaca data saat render
    <Suspense fallback={<div className="status-message">Loading...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
