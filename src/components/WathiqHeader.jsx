import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Download, ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLang } from '../context/LangContext';
import LanguageSwitcher from './Blog/LanguageSwitcher';
import wathiqLogo from '../assets/wathiq-logo.png';
import './WathiqHeader.css';

const PLAY_STORE_URL =
  'https://play.google.com/store/apps/details?id=com.wathiq.app';

const NAV_LINKS = [
  { path: '/courses', ar: 'أكاديمية وثيق', fr: 'Académie', en: 'Academy' },
  { path: '/blog', ar: 'المدونة', fr: 'Blog', en: 'Blog' },
  { path: '/how-it-works', ar: 'كيف يعمل؟', fr: 'Comment ça marche', en: 'How it Works' },
  { path: '/research', ar: 'الأبحاث العلمية', fr: 'Recherches', en: 'Research' },
  { path: '/faq', ar: 'الأسئلة الشائعة', fr: 'FAQ', en: 'FAQ' },
  { path: '/app', ar: 'تطبيق وثيق', fr: 'Application Wathiq', en: 'Wathiq App' },
];

/* Text that crossfades on language change — shared by desktop and mobile */
const AnimatedText = ({ text }) => (
  <AnimatePresence mode="wait" initial={false}>
    <motion.span
      key={text}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      style={{ display: 'inline-block', whiteSpace: 'nowrap' }}
    >
      {text}
    </motion.span>
  </AnimatePresence>
);

const WathiqHeader = () => {
  const { lang } = useLang();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isRTL = lang === 'ar';
  const navRef = useRef(null);

  const downloadLabel =
    lang === 'ar'
      ? 'حمّل التطبيق'
      : lang === 'fr'
      ? 'Télécharger'
      : 'Download';

  /* ── Close the drawer on any route change ── */
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  /* ── Click outside + Escape close the drawer ── */
  useEffect(() => {
    if (!isOpen) return;

    const onPointer = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) setIsOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', onPointer);
    document.addEventListener('touchstart', onPointer, { passive: true });
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('touchstart', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  /* ── Lock body scroll while the drawer is open ── */
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  /* ── Hairline appears once the page has moved past the hero ──
     The homepage drives the header with `--scroll-h` while the entrance view
     is active. We keep our own boolean in sync with it and fall back to a
     plain scroll listener on every other route. */
  const syncScrolled = useCallback(() => {
    const nav = navRef.current;
    const home = document.querySelector('.search-home-wrapper');
    if (home && nav) {
      const raw = getComputedStyle(nav).getPropertyValue('--scroll-h').trim();
      const h = parseFloat(raw);
      if (!Number.isNaN(h)) {
        setScrolled(h > 0.5);
        return;
      }
    }
    setScrolled(window.scrollY > 24);
  }, []);

  useEffect(() => {
    syncScrolled();
    window.addEventListener('scroll', syncScrolled, { passive: true });
    window.addEventListener('resize', syncScrolled);
    return () => {
      window.removeEventListener('scroll', syncScrolled);
      window.removeEventListener('resize', syncScrolled);
    };
  }, [syncScrolled]);

  /* Re-check when the homepage view flips between entrance and report */
  useEffect(() => {
    const home = document.querySelector('.search-home-wrapper');
    if (!home) return;
    const obs = new MutationObserver(syncScrolled);
    obs.observe(home, { attributes: true, attributeFilter: ['data-view'] });
    return () => obs.disconnect();
  }, [syncScrolled]);

  const handleDownload = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.open(PLAY_STORE_URL, '_blank', 'noopener,noreferrer');
    }
  }, []);

  const isActive = (path) => location.pathname === path;

  return (
    <header
      ref={navRef}
      className={`wathiq-header-nav${isRTL ? '' : ' ltr'}${scrolled ? ' is-scrolled' : ''}${isOpen ? ' is-open' : ''}`}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="wathiq-header-container">
        {/* ── Brand ── */}
        <Link to="/" className="wh-brand" aria-label="Wathiq — home">
          <img src={wathiqLogo} alt="" className="wh-brand-logo" />
          <span className="wh-brand-name">وثيق</span>
        </Link>

        {/* ── Desktop navigation ── */}
        <nav className="wh-desktop" aria-label="Primary">
          <ul className="wh-links">
            {NAV_LINKS.map((link) => (
              <li key={link.path}>
                <Link
                  to={link.path}
                  className={`wh-link${isActive(link.path) ? ' is-active' : ''}`}
                  aria-current={isActive(link.path) ? 'page' : undefined}
                >
                  <AnimatedText text={link[lang] || link.ar} />
                </Link>
              </li>
            ))}
          </ul>

          <span className="wh-rule" aria-hidden="true" />

          <div className="wh-utility">
            <LanguageSwitcher />
            <button
              type="button"
              className="wh-download"
              onClick={handleDownload}
            >
              <Download size={15} aria-hidden="true" />
              <span>{downloadLabel}</span>
              <ArrowUpRight size={13} aria-hidden="true" className="wh-download-arrow" />
            </button>
          </div>
        </nav>

        {/* ── Mobile toggle ── */}
        <button
          type="button"
          className="wh-mobile-toggle"
          onClick={() => setIsOpen((v) => !v)}
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isOpen}
          aria-controls="wh-mobile-drawer"
        >
          {isOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* ── Mobile drawer: a borderless sheet, no card, no shadow ── */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              key="wh-scrim"
              className="wh-scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsOpen(false)}
              aria-hidden="true"
            />
            <motion.nav
              key="wh-drawer"
              id="wh-mobile-drawer"
              className="wh-drawer"
              aria-label="Mobile primary"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              <ul className="wh-drawer-links">
                {NAV_LINKS.map((link) => (
                  <li key={link.path}>
                    <Link
                      to={link.path}
                      className={`wh-drawer-link${isActive(link.path) ? ' is-active' : ''}`}
                      aria-current={isActive(link.path) ? 'page' : undefined}
                      onClick={() => setIsOpen(false)}
                    >
                      <AnimatedText text={link[lang] || link.ar} />
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="wh-drawer-foot">
                <div className="wh-drawer-lang">
                  <span className="wh-drawer-lang-label">
                    <AnimatedText
                      text={lang === 'ar' ? 'اللغة' : lang === 'fr' ? 'Langue' : 'Language'}
                    />
                  </span>
                  <LanguageSwitcher />
                </div>
                <button
                  type="button"
                  className="wh-download wh-download--block"
                  onClick={() => {
                    setIsOpen(false);
                    handleDownload();
                  }}
                >
                  <Download size={15} aria-hidden="true" />
                  <span>
                    <AnimatedText
                      text={
                        lang === 'ar'
                          ? 'حمّل تطبيق وثيق مجاناً'
                          : lang === 'fr'
                          ? 'Télécharger l’application'
                          : 'Get the app'
                      }
                    />
                  </span>
                  <ArrowUpRight size={13} aria-hidden="true" className="wh-download-arrow" />
                </button>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </header>
  );
};

export default WathiqHeader;