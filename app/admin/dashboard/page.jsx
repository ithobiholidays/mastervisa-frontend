"use client";
import { useState } from "react";
import Link from "next/link";
import "./styles/dashboard.scss";

// ICON LOGOUT
import { MdLogout } from "react-icons/md";

// ICON MENU
import { IoMdGlobe } from "react-icons/io"; // Icon untuk Country
import { FaPenNib } from "react-icons/fa"; // ?? Icon untuk Blog
import { BiCategory } from "react-icons/bi";


export default function AdminDashboard() {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      const res = await fetch(
        `${
          process.env.NEXT_PUBLIC_API_URL || "https://be.mastervisaku.com"
        }/api/admin/logout`,
        { method: "POST", credentials: "include" }
      );
      if (!res.ok) throw new Error("Logout failed.");
      window.location.href = "/admin/login";
    } catch (err) {
      alert(err.message);
      setIsLoggingOut(false);
    }
  };

  return (
    <section id="dashboard-section" className="section">
      <div className="container">
        <div className="dashboard-content">
          {/* HEADER DASHBOARD */}
          <div className="row-1">
            <h2 className="section-title">Halo, Admin!</h2>
            <button
              className="btn-logout"
              onClick={handleLogout}
              disabled={isLoggingOut}
            >
              {isLoggingOut ? "Logging out..." : "Logout"}
              <MdLogout />
            </button>
          </div>

          {/* MENU CARD GRID */}
          <div className="row-2">
            {/* 1. MANAGE COUNTRIES */}
            <Link href="/admin/dashboard/countries">
              <div className="card">
                <IoMdGlobe />
                <h3>Manage Countries</h3>
                <p>
                  Add, edit, or delete supported countries for visa
                  applications.
                </p>
              </div>
            </Link>

            {/* 2. MANAGE BLOG (BARU) */}
            <Link href="/admin/dashboard/blogposts">
              <div className="card blog">
                <FaPenNib />
                <h3>Manage Blog</h3>
                <p>Create, edit, and manage travel articles and insights.</p>
              </div>
            </Link>
      
            {/* 3. MANAGE BLOG CATEGORIES (BARU) */}
            <Link href="/admin/dashboard/blog-categories">
              <div className="card">
                <BiCategory />
                <h3>Manage Blog Categories</h3>
                <p>Organize and maintain topic categories to keep your blog content structured.</p>
              </div>
            </Link>
       
          </div>
        </div>
      </div>
    </section>
  );
}