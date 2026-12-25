import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const savedLang = localStorage.getItem("lang") || "en";

i18n.use(initReactI18next).init({
  resources: {
    en: {
      translation: {
        nav: {
          home: "Home",
          about: "About",
          academics: "Academics",
          admission: "Admission",
          events: "Events",
          contact: "Contact",
          join: "Join Us",
        },
        join: {
          title: "Join Us",
          welcome: "Welcome to our community!",
          subtitle: "School Management System — Registration Portal",
          next: "Next Level",
          prev: "Previous",
          submit: "Complete Registration",
        },
      },
    },
    rw: {
      translation: {
        nav: {
          home: "Ahabanza",
          about: "Ibyerekeye",
          academics: "Amasomo",
          admission: "Kwiyandikisha",
          events: "Ibikorwa",
          contact: "Twandikire",
          join: "Twifatanye",
        },
        join: {
          title: "Twifatanye",
          welcome: "Murakaza neza mu muryango wacu!",
          subtitle: "Sisitemu y'Imicungire y'Ishuri — Kwiyandikisha",
          next: "Urwego rukurikira",
          prev: "Ibanziriza",
          submit: "Isoza Kwiyandikisha",
        },
      },
    },
    fr: {
      translation: {
        nav: {
          home: "Accueil",
          about: "À propos",
          academics: "Académique",
          admission: "Admission",
          events: "Événements",
          contact: "Contact",
          join: "Nous rejoindre",
        },
        join: {
          title: "Nous rejoindre",
          welcome: "Bienvenue dans notre communauté !",
          subtitle: "Système de Gestion Scolaire — Portail d'Inscription",
          next: "Étape suivante",
          prev: "Précédent",
          submit: "Terminer l'inscription",
        },
      },
    },
  },
  lng: savedLang,
  fallbackLng: "en",
  interpolation: {
    escapeValue: false, // React already escapes XSS
  },
});

export default i18n;