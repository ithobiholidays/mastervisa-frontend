"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import "./styles/countries.scss";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://be.mastervisaku.com";

// ICON BACK
import { IoArrowBack } from "react-icons/io5";

// ICON ADD
import { IoMdAdd } from "react-icons/io";

// Load TinyMCE Editor
const Editor = dynamic(
  () => import("@tinymce/tinymce-react").then((m) => m.Editor),
  { ssr: false }
);

// State awal untuk Negara
const initialCountryState = {
  id: null,
  name: "",
  slug: "",
  description: "",
  featuredImage: "",
  requirementFile: "",
};

const initialPackageState = {
  id: null,
  title: "",
  description: "",
  weServe: '{\n  "services": []\n}',
  price1: 0,
  price2: 0,
  price3_6: 0,
  price7plus: 0,
};

const createSlug = (text) => {
  if (!text) return "";
  return text
    .toLowerCase()
    .replace(/ /g, "-")
    .replace(/[^\w-]+/g, "");
};

const formatRupiah = (number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(number);
};

export default function ManageCountriesPage() {
  const [countries, setCountries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isCountryModalOpen, setIsCountryModalOpen] = useState(false);
  const [isEditingCountry, setIsEditingCountry] = useState(false);
  const [currentCountry, setCurrentCountry] = useState(initialCountryState);

  // State File Upload
  const [imageFile, setImageFile] = useState(null);
  const [docFile, setDocFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  // TinyMCE Editor Reference
  const editorRef = useRef(null);

  const [isPackageListModalOpen, setIsPackageListModalOpen] = useState(false);
  const [selectedCountryForPackages, setSelectedCountryForPackages] =
    useState(null);
  const [packages, setPackages] = useState([]);
  const [isLoadingPackages, setIsLoadingPackages] = useState(false);
  const [isPackageFormModalOpen, setIsPackageFormModalOpen] = useState(false);
  const [isEditingPackage, setIsEditingPackage] = useState(false);
  const [currentPackage, setCurrentPackage] = useState(initialPackageState);

  useEffect(() => {
    fetchCountries();
  }, []);

  const fetchCountries = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/countries`);
      if (!res.ok) throw new Error("Failed to fetch countries");
      const data = await res.json();
      setCountries(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenCountryModal = (country = null) => {
    setImageFile(null);
    setDocFile(null);

    if (country) {
      setIsEditingCountry(true);
      setCurrentCountry({
        ...country,
        slug: country.slug || createSlug(country.name),
        requirementFile: country.requirementFile || "",
      });
    } else {
      setIsEditingCountry(false);
      setCurrentCountry(initialCountryState);
    }
    setIsCountryModalOpen(true);
  };

  const handleCloseCountryModal = () => {
    setIsCountryModalOpen(false);
    // Reset editor ref saat modal close
    if (editorRef.current) {
      editorRef.current = null;
    }
  };

  const handleCountryInputChange = (e) => {
    const { name, value } = e.target;
    if (name === "name") {
      setCurrentCountry({
        ...currentCountry,
        name: value,
        slug: createSlug(value),
      });
    } else {
      setCurrentCountry({ ...currentCountry, [name]: value });
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) setImageFile(e.target.files[0]);
  };

  const handleSaveCountry = async () => {
    let imageUrl = currentCountry.featuredImage;
    let docUrl = currentCountry.requirementFile;

    // Get description dari TinyMCE Editor
    let description = currentCountry.description;
    if (editorRef.current) {
      description = editorRef.current.getContent();
    }

    setIsUploading(true);

    try {
      // 1. UPLOAD GAMBAR (Jika Ada)
      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);
        if (isEditingCountry && currentCountry.featuredImage) {
          formData.append("oldFileUrl", currentCountry.featuredImage);
        }

        const uploadRes = await fetch(`${API_URL}/api/upload/country`, {
          method: "POST",
          body: formData,
        });

        if (!uploadRes.ok) throw new Error("Image upload failed");
        const uploadData = await uploadRes.json();
        imageUrl = uploadData.url;
      }

      // 2. UPLOAD DOKUMEN (Jika Ada)
      if (docFile) {
        const docFormData = new FormData();
        docFormData.append("file", docFile);
        if (isEditingCountry && currentCountry.requirementFile) {
          docFormData.append("oldFileUrl", currentCountry.requirementFile);
        }

        const docRes = await fetch(`${API_URL}/api/upload/docs`, {
          method: "POST",
          body: docFormData,
        });

        if (!docRes.ok) throw new Error("Document upload failed");
        const docData = await docRes.json();
        docUrl = docData.url;
      }

      // 3. SIMPAN DATA NEGARA
      const countryData = {
        ...currentCountry,
        description: description, // Ambil dari TinyMCE
        featuredImage: imageUrl,
        requirementFile: docUrl,
      };

      const method = isEditingCountry ? "PUT" : "POST";
      const url = isEditingCountry
        ? `${API_URL}/api/countries/${countryData.id}`
        : `${API_URL}/api/countries`;

      const saveRes = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(countryData),
      });

      if (!saveRes.ok) {
        const errorData = await saveRes.json();
        throw new Error(errorData.message || "Failed to save country");
      }

      handleCloseCountryModal();
      fetchCountries();
    } catch (err) {
      alert(`Error: ${err.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteCountry = async (id) => {
    if (confirm("Are you sure you want to delete this country?")) {
      try {
        await fetch(`${API_URL}/api/countries/${id}`, { method: "DELETE" });
        fetchCountries();
      } catch (err) {
        alert("Failed to delete country.");
      }
    }
  };

  // Package Manager Functions (sama seperti sebelumnya)
  const handleOpenPackageManager = async (country) => {
    setSelectedCountryForPackages(country);
    setIsPackageListModalOpen(true);
    setIsLoadingPackages(true);
    try {
      const res = await fetch(`${API_URL}/api/packages/country/${country.id}`);
      if (!res.ok) throw new Error("Failed to load packages");
      const data = await res.json();
      setPackages(data.packages || []);
    } catch (err) {
      alert(err.message);
    } finally {
      setIsLoadingPackages(false);
    }
  };

  const handleClosePackageManager = () => setIsPackageListModalOpen(false);

  const handleOpenPackageForm = (pkg = null) => {
    if (pkg) {
      setIsEditingPackage(true);
      setCurrentPackage({
        ...pkg,
        weServe: JSON.stringify(pkg.weServe, null, 2),
      });
    } else {
      setIsEditingPackage(false);
      setCurrentPackage(initialPackageState);
    }
    setIsPackageFormModalOpen(true);
  };

  const handleClosePackageForm = () => setIsPackageFormModalOpen(false);

  const handlePackageInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentPackage({ ...currentPackage, [name]: value });
  };

  const handleSavePackage = async () => {
    if (!currentPackage.title) return alert("Title required");
    let packageData = { ...currentPackage };
    try {
      packageData.weServe = JSON.parse(packageData.weServe);
    } catch (e) {
      return alert("Invalid JSON");
    }
    const method = isEditingPackage ? "PUT" : "POST";
    const url = isEditingPackage
      ? `${API_URL}/api/packages/${packageData.id}`
      : `${API_URL}/api/packages`;
    if (!isEditingPackage) {
      if (!selectedCountryForPackages?.id)
        return alert("Error: Country not selected");
      packageData.countryId = selectedCountryForPackages.id;
    }
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(packageData),
      });
      if (!res.ok) throw new Error("Failed to save package");
      handleClosePackageForm();
      handleOpenPackageManager(selectedCountryForPackages);
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleDeletePackage = async (id) => {
    if (confirm("Delete package?")) {
      await fetch(`${API_URL}/api/packages/${id}`, { method: "DELETE" });
      handleOpenPackageManager(selectedCountryForPackages);
    }
  };

  if (isLoading) return <div className="loading-state">Loading...</div>;
  if (error) return <div className="error-state">Error: {error}</div>;

  return (
    <div className="crud-container">
      <Link href="/admin/dashboard" className="btn-back">
        <IoArrowBack />
        <span>Back to Dashboard</span>
      </Link>
      <div className="crud-header">
        <h2 className="section-title">Manage Countries</h2>
        <button
          className="btn-primary"
          onClick={() => handleOpenCountryModal()}
        >
          <IoMdAdd />
          Add New Country
        </button>
      </div>
      <table className="crud-table">
        <thead>
          <tr>
            <th>Image</th>
            <th>Name</th>
            <th>Slug</th>
            <th>Doc</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {countries.map((country) => (
            <tr key={country.id}>
              <td data-label="Image">
                {country.featuredImage ? (
                  <img src={country.featuredImage} alt={country.name} />
                ) : (
                  <span>No Image</span>
                )}
              </td>
              <td data-label="Name">{country.name}</td>
              <td data-label="Slug">{country.slug}</td>
              <td data-label="Doc">
                {country.requirementFile ? (
                  <a
                    href={country.requirementFile}
                    target="_blank"
                    style={{
                      color: "blue",
                      textDecoration: "underline",
                      fontSize: "0.8rem",
                    }}
                  >
                    View PDF
                  </a>
                ) : (
                  <span style={{ color: "#999", fontSize: "0.8rem" }}>-</span>
                )}
              </td>
              <td data-label="Actions" className="actions">
                <button
                  className="btn-edit"
                  onClick={() => handleOpenCountryModal(country)}
                >
                  Edit
                </button>
                <button
                  className="btn-delete"
                  onClick={() => handleDeleteCountry(country.id)}
                >
                  Delete
                </button>
                <button
                  className="btn-manage"
                  onClick={() => handleOpenPackageManager(country)}
                >
                  Packages
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* MODAL 1: FORM CRUD NEGARA DENGAN TINYMCE */}
      {isCountryModalOpen && (
        <div className="modal-overlay" onClick={handleCloseCountryModal}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <h2>{isEditingCountry ? "Edit Country" : "Add New Country"}</h2>
            
            <div className="form-group">
              <label htmlFor="name">Country Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={currentCountry.name}
                onChange={handleCountryInputChange}
              />
            </div>

            <div className="form-group">
              <label>Slug (auto-generated)</label>
              <input
                type="text"
                name="slug"
                value={currentCountry.slug}
                readOnly
                style={{ backgroundColor: "#f3f4f6", color: "#6b7280" }}
              />
            </div>

            {/* DESCRIPTION DENGAN TINYMCE */}
            <div className="form-group">
              <label htmlFor="description">Description</label>
              <Editor
                apiKey="x8xghgpenol95jtgpaxe49f2aamjznnayc6bihzwssm7blg2"
                onInit={(_, editor) => (editorRef.current = editor)}
                initialValue={currentCountry.description || ""}
                init={{
                  height: 400,
                  menubar: true,
                  plugins:
                    "advlist autolink lists link image charmap preview anchor searchreplace visualblocks code fullscreen insertdatetime media table help wordcount",
                  toolbar:
                    "undo redo | blocks | bold italic | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | image link | removeformat",
                  content_style:
                    "body { font-family: Arial, sans-serif; font-size: 14px; }",
                }}
              />
            </div>

            {/* UPLOAD IMAGE */}
            <div className="form-group image-upload-group">
              <label>Featured Image</label>
              {isEditingCountry && currentCountry.featuredImage && (
                <div className="image-preview-container">
                  <img
                    src={currentCountry.featuredImage}
                    alt="Current Preview"
                  />
                </div>
              )}
              <input type="file" accept="image/*" onChange={handleFileChange} />
            </div>

            {/* UPLOAD DOKUMEN */}
            <div className="form-group image-upload-group">
              <label>File Persyaratan (PDF/Word)</label>
              {isEditingCountry && currentCountry.requirementFile && (
                <div style={{ marginBottom: "8px", fontSize: "0.9rem" }}>
                  ?? File tersimpan:{" "}
                  <a
                    href={currentCountry.requirementFile}
                    target="_blank"
                    style={{ color: "blue", marginLeft: "5px" }}
                  >
                    Lihat File
                  </a>
                </div>
              )}
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => setDocFile(e.target.files[0])}
              />
              <small
                style={{ display: "block", marginTop: "5px", color: "#666" }}
              >
                Format: PDF, DOC, DOCX. Maks 10MB.
              </small>
            </div>

            <div className="modal-actions">
              <button
                className="btn btn-secondary"
                onClick={handleCloseCountryModal}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleSaveCountry}
                disabled={isUploading}
              >
                {isUploading ? "Uploading..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: PACKAGE LIST (SAMA SEPERTI SEBELUMNYA) */}
      {isPackageListModalOpen && (
        <div className="modal-overlay" onClick={handleClosePackageManager}>
          <div
            className="modal-content large"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="package-modal-header">
              <h2>
                Packages for:{" "}
                <strong>{selectedCountryForPackages?.name}</strong>
              </h2>
              <button
                className="btn-primary"
                onClick={() => handleOpenPackageForm()}
              >
                <IoMdAdd /> Add New Package
              </button>
            </div>
            {isLoadingPackages ? (
              <div className="loading-state">Loading...</div>
            ) : packages.length > 0 ? (
              <table className="crud-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Price (1 Person)</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {packages.map((pkg) => (
                    <tr key={pkg.id}>
                      <td data-label="Title">{pkg.title}</td>
                      <td data-label="Price">{formatRupiah(pkg.price1)}</td>
                      <td data-label="Actions" className="actions">
                        <button
                          className="btn-edit"
                          onClick={() => handleOpenPackageForm(pkg)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn-delete"
                          onClick={() => handleDeletePackage(pkg.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p style={{ padding: "2rem", textAlign: "center" }}>
                No packages found.
              </p>
            )}
            <div className="modal-actions">
              <button
                className="btn btn-secondary"
                onClick={handleClosePackageManager}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: PACKAGE FORM (SAMA SEPERTI SEBELUMNYA) */}
      {isPackageFormModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{isEditingPackage ? "Edit Package" : "Add New Package"}</h2>
            <div className="form-group">
              <label>Title</label>
              <input
                type="text"
                name="title"
                value={currentPackage.title}
                onChange={handlePackageInputChange}
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                name="description"
                value={currentPackage.description}
                onChange={handlePackageInputChange}
              ></textarea>
            </div>
            <div className="form-group">
              <label>We Serve (JSON)</label>
              <textarea
                name="weServe"
                value={currentPackage.weServe}
                onChange={handlePackageInputChange}
                rows={5}
              ></textarea>
            </div>
            <div className="form-group">
              <label>Price (1 Person)</label>
              <input
                type="number"
                name="price1"
                value={currentPackage.price1}
                onChange={handlePackageInputChange}
              />
            </div>
            <div className="form-group">
              <label>Price (2 People)</label>
              <input
                type="number"
                name="price2"
                value={currentPackage.price2}
                onChange={handlePackageInputChange}
              />
            </div>
            <div className="form-group">
              <label>Price (3-6 People)</label>
              <input
                type="number"
                name="price3_6"
                value={currentPackage.price3_6}
                onChange={handlePackageInputChange}
              />
            </div>
            <div className="form-group">
              <label>Price (7+ People)</label>
              <input
                type="number"
                name="price7plus"
                value={currentPackage.price7plus}
                onChange={handlePackageInputChange}
              />
            </div>
            <div className="modal-actions">
              <button
                className="btn btn-secondary"
                onClick={handleClosePackageForm}
              >
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleSavePackage}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}