import { useState } from 'react'
import '../styles/Home.css'
import { useNavigate } from 'react-router-dom'

/* ---------- Иконки (SVG, цвет берут из currentColor) ---------- */
const Icon = {
  chevron: (
    <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true">
      <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.2"
            strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  bell: (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path d="M12 3a6 6 0 0 0-6 6v3.5L4.5 16h15L18 12.5V9a6 6 0 0 0-6-6z" fill="currentColor" />
      <path d="M9.5 18a2.5 2.5 0 0 0 5 0" fill="currentColor" />
    </svg>
  ),
  search: (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  qr: (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="3" width="7" height="7" rx="2" />
        <rect x="14" y="3" width="7" height="7" rx="2" />
        <rect x="3" y="14" width="7" height="7" rx="2" />
      </g>
      <g fill="currentColor">
        <rect x="14" y="14" width="3" height="3" rx="0.8" />
        <rect x="18" y="18" width="3" height="3" rx="0.8" />
        <rect x="18" y="14" width="3" height="2" rx="0.8" />
        <rect x="14" y="19" width="2" height="2" rx="0.8" />
      </g>
    </svg>
  ),
  camera: (
    <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
      <path d="M4 8h3l1.5-2.5h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"
            fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="12" cy="13" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  ),
  idCard: (
    <svg viewBox="0 0 96 64" width="96" height="64" aria-hidden="true">
      <rect x="10" y="6" width="80" height="54" rx="8" fill="#DCEBFA" transform="rotate(-8 50 33)" />
      <g transform="rotate(-8 50 33)">
        <circle cx="34" cy="26" r="7" fill="#F2B98A" />
        <path d="M22 46c0-8 6-12 12-12s12 4 12 12z" fill="#F0A24E" />
        <rect x="54" y="22" width="26" height="4" rx="2" fill="#5B6B85" />
        <rect x="54" y="31" width="26" height="4" rx="2" fill="#5B6B85" />
        <rect x="54" y="40" width="18" height="4" rx="2" fill="#5B6B85" />
      </g>
    </svg>
  ),
  pin: (
    <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
      <path d="M6 34l10-6 8 4 10-5 8 4-10 9-8-3-10 4z" fill="#BFD8F3" />
      <path d="M24 6a10 10 0 0 0-10 10c0 8 10 18 10 18s10-10 10-18A10 10 0 0 0 24 6z" fill="#F0605A" />
      <circle cx="24" cy="16" r="4" fill="#fff" />
    </svg>
  ),
  tiles: (
    <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
      <rect x="6" y="6" width="17" height="17" rx="5" fill="#9B6BE3" />
      <rect x="25" y="6" width="17" height="17" rx="5" fill="#4FC3A1" />
      <rect x="6" y="25" width="17" height="17" rx="5" fill="#F06C9B" />
      <rect x="25" y="25" width="17" height="17" rx="5" fill="#F5B94A" />
    </svg>
  ),
  house: (
    <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
      <rect x="24" y="8" width="16" height="22" rx="3" fill="#DCEBFA" />
      <path d="M8 24l12-10 12 10v16H8z" fill="#9CC7EF" />
      <path d="M6 25l14-12 14 12" fill="none" stroke="#4A8FD8" strokeWidth="3" strokeLinecap="round" />
      <rect x="16" y="30" width="8" height="10" rx="1.5" fill="#fff" />
    </svg>
  ),
  car: (
    <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
      <rect x="24" y="6" width="16" height="20" rx="3" fill="#DCEBFA" />
      <path d="M8 30l4-9h20l4 9v8H8z" fill="#5FB6EC" />
      <rect x="15" y="23" width="14" height="6" rx="1.5" fill="#E6F4FD" />
      <circle cx="15" cy="38" r="4" fill="#2F3E57" />
      <circle cx="31" cy="38" r="4" fill="#2F3E57" />
    </svg>
  ),
  navHome: (
    <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
      <path d="M4 10.5L12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z" fill="currentColor" />
    </svg>
  ),
  navDocs: (
    <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
      <rect x="4.5" y="3.5" width="15" height="17" rx="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8.5 10h7M8.5 14h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
  navServices: (
    <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.6">
        <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
        <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
      </g>
    </svg>
  ),
  navProfile: (
    <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="10" r="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M6.5 18.2c1.2-2.2 3.2-3.2 5.5-3.2s4.3 1 5.5 3.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  ),
}

const SITUATIONS = [
  { title: 'Смена прописки', count: '4 услуг', icon: Icon.pin },
  { title: 'Услуги ЦОН', count: '14 услуг', icon: Icon.tiles },
  { title: 'Покупка жилья', count: '8 услуг', icon: Icon.house },
  { title: 'Покупка авто', count: '12 услуг', icon: Icon.car },
]

const TABS = [
  { id: 'home', label: 'Главная', icon: Icon.navHome },
  { id: 'docs', label: 'Документы', icon: Icon.navDocs },
  { id: 'services', label: 'Услуги', icon: Icon.navServices },
  { id: 'profile', label: 'Профиль', icon: Icon.navProfile },
]

export default function Home({ user }) {
  const [activeTab, setActiveTab] = useState('home')
  const navigate = useNavigate()

  // «Фамилия И.» — как в шапке приложения
  const displayName = user.surname
    ? `${user.surname}${user.name ? ` ${user.name.charAt(0)}.` : ''}`
    : user.name

  function handleTab(id) {
    setActiveTab(id)
    if (id === 'profile') navigate('/profile')
  }

  return (
    <div className="app-container">
      <main className="main-content">

        {/* Шапка */}
        <header className="home-header">
          <div className="user-info">
            <span className="user-name">{displayName}</span>
            <span className="user-chevron">{Icon.chevron}</span>
          </div>
          <div className="header-actions">
            <button type="button" className="header-btn bell-btn" aria-label="Уведомления">
              {Icon.bell}
              <span className="badge">2</span>
            </button>
            <button type="button" className="header-btn help-btn" aria-label="Помощь">?</button>
          </div>
        </header>

        {/* Баннеры: картинки лежат в public/banners */}
        <section className="banners-scroll">
          <div className="banner">
            <img src="/banners/banner1.jpg" alt="Обращение к президенту" className="banner-img" draggable={false} />
          </div>
          <div className="banner">
            <img src="/banners/banner2.jpg" alt="Поддержка кандидатов в президенты" className="banner-img" draggable={false} />
          </div>
          <div className="banner">
            <img src="/banners/banner3.jpg" alt="Остерегайтесь мошенников" className="banner-img" draggable={false} />
          </div>
        </section>

        {/* Поиск */}
        <div className="search-bar">
          <span className="search-icon">{Icon.search}</span>
          <span className="search-placeholder">Поиск услуг</span>
          <span className="qr-icon">{Icon.qr}</span>
        </div>

        {/* Мои штрафы */}
        <div className="action-banner">
          <div className="action-left">
            <span className="action-icon">{Icon.camera}</span>
            <span className="action-title">Мои штрафы</span>
          </div>
          <span className="action-chevron">{Icon.chevron}</span>
        </div>

        {/* Мои документы */}
        <section className="section-block">
          <h2 className="section-title">Мои документы</h2>

          <div className="documents-grid">
            <div className="doc-card id-card" onClick={() => navigate('/IDcart')}>
              <span className="doc-name">ID-карта</span>
              <span className="doc-visual">{Icon.idCard}</span>
            </div>

            <div className="doc-card all-docs-card">
              <span className="doc-link-text">Посмотреть<br />все</span>
              <span className="doc-chevron">{Icon.chevron}</span>
            </div>
          </div>

          <div className="all-docs-link">
            <span>Все документы</span>
            <span className="doc-chevron">{Icon.chevron}</span>
          </div>
        </section>

        {/* Жизненные ситуации */}
        <section className="section-block">
          <div className="section-header-row">
            <h2 className="section-title">Жизненные ситуации</h2>
            <span className="help-icon-small">?</span>
          </div>

          <div className="situations-grid">
            {SITUATIONS.map((s) => (
              <div className="situation-card" key={s.title}>
                <div className="sit-icon">{s.icon}</div>
                <span className="sit-title">{s.title}</span>
                {s.count && <span className="sit-count">{s.count}</span>}
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Нижнее меню */}
      <nav className="bottom-nav">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`nav-item ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => handleTab(t.id)}
          >
            <span className="nav-icon">{t.icon}</span>
            <span className="nav-label">{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
