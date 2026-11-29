import React, { useRef, useEffect, useCallback } from 'react';
import { useLang } from '../context/LangContext';
import enLanding from '../data/translations/landing/en';
import frLanding from '../data/translations/landing/fr';
import arLanding from '../data/translations/landing/ar';
import './NewsTicker.css';

const landingTranslations = {
  en: enLanding,
  fr: frLanding,
  ar: arLanding
};

const academyTranslations = {
  ar: {
    cert: 'شهادة مشاركة PDF مجانية عند إتمام كل دورة',
    progress: 'يتم حفظ تقدمك تلقائياً لتعودي متى شئتِ',
    content: 'محتوى متجدد ودورات جديدة تضاف باستمرار'
  },
  en: {
    cert: 'Free PDF certificate of participation upon completion',
    progress: 'Progress is saved, you can continue anytime',
    content: 'New content added weekly'
  },
  fr: {
    cert: 'Certificat de participation PDF gratuit à la fin',
    progress: 'Votre progression est sauvegardée, continuez à tout moment',
    content: 'Nouveau contenu ajouté chaque semaine'
  }
};

/* ══════════════════════════════════════════════════════════════
   BESPOKE LUXURY SVGS (Dual-tone, Science & Beauty Themed)
   ══════════════════════════════════════════════════════════════ */

/* 1. نقاء المكونات */
const SvgPureDrop = () => (
  <svg viewBox="0 0 24 24" fill="none" className="wathiq-ticker-svg" aria-hidden="true">
    <circle cx="12" cy="12" r="10" className="svg-accent-fill" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
    <path d="M12 17C12 17 8 13.5 8 10C8 7.5 10 6 12 6C14 6 16 7.5 16 10C16 13.5 12 17 12 17Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

/* 2. كشف المبالغات */
const SvgTruthEye = () => (
  <svg viewBox="0 0 24 24" fill="none" className="wathiq-ticker-svg" aria-hidden="true">
    <path d="M2 12C2 12 5 5 12 5C19 5 22 12 22 12C22 12 19 19 12 19C5 19 2 12 2 12Z" className="svg-accent-fill" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
    <path d="M19 4L21 2M22 6L24 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/* 3. رادار التعارضات */
const SvgRadarOrbit = () => (
  <svg viewBox="0 0 24 24" fill="none" className="wathiq-ticker-svg" aria-hidden="true">
    <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(45 12 12)" className="svg-accent-fill" stroke="currentColor" strokeWidth="1.5" />
    <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-45 12 12)" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="12" cy="12" r="2" fill="currentColor" />
  </svg>
);

/* 4. مدعوم بالعلم */
const SvgPremiumSeal = () => (
  <svg viewBox="0 0 24 24" fill="none" className="wathiq-ticker-svg" aria-hidden="true">
    <path d="M12 2L14.4 4.8L18 4.4L18.8 8L22 9.8L20 13L21.4 16.4L18 17.6L16.4 21L13 19.4L9.8 22L8 18.8L4.4 18L4.8 14.4L2 12L4.8 9.6L4.4 6L8 5.2L9.6 2L12 4.4L12 2Z" className="svg-accent-fill" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M9 12L11 14L15 9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* 5. شهادة الأكاديمية */
const SvgDiploma = () => (
  <svg viewBox="0 0 24 24" fill="none" className="wathiq-ticker-svg" aria-hidden="true">
    <rect x="4" y="3" width="16" height="18" rx="2" className="svg-accent-fill" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8 7H12M8 11H16M8 15H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="17" cy="19" r="3" fill="currentColor" />
  </svg>
);

/* 6. حفظ التقدم */
const SvgHourglass = () => (
  <svg viewBox="0 0 24 24" fill="none" className="wathiq-ticker-svg" aria-hidden="true">
    <path d="M7 3H17M7 21H17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M16 3C16 7 13 9 12 12C11 9 8 7 8 3" className="svg-accent-fill" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M16 21C16 17 13 15 12 12C11 15 8 17 8 21" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M12 12V15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/* 7. محتوى متجدد */
const SvgLayers = () => (
  <svg viewBox="0 0 24 24" fill="none" className="wathiq-ticker-svg" aria-hidden="true">
    <path d="M4 8L12 4L20 8L12 12L4 8Z" className="svg-accent-fill" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M4 12L12 16L20 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M4 16L12 20L20 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ══════════════════════════════════════════════════════════════
   TICKER BASE (WITH INERTIAL GLIDE / التباطؤ بالقصور الذاتي)
   ══════════════════════════════════════════════════════════════ */

const TickerBase = ({ items, isRtl, className = '' }) => {
  const contentRef = useRef(null);
  const rafRef = useRef(0);

  // دالة التحكم في سرعة الحركة بسلاسة فيزيائية تامة
  const animatePlaybackRate = useCallback((targetRate, duration = 850) => {
    cancelAnimationFrame(rafRef.current);
    const content = contentRef.current;
    if (!content) return;

    const anim = content.getAnimations?.()[0];
    if (!anim) return;

    const startRate = anim.playbackRate;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      
      // منحنى التخميد التدريجي
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = startRate + (targetRate - startRate) * ease;
      
      anim.playbackRate = current;

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, []);

  const handleMouseEnter = () => animatePlaybackRate(0, 900);
  const handleMouseLeave = () => animatePlaybackRate(1, 800);

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return (
    <div 
      className={`wathiq-ticker-wrapper ${className}`} 
      dir={isRtl ? 'rtl' : 'ltr'}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleMouseEnter}
      onTouchEnd={handleMouseLeave}
    >
      <div ref={contentRef} className="wathiq-ticker-content">
        {[...Array(6)].map((_, trackIndex) => (
          <div key={trackIndex} className="wathiq-ticker-track" aria-hidden={trackIndex !== 0 ? "true" : undefined}>
            {items.map((item, i) => (
              <span key={i} className="wathiq-ticker-item">
                {item.icon} <span className="ticker-text">{item.text}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export const LandingTicker = () => {
  const { lang } = useLang();
  const t = (key) => landingTranslations[lang]?.[key] ?? landingTranslations['ar']?.[key] ?? key;
  const isRtl = lang === 'ar';

  const items = [
    { icon: <SvgPureDrop />, text: t('ticker_paraben') },
    { icon: <SvgTruthEye />, text: t('ticker_dusting') },
    { icon: <SvgPureDrop />, text: t('ticker_fragrance') },
    { icon: <SvgRadarOrbit />, text: t('ticker_conflict') },
    { icon: <SvgPremiumSeal />, text: t('ticker_science') }
  ];

  return <TickerBase items={items} isRtl={isRtl} className="landing-ticker-spacing" />;
};

export const AcademyTicker = () => {
  const { lang } = useLang();
  const t = (key) => academyTranslations[lang]?.[key] ?? academyTranslations['ar']?.[key] ?? key;
  const isRtl = lang === 'ar';

  const items = [
    { icon: <SvgDiploma />, text: t('cert') },
    { icon: <SvgHourglass />, text: t('progress') },
    { icon: <SvgLayers />, text: t('content') }
  ];

  return <TickerBase items={items} isRtl={isRtl} className="academy-ticker-spacing" />;
};