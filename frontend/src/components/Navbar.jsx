import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import './Navbar.css';
import logo from '../assets/logo.jpeg'; // change to your real logo path

const labels = {
  en: { home: 'Home', about: 'About Us', academics: 'Academics', admission: 'Admission', life: 'Student Life', news: 'News & Events', contact: 'Contact', join: 'Join Us', login: 'Login', lang: 'Language' },
  fr: { home: 'Accueil', about: 'À propos', academics: 'Académique', admission: 'Admission', life: 'Vie étudiante', news: 'Actualités', contact: 'Contact', join: 'Nous rejoindre', login: 'Connexion', lang: 'Langue' },
  rw: { home: 'Ahabanza', about: 'Abo turi bo', academics: 'Amashami', admission: 'Kwiyandikisha', life: 'Ubuzima bw’abanyeshuri', news: 'Amakuru', contact: 'Twandikire', join: 'Iyandikishe', login: 'Injira', lang: 'Ururimi' },
};

const links = [
  ['home', '/'],
  ['about', '/about'],
  ['academics', '/academics'],
  ['admission', '/admission'],
  ['life', '/students'],
  ['news', '/events'],
  ['contact', '/contact'],
];

export default function Navbar() {
  const { lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const t = labels[lang];

  return (
    <header className="site-nav">
      <Link to="/" className="site-nav-brand" onClick={() => setOpen(false)}>
        <img src={logo} alt="" />
        <span>G S Kiziguro TSS</span>
      </Link>

      <button
        type="button"
        className="site-nav-toggle"
        aria-expanded={open}
        aria-controls="site-nav-menu"
        onClick={() => setOpen(!open)}
      >
        {open ? '×' : '☰'}
      </button>

      <nav id="site-nav-menu" className={open ? 'open' : ''} aria-label="Main">
        {links.map(([key, to]) => (
          <NavLink key={key} to={to} end={to === '/'} onClick={() => setOpen(false)}>
            {t[key]}
          </NavLink>
        ))}
        <Link to="/admission" className="site-nav-join" onClick={() => setOpen(false)}>{t.join}</Link>
        <Link to="/login" className="site-nav-login" onClick={() => setOpen(false)}>{t.login}</Link>
        <label>
          <span className="sr-only">{t.lang}</span>
          <select value={lang} onChange={(e) => setLang(e.target.value)}>
            <option value="en">English</option>
            <option value="fr">Français</option>
            <option value="rw">Kinyarwanda</option>
          </select>
        </label>
      </nav>
    </header>
  );
}
