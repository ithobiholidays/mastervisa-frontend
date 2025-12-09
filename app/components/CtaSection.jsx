import "../styles/cta-section.scss";

export default function CtaSection() {
  return (
    // CTA SECTION
    <section id="cta-section" className="section">
      <div className="container">
        <div className="cta-content">
          <h2 className="section-title cta-title">
            Mulai Pengajuan dan Segera Dapatkan Visa Anda!
          </h2>
          <div className="buttons-wrapper">
            <a href="/service-list" className="cta-btn global-btn">
              List Negara
            </a>
            <a href="https://wa.me/6285925000659?text=Halo%20Admin%20Mastervisaku,%20saya%20ingin%20menanyakan%20beberapa%20informasi%20terkait%20layanan%20Anda." className="cta-btn solid-btn global-btn" target="__blank">
              Konsultasi Gratis
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
