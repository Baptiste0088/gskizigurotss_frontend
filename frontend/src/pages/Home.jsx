import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import schoolLogo from '../assets/logo.jpeg';
import './Home.css';

const SCHOOL_EMAIL = 'gskiziguro@gmail.com';

/* ---------- EDIT ME: replace with the school's real figures ---------- */
const STATS = [
  { value: '1,000+', key: 'students' },
  { value: '60+', key: 'teachers' },
  { value: '4', key: 'programs' },
  { value: '100%', key: 'practical' },
];

const translations = {
  en: {
    langLabel: 'Language',
    notice: 'Welcome to the official portal of G S Kiziguro TSS!',
    dismiss: 'Dismiss',
    nav: { about: 'About', programs: 'Programs', life: 'Student life', admissions: 'Admissions', news: 'News', contact: 'Contact' },
    schoolSub: 'Technical Secondary School',
    heroTitle: 'Welcome to G S Kiziguro TSS',
    heroSub: 'A technical secondary school preparing young people for work, further study and enterprise through science and technology.',
    motto: ['Unity', 'Discipline', 'Success'],
    mottoLine: 'Science & Technology',
    explorePrograms: 'Explore programs',
    applyNow: 'Apply now',
    stats: { students: 'Students', teachers: 'Teachers & staff', programs: 'Technical programs', practical: 'Hands-on learning' },
    aboutTitle: 'About our school',
    aboutText: 'G S Kiziguro St Agathe TSS combines strong academics with workshop and laboratory practice. Our students leave with certified skills, sound character and the confidence to build careers and businesses in Rwanda and beyond.',
    missionTitle: 'Our mission',
    missionText: 'To give every learner a quality technical education grounded in discipline, teamwork and innovation.',
    visionTitle: 'Our vision',
    visionText: 'To be a leading technical school producing competent, responsible and job-ready graduates.',
    programsTitle: 'Academic programs',
    programsIntro: 'Competence-based training with real workshop time.',
    programs: [
      { name: 'Nursery', desc: 'Early childhood learning and foundational development.' },
      { name: 'Lower Primary', desc: 'Core primary education and essential learning skills.' },
      { name: 'Upper Primary', desc: 'Advanced primary study and preparation for secondary school.' },
      { name: "O'Level", desc: 'Ordinary level secondary education.' },
      { name: 'TSS', desc: 'Software Development and Computer System and Architecture.' },
    ],
    lifeTitle: 'Student life',
    lifeIntro: 'Learning continues after class.',
    life: [
      { name: 'Clubs & innovation', desc: 'Science, coding, entrepreneurship and language clubs.' },
      { name: 'Sports & culture', desc: 'Football, volleyball, music, dance and drama.' },
      { name: 'Community service', desc: 'Umuganda, environment and outreach projects.' },
    ],
    admissionsTitle: 'How to join us',
    admissionsIntro: 'Admission to G S Kiziguro St Agathe TSS follows four steps.',
    steps: [
      { name: 'Check requirements', desc: 'Confirm your grade and program choice.' },
      { name: 'Apply', desc: 'Submit the application through the school office or by email.' },
      { name: 'Document review', desc: 'Provide your results and identification documents.' },
      { name: 'Confirm your place', desc: 'Receive your admission letter and join orientation.' },
    ],
    applyEmail: 'Apply by email',
    newsTitle: 'News & events',
    news: [
      { tag: 'Announcement', name: 'Admissions are open', desc: 'Applications for the new academic year are being received.' },
      { tag: 'Students', name: 'Students showcase technical projects', desc: 'Learners present work from our workshops and labs.' },
      { tag: 'Community', name: 'School and community work together', desc: 'Our students take part in local service activities.' },
    ],
    contactTitle: 'Contact us',
    contactIntro: 'Send us a message and the school office will reply by email.',
    address: 'Kiziguro, Gatsibo District, Eastern Province, Rwanda',
    form: { name: 'Your name', email: 'Your email', message: 'Your message', send: 'Send message' },
    quick: 'Quick links',
    rights: 'All rights reserved.',
    developedBy: 'Website developed by',
  },
  fr: {
    langLabel: 'Langue',
    notice: 'Bienvenue sur le portail officiel de G S Kiziguro TSS !',
    dismiss: 'Fermer',
    nav: { about: 'À propos', programs: 'Programmes', life: 'Vie étudiante', admissions: 'Admissions', news: 'Actualités', contact: 'Contact' },
    schoolSub: 'École secondaire technique',
    heroTitle: 'Bienvenue à G S Kiziguro TSS',
    heroSub: 'Une école secondaire technique qui prépare les jeunes à l’emploi, aux études supérieures et à l’entrepreneuriat par la science et la technologie.',
    motto: ['Unité', 'Discipline', 'Succès'],
    mottoLine: 'Science & Technologie',
    explorePrograms: 'Explorer les programmes',
    applyNow: 'Postuler maintenant',
    stats: { students: 'Élèves', teachers: 'Enseignants et personnel', programs: 'Filières techniques', practical: 'Apprentissage pratique' },
    aboutTitle: 'À propos de notre école',
    aboutText: 'G S Kiziguro St Agathe TSS associe un enseignement solide à la pratique en atelier et en laboratoire. Nos élèves sortent avec des compétences certifiées, un bon caractère et la confiance nécessaire pour bâtir des carrières et des entreprises au Rwanda et ailleurs.',
    missionTitle: 'Notre mission',
    missionText: 'Offrir à chaque élève une formation technique de qualité fondée sur la discipline, le travail d’équipe et l’innovation.',
    visionTitle: 'Notre vision',
    visionText: 'Être une école technique de référence qui forme des diplômés compétents, responsables et prêts à l’emploi.',
    programsTitle: 'Programmes académiques',
    programsIntro: 'Une formation par compétences avec de vraies heures d’atelier.',
    programs: [
      { name: 'Maternelle', desc: 'Apprentissage préscolaire et développement des bases.' },
      { name: 'Cycle primaire inférieur', desc: 'Éducation primaire de base et compétences essentielles.' },
      { name: 'Cycle primaire supérieur', desc: 'Études primaires avancées et préparation au secondaire.' },
      { name: 'Premier cycle secondaire', desc: 'Éducation secondaire du niveau ordinaire.' },
      { name: 'TSS', desc: 'Développement logiciel et systèmes informatiques et architecture.' },
    ],
    lifeTitle: 'Vie étudiante',
    lifeIntro: 'L’apprentissage continue après les cours.',
    life: [
      { name: 'Clubs et innovation', desc: 'Clubs de sciences, de codage, d’entrepreneuriat et de langues.' },
      { name: 'Sport et culture', desc: 'Football, volley-ball, musique, danse et théâtre.' },
      { name: 'Service communautaire', desc: 'Umuganda, environnement et projets de proximité.' },
    ],
    admissionsTitle: 'Comment nous rejoindre',
    admissionsIntro: 'L’admission à G S Kiziguro St Agathe TSS suit quatre étapes.',
    steps: [
      { name: 'Vérifier les conditions', desc: 'Confirmez votre niveau et votre choix de filière.' },
      { name: 'Postuler', desc: 'Déposez votre candidature au secrétariat ou par e-mail.' },
      { name: 'Examen du dossier', desc: 'Fournissez vos résultats et vos pièces d’identité.' },
      { name: 'Confirmer votre place', desc: 'Recevez votre lettre d’admission et participez à l’orientation.' },
    ],
    applyEmail: 'Postuler par e-mail',
    newsTitle: 'Actualités et événements',
    news: [
      { tag: 'Annonce', name: 'Les inscriptions sont ouvertes', desc: 'Les candidatures pour la nouvelle année scolaire sont reçues.' },
      { tag: 'Élèves', name: 'Les élèves présentent leurs projets techniques', desc: 'Les élèves exposent le travail de nos ateliers et laboratoires.' },
      { tag: 'Communauté', name: 'L’école et la communauté travaillent ensemble', desc: 'Nos élèves participent à des activités de service local.' },
    ],
    contactTitle: 'Contactez-nous',
    contactIntro: 'Envoyez-nous un message, le secrétariat répondra par e-mail.',
    address: 'Kiziguro, District de Gatsibo, Province de l’Est, Rwanda',
    form: { name: 'Votre nom', email: 'Votre e-mail', message: 'Votre message', send: 'Envoyer le message' },
    quick: 'Liens rapides',
    rights: 'Tous droits réservés.',
    developedBy: 'Site développé par',
  },
  rw: {
    langLabel: 'Ururimi',
    notice: 'Murakaza neza ku rubuga rwemewe rwa G S Kiziguro TSS!',
    dismiss: 'Funga',
    nav: { about: 'Abo turi bo', programs: 'Amashami', life: 'Ubuzima bw’abanyeshuri', admissions: 'Kwiyandikisha', news: 'Amakuru', contact: 'Twandikire' },
    schoolSub: 'Ishuri ry’Imyuga n’Ubumenyi Ngiro',
    heroTitle: 'Murakaza neza kuri G S Kiziguro TSS',
    heroSub: 'Ishuri ry’imyuga ritegura urubyiruko ku kazi, ku masomo makuru no ku kwihangira umurimo hifashishijwe ubumenyi n’ikoranabuhanga.',
    motto: ['Ubumwe', 'Gukurikiza Amategeko', 'Intsinzi'],
    mottoLine: 'Ubumenyi n’Ikoranabuhanga',
    explorePrograms: 'Reba amashami',
    applyNow: 'Iyandikishe ubu',
    stats: { students: 'Abanyeshuri', teachers: 'Abarimu n’abakozi', programs: 'Amashami y’imyuga', practical: 'Kwiga ukora' },
    aboutTitle: 'Abo turi bo',
    aboutText: 'G S Kiziguro St Agathe TSS ihuza amasomo akomeye no gukora ku mashini no muri laboratwari. Abanyeshuri bacu barangiza bafite ubumenyi bwemewe, imyitwarire myiza n’icyizere cyo kubaka umwuga n’ubucuruzi mu Rwanda no hanze yarwo.',
    missionTitle: 'Inshingano yacu',
    missionText: 'Guha buri munyeshuri uburezi bw’imyuga bufite ireme, bushingiye ku ndangagaciro, ku mikoranire no guhanga udushya.',
    visionTitle: 'Icyerekezo cyacu',
    visionText: 'Kuba ishuri ry’imyuga ritanga abarangije bafite ubushobozi, bazi inshingano kandi biteguye kujya ku isoko ry’umurimo.',
    programsTitle: 'Amashami y’amasomo',
    programsIntro: 'Amasomo ashingiye ku bushobozi, arimo igihe gihagije cyo gukora.',
    programs: [
      { name: 'Nursery', desc: 'Uburezi bw’umwana muto n’iterambere ry’ibanze.' },
      { name: 'Lower Primary', desc: 'Amashuri abanza y’ibanze n’ubumenyi ngiro.' },
      { name: 'Upper Primary', desc: 'Amashuri abanza ateye imbere n’itegura ry’amashuri yisumbuye.' },
      { name: "O'Level", desc: 'Amashuri yisumbuye ku rwego rwa Ordinary Level.' },
      { name: 'TSS', desc: 'Software Development na Computer System and Architecture.' },
    ],
    lifeTitle: 'Ubuzima bw’abanyeshuri',
    lifeIntro: 'Kwiga bikomeza no hanze y’ishuri.',
    life: [
      { name: 'Amakipe n’udushya', desc: 'Amakipe y’ubumenyi, gukora porogaramu, kwihangira umurimo n’indimi.' },
      { name: 'Siporo n’umuco', desc: 'Umupira w’amaguru, volleyball, umuziki, imbyino n’ikinamico.' },
      { name: 'Umuganda n’imibereho', desc: 'Umuganda, kurengera ibidukikije n’ibikorwa byo gufasha abaturage.' },
    ],
    admissionsTitle: 'Uko wadusanga',
    admissionsIntro: 'Kwiyandikisha kuri G S Kiziguro St Agathe TSS bikorwa mu ntambwe enye.',
    steps: [
      { name: 'Reba ibisabwa', desc: 'Emeza umwaka wizemo n’ishami wifuza.' },
      { name: 'Tanga ubusabe', desc: 'Ohereza ubusabe ku biro by’ishuri cyangwa kuri imeri.' },
      { name: 'Gusuzuma ibyangombwa', desc: 'Tanga amanota n’ibyangombwa biranga umwirondoro.' },
      { name: 'Emeza umwanya wawe', desc: 'Akira ibaruwa yo kwemererwa maze witabire ikiganiro cy’intangiriro.' },
    ],
    applyEmail: 'Iyandikishe kuri imeri',
    newsTitle: 'Amakuru n’ibirori',
    news: [
      { tag: 'Itangazo', name: 'Kwiyandikisha byatangiye', desc: 'Ubusabe bw’umwaka w’amashuri mushya burakirwa.' },
      { tag: 'Abanyeshuri', name: 'Abanyeshuri berekana imishinga y’imyuga', desc: 'Abiga berekana ibikorwa bivuye mu mashini no muri laboratwari.' },
      { tag: 'Umuryango', name: 'Ishuri n’abaturage bafatanya', desc: 'Abanyeshuri bacu bitabira ibikorwa by’iterambere ry’abaturage.' },
    ],
    contactTitle: 'Twandikire',
    contactIntro: 'Twohereze ubutumwa, ibiro by’ishuri bizagusubiza kuri imeri.',
    address: 'Kiziguro, Akarere ka Gatsibo, Intara y’Iburasirazuba, u Rwanda',
    form: { name: 'Amazina yawe', email: 'Imeri yawe', message: 'Ubutumwa bwawe', send: 'Ohereza ubutumwa' },
    quick: 'Aho kujya vuba',
    rights: 'Uburenganzira bwose burafitwe.',
    developedBy: 'Urubuga rwakozwe na',
  },
};

