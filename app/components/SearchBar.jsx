import "../styles/search-bar.scss";

// Terima props "onSearch" dari parent (Home)
export default function SearchBar({ onSearch }) {
  return (
    <div className="search-bar">
      <input
        type="text"
        placeholder="Cari negara tujuan Anda"
        // Setiap kali mengetik (keyup/change), kirim value ke parent
        onChange={(e) => onSearch(e.target.value)}
      />
      <button>
        <i className="fa-solid fa-magnifying-glass"></i>
      </button>
    </div>
  );
}