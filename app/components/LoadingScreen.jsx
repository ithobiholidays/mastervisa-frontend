"use client";

import { useEffect, useState } from "react";
import "./loading.scss";

export default function LoadingScreen() {
  const [hide, setHide] = useState(false);

  useEffect(() => {
    // Matikan scroll saat loading
    document.body.style.overflow = "hidden";

    const onPageLoad = () => {
      setTimeout(() => {
        setHide(true);
        // Kembalikan scroll setelah animasi fade-out
        setTimeout(() => {
          document.body.style.overflow = "visible";
        }, 600);
      }, 800);
    };

    if (document.readyState === "complete") {
      onPageLoad();
    } else {
      window.addEventListener("load", onPageLoad);
    }

    return () => window.removeEventListener("load", onPageLoad);
  }, []);

  return (
    <div className={`loader-wrapper ${hide ? "hide" : ""}`}>
      <div className="orb-loader">
        <div className="ring"></div>
        <div className="orb orb1"></div>
        <div className="orb orb2"></div>
      </div>

      <p className="loading-text">Please wait...</p>
    </div>
  );
}