import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Download, ArrowUpRight, ShoppingBag } from 'lucide-react';
import { useLang } from '../context/LangContext';
import LanguageSwitcher from './Blog/LanguageSwitcher';
import wathiqLogo from '../assets/wathiq-logo.png';
import './WathiqHeader.css';

const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.wathiq.app';

const NAV_LINKS = [
  { path: '/courses', ar: 'أكاديمية وثيق', fr: 'Académie', en: 'Academy' },
  { path: '/shop', ar: 'المتجر', fr: 'Boutique', en: 'Shop' },
  { path: '/blog', ar: 'المدونة', fr: 'Blog', en: 'Blog' },
  { path: '/how-it-works', ar: 'كيف يعمل؟', fr: 'Comment ça marche', en: 'How it Works' },
  { path: '/research', ar: 'الأبحاث العلمية', fr: 'Recherches', en: 'Research' },
  { path: '/faq', ar: 'الأسئلة الشائعة', fr: 'FAQ', en: 'FAQ' },
  { path: '/app', ar: 'تطبيق وثيق', fr: 'Application Wathiq', en: 'Wathiq App' },
];

const WathiqHeader = () => {
  const { lang } = useLang();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [shopCartCount, setShopCartCount] = useState(0);
  const isRTL = lang === 'ar';
  const navRef = useRef(null);

  const downloadLabel =
    lang === 'ar' ? 'حمّل التطبيق' : lang === 'fr' ? 'Télécharger' : 'Download';

  // إغلاق البطاقة عند الانتقال إلى صفحة أخرى
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const syncCart = (event) => {
      const count = Number(event.detail?.count);
      setShopCartCount(Number.isFinite(count) ? Math.max(0, count) : 0);
    };
    window.addEventListener('wathiq:shop-cart-update', syncCart);
    return () => window.removeEventListener('wathiq:shop-cart-update', syncCart);
  }, []);

  // إغلاق عند النقر خارج البطاقة أو الضغط على زر Escape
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

  const scrolledStateRef = useRef(false);
  const heroHeightRef = useRef(0);
  const timelineSupportRef = useRef(null);
  const homeRootRef = useRef(null);

  const syncScrolled = useCallback(() => {
    let home = homeRootRef.current;
    if (!home?.isConnected) {
      home = document.querySelector('.search-home-wrapper');
      homeRootRef.current = home;
    }
    let next;
    if (home?.dataset.view === 'entrance') {
      if (timelineSupportRef.current == null) {
        timelineSupportRef.current = typeof CSS !== 'undefined' && !!CSS.supports && CSS.supports('animation-timeline: scroll()');
      }
      if (!timelineSupportRef.current) {
        if (!heroHeightRef.current) {
          const hero = document.getElementById('entrance');
          heroHeightRef.current = (hero && hero.offsetHeight) || window.innerHeight || 1;
        }
        const progress = Math.min(1, Math.max(0, (window.scrollY / heroHeightRef.current - 0.3) / 0.5));
        next = progress > 0.5;
      } else {
        next = window.scrollY > 24;
      }
    } else {
      next = window.scrollY > 24;
    }
    if (next === scrolledStateRef.current) return;
    scrolledStateRef.current = next;
    setScrolled(next);
  }, []);

  useEffect(() => {
    const measureAndSync = () => {
      const hero = document.getElementById('entrance');
      heroHeightRef.current = (hero && hero.offsetHeight) || window.innerHeight || 1;
      syncScrolled();
    };
    syncScrolled();
    window.addEventListener('scroll', syncScrolled, { passive: true });
    window.addEventListener('resize', measureAndSync, { passive: true });
    return () => {
      window.removeEventListener('scroll', syncScrolled);
      window.removeEventListener('resize', measureAndSync);
    };
  }, [syncScrolled]);

  useEffect(() => {
    const home = document.querySelector('.search-home-wrapper');
    if (!home) return;
    homeRootRef.current = home;
    const obs = new MutationObserver(() => {
      const hero = document.getElementById('entrance');
      if (hero) heroHeightRef.current = hero.offsetHeight || window.innerHeight || 1;
      syncScrolled();
    });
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
      {/* الكبسولة المتحولة إلى بطاقة متصلة (Tween Card) بدون أي طبقة عتمة خلفية */}
      <div className="wathiq-header-card">
        
        {/* الشريط العلوي الدائم */}
        <div className="wh-bar">
          <Link to="/" className="wh-brand" aria-label="Wathiq — home" onClick={() => setIsOpen(false)}>
            <img src={wathiqLogo} alt="" className="wh-brand-logo" />
            <span className="wh-brand-name">وثيق</span>
          </Link>

          {/* روابط الديسكتوب */}
          <nav className="wh-desktop" aria-label="Primary">
            <ul className="wh-links">
              {NAV_LINKS.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className={`wh-link${isActive(link.path) ? ' is-active' : ''}`}
                    aria-current={isActive(link.path) ? 'page' : undefined}
                  >
                    {link[lang] || link.ar}
                  </Link>
                </li>
              ))}
            </ul>

            <span className="wh-rule" aria-hidden="true" />

            <div className="wh-utility">
              {location.pathname.startsWith('/shop') && (
                <button
                  type="button"
                  className="wh-shop-cart"
                  onClick={() => window.dispatchEvent(new Event('wathiq:shop-open-cart'))}
                  aria-label={lang === 'ar' ? 'فتح سلة التسوق' : lang === 'fr' ? 'Ouvrir le panier' : 'Open shopping bag'}
                  title={lang === 'ar' ? 'السلة' : lang === 'fr' ? 'Panier' : 'Bag'}
                >
                  <ShoppingBag size={19} strokeWidth={1.8} aria-hidden="true" />
                  {shopCartCount > 0 ? <span className="wh-shop-cart-count">{shopCartCount > 99 ? '99+' : shopCartCount}</span> : null}
                </button>
              )}
              <LanguageSwitcher />
              <button type="button" className="wh-download" onClick={handleDownload}>
                <Download size={15} aria-hidden="true" />
                <span>{downloadLabel}</span>
                <ArrowUpRight size={13} aria-hidden="true" className="wh-download-arrow" />
              </button>
            </div>
          </nav>

          {/* زر التبديل التفاعلي للهاتف */}
          <button
            type="button"
            className="wh-mobile-toggle"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label={isOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={isOpen}
            aria-controls="wh-mobile-shelf"
          >
            <span className={`wh-toggle-icon${isOpen ? ' is-active' : ''}`}>
              <Menu size={22} className="wh-icon-menu" />
              <X size={22} className="wh-icon-close" />
            </span>
          </button>
        </div>

        {/* الرف المتمدد المتصل بالكبسولة */}
        <div id="wh-mobile-shelf" className="wh-shelf">
          <div className="wh-shelf-inner">
            <nav className="wh-mobile-nav" aria-label="Mobile primary">
              <ul className="wh-mobile-links">
                {NAV_LINKS.map((link, idx) => (
                  <li key={link.path} style={{ '--item-idx': idx }}>
                    <Link
                      to={link.path}
                      className={`wh-mobile-link${isActive(link.path) ? ' is-active' : ''}`}
                      aria-current={isActive(link.path) ? 'page' : undefined}
                      onClick={() => setIsOpen(false)}
                    >
                      {link[lang] || link.ar}
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="wh-mobile-foot">
                <div className="wh-mobile-lang">
                  <span className="wh-mobile-lang-label">
                    {lang === 'ar' ? 'اللغة' : lang === 'fr' ? 'Langue' : 'Language'}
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
                  <Download size={16} aria-hidden="true" />
                  <span>
                    {lang === 'ar'
                      ? 'حمّل تطبيق وثيق مجاناً'
                      : lang === 'fr'
                      ? 'Télécharger l’application'
                      : 'Get the app'}
                  </span>
                </button>
              </div>
            </nav>
          </div>
        </div>

      </div>
    </header>
  );
};

export default WathiqHeader;