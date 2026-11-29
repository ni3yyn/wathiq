import React from 'react';
import { Globe } from 'lucide-react';
import { useLang } from '../../context/LangContext';
import './Blog.css';

const LANGS = [
  { code: 'ar', label: 'العربية', sub: 'AR' },
  { code: 'fr', label: 'Français', sub: 'FR' },
  { code: 'en', label: 'English', sub: 'EN' },
];

const ARIA_LABELS = {
  ar: 'تغيير اللغة',
  fr: 'Changer de langue',
  en: 'Change language',
};

const LanguageSwitcher = () => {
  const { lang, setLang } = useLang();
  const current = LANGS.find((l) => l.code === lang) || LANGS[0];

  const handleToggle = () => {
    const currentIndex = LANGS.findIndex((l) => l.code === lang);
    const nextIndex = (currentIndex + 1) % LANGS.length;
    setLang(LANGS[nextIndex].code);
  };

  return (
    <div className="blog-lang-switcher">
      <button
        type="button"
        className="blog-lang-btn"
        onClick={handleToggle}
        aria-label={ARIA_LABELS[lang] || ARIA_LABELS.ar}
        title={ARIA_LABELS[lang] || ARIA_LABELS.ar}
      >
        <Globe className="blog-lang-globe" size={15} strokeWidth={2.2} aria-hidden="true" />
        {/* React remounts this tag when the key changes, cleanly triggering the CSS keyframe */}
        <span key={current.sub} className="blog-lang-tag">
          {current.sub}
        </span>
      </button>
    </div>
  );
};

export default LanguageSwitcher;