const NAV_IDS = ['about', 'programs', 'life', 'admissions', 'news', 'contact'];

export function Home() {
  const { lang } = useLanguage();
  const [showNotice, setShowNotice] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [currentTime, setCurrentTime] = useState(new Date());

  const t = translations[lang];

  const location = useLocation();

  useEffect(() => {
    const timer = window.setInterval(() => setCurrentTime(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const locale = lang === 'rw' ? 'rw-RW' : lang === 'fr' ? 'fr-FR' : 'en-US';
  const dateText = currentTime.toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const timeText = currentTime.toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  // Link changes the URL hash but does not scroll, so scroll to the section here.
  useEffect(() => {
    const id = location.hash.replace('#', '');
    const el = id ? document.getElementById(id) : null;
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [location.hash]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Opens the visitor's email app with the message addressed to the school.
  const handleSubmit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Website message from ${form.name}`);
    const body = encodeURIComponent(`${form.message}\n\nFrom: ${form.name} (${form.email})`);
    window.location.href = `mailto:${SCHOOL_EMAIL}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="home-container">
      {showNotice && (
        <div className="notice" role="status">
          <p>{t.notice}</p>
          <button type="button" onClick={() => setShowNotice(false)} aria-label={t.dismiss}>×</button>
        </div>
      )}

      <main id="top">
        {/* Hero */}
        <section className="hero">
          <div className="hero-copy">
            <h1>{t.heroTitle}</h1>
            <p>{t.heroSub}</p>
            <div className="hero-buttons">
              <Link to="#programs" className="btn primary-btn">{t.explorePrograms}</Link>
              <Link to="#admissions" className="btn secondary-btn">{t.applyNow}</Link>
            </div>
          </div>
          <div className="hero-motto" aria-label="G S Kiziguro TSS logo">
            <div className="live-clock" role="timer" aria-live="off">
              <time className="live-clock-date" dateTime={currentTime.toISOString()}>
                {dateText}
              </time>
              <time className="live-clock-time" dateTime={currentTime.toISOString()}>
                {timeText}
              </time>
            </div>
            <img
              className="hero-logo"
              src={schoolLogo}
              alt="G S Kiziguro TSS - Unity, Discipline, Success - Science and Technology"
            />
          </div>
        </section>

        {/* Stats */}
        <section className="stats" aria-label="School in numbers">
          {STATS.map((s) => (
            <div key={s.key} className="stat">
              <strong>{s.value}</strong>
              <span>{t.stats[s.key]}</span>
            </div>
          ))}
        </section>

        {/* About */}
        <section id="about" className="section about">
          <div>
            <h2>{t.aboutTitle}</h2>
            <p className="lead">{t.aboutText}</p>
          </div>
          <div className="about-side">
            <div>
              <h3>{t.missionTitle}</h3>
              <p>{t.missionText}</p>
            </div>
            <div>
              <h3>{t.visionTitle}</h3>
              <p>{t.visionText}</p>
            </div>
          </div>
        </section>

        {/* Programs */}
        <section id="programs" className="section tinted">
          <div className="section-head">
            <h2>{t.programsTitle}</h2>
            <p>{t.programsIntro}</p>
          </div>
          <div className="grid five">
            {t.programs.map((p) => (
              <article key={p.name} className="card program">
                <h3>{p.name}</h3>
                <p>{p.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Student life */}
        <section id="life" className="section">
          <div className="section-head">
            <h2>{t.lifeTitle}</h2>
            <p>{t.lifeIntro}</p>
          </div>
          <div className="grid three">
            {t.life.map((l) => (
              <article key={l.name} className="card">
                <h3>{l.name}</h3>
                <p>{l.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Admissions */}
        <section id="admissions" className="section dark">
          <div className="section-head">
            <h2>{t.admissionsTitle}</h2>
            <p>{t.admissionsIntro}</p>
          </div>
          <ol className="steps">
            {t.steps.map((s) => (
              <li key={s.name}>
                <h3>{s.name}</h3>
                <p>{s.desc}</p>
              </li>
            ))}
          </ol>
          <Link className="btn primary-btn" to={`mailto:${SCHOOL_EMAIL}?subject=Application`}>{t.applyEmail}</Link>
        </section>

        {/* News */}
        <section id="news" className="section">
          <div className="section-head">
            <h2>{t.newsTitle}</h2>
          </div>
          <div className="grid three">
            {t.news.map((n) => (
              <article key={n.name} className="card news">
                <span className="tag">{n.tag}</span>
                <h3>{n.name}</h3>
                <p>{n.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="section tinted contact">
          <div>
            <h2>{t.contactTitle}</h2>
            <p>{t.contactIntro}</p>
            <p className="contact-line"><Link to={`mailto:${SCHOOL_EMAIL}`}>{SCHOOL_EMAIL}</Link></p>
            <p className="contact-line">{t.address}</p>
          </div>
          <form onSubmit={handleSubmit}>
            <label>
              {t.form.name}
              <input name="name" value={form.name} onChange={handleChange} required autoComplete="name" />
            </label>
            <label>
              {t.form.email}
              <input name="email" type="email" value={form.email} onChange={handleChange} required autoComplete="email" />
            </label>
            <label>
              {t.form.message}
              <textarea name="message" rows="4" value={form.message} onChange={handleChange} required />
            </label>
            <button type="submit" className="btn primary-btn">{t.form.send}</button>
          </form>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-grid">
          <div>
            <strong>G S Kiziguro TSS</strong>
            <p>{t.schoolSub}</p>
            <p>{t.motto.join(' - ')}</p>
          </div>
          <div>
            <strong>{t.quick}</strong>
            <ul>
              {NAV_IDS.map((id) => (
                <li key={id}><Link to={`#${id}`}>{t.nav[id]}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <strong>{t.contactTitle}</strong>
            <p><Link to={`mailto:${SCHOOL_EMAIL}`}>{SCHOOL_EMAIL}</Link></p>
            <p>{t.address}</p>
          </div>
        </div>
        <div className="footer-base">
          <span>© {new Date().getFullYear()} G S Kiziguro TSS. {t.rights}</span>
          <span>
            {t.developedBy}{' '}
            <a href="tel:+250789271770">0789271770</a>
          </span>
        </div>
      </footer>
    </div>
  );
}

export default Home;