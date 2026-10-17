import React, { useState, useEffect, useRef } from 'react';
import './TreasureMapSection.css';
// ══════════════════════════════════════════════════════════════
// LIGHTWEIGHT IN-VIEW SCROLL OBSERVER HOOK (0 JS SCROLL LAG)
// ══════════════════════════════════════════════════════════════
const useInView = (options = { threshold: 0.2, triggerOnce: true }) => {
  const [isInView, setIsInView] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const target = ref.current;
    if (!target) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsInView(true);
        if (options.triggerOnce) observer.unobserve(target);
      } else if (!options.triggerOnce) {
        setIsInView(false);
      }
    }, options);

    observer.observe(target);
    return () => { if (target) observer.unobserve(target); };
  }, [options.threshold, options.triggerOnce]);

  return [ref, isInView];
};

// ══════════════════════════════════════════════════════════════
// ANIMATED ARROWS (TRIGGERS ONLY WHEN SCROLLED INTO VIEW)
// ══════════════════════════════════════════════════════════════
const MapArrow1to2 = ({ isRtl }) => {
  const [ref, isInView] = useInView({ threshold: 0.2, triggerOnce: true });
  const gradId = `grad-1-2-${isRtl ? 'rtl' : 'ltr'}`;
  const headId = `head-1-2-${isRtl ? 'rtl' : 'ltr'}`;
  const pathD = isRtl
    ? "M 140 75 C 100 75, 100 20, 75 20 C 50 20, 50 75, 10 75"
    : "M 10 75 C 50 75, 50 20, 75 20 C 100 20, 100 75, 140 75";

  return (
    <svg ref={ref} className={`wathiq-map-arrow-desktop arrow-1-2 ${isRtl ? 'rtl' : 'ltr'}`} viewBox="0 0 150 150" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={gradId} x1={isRtl ? "100%" : "0%"} y1="0%" x2={isRtl ? "0%" : "100%"} y2="0%">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.2" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="1" />
        </linearGradient>
        <marker id={headId} markerWidth="14" markerHeight="14" refX="8" refY="7" orient="auto" markerUnits="userSpaceOnUse">
          <path d="M 0 1 L 14 7 L 0 13 Z" fill="currentColor" />
        </marker>
      </defs>
      <path
        d={pathD}
        stroke={`url(#${gradId})`}
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        markerEnd={`url(#${headId})`}
        className={`wathiq-map-draw-1 ${isInView ? 'animate-active' : ''}`}
      />
    </svg>
  );
};

const MapArrow2to3 = ({ isRtl }) => {
  const [ref, isInView] = useInView({ threshold: 0.2, triggerOnce: true });
  const gradId = `grad-2-3-${isRtl ? 'rtl' : 'ltr'}`;
  const headId = `head-2-3-${isRtl ? 'rtl' : 'ltr'}`;
  const pathD = isRtl
    ? "M 140 75 C 100 75, 100 130, 75 130 C 50 130, 50 75, 10 75"
    : "M 10 75 C 50 75, 50 130, 75 130 C 100 130, 100 75, 140 75";

  return (
    <svg ref={ref} className={`wathiq-map-arrow-desktop arrow-2-3 ${isRtl ? 'rtl' : 'ltr'}`} viewBox="0 0 150 150" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={gradId} x1={isRtl ? "100%" : "0%"} y1="0%" x2={isRtl ? "0%" : "100%"} y2="0%">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.2" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="1" />
        </linearGradient>
        <marker id={headId} markerWidth="14" markerHeight="14" refX="8" refY="7" orient="auto" markerUnits="userSpaceOnUse">
          <path d="M 0 1 L 14 7 L 0 13 Z" fill="currentColor" />
        </marker>
      </defs>
      <path
        d={pathD}
        stroke={`url(#${gradId})`}
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        markerEnd={`url(#${headId})`}
        className={`wathiq-map-draw-2 ${isInView ? 'animate-active' : ''}`}
      />
    </svg>
  );
};

const MapArrowMobile = ({ reverse }) => {
  const [ref, isInView] = useInView({ threshold: 0.2, triggerOnce: true });
  const startX = reverse ? 20 : 280;
  const endX = 150;
  const dPath = `M ${startX} 5 C ${startX} 40, ${endX} 30, ${endX} 55 L ${endX} 68`;
  const gradId = reverse ? "grad-mob-rev" : "grad-mob";
  const headId = reverse ? "head-mob-rev" : "head-mob";

  return (
    <svg ref={ref} className="wathiq-map-arrow-mobile" viewBox="0 0 300 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.2" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="1" />
        </linearGradient>
        <marker id={headId} markerWidth="14" markerHeight="14" refX="8" refY="7" orient="auto" markerUnits="userSpaceOnUse">
          <path d="M 0 1 L 14 7 L 0 13 Z" fill="currentColor" />
        </marker>
      </defs>
      <path
        d={dPath}
        stroke={`url(#${gradId})`}
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        markerEnd={`url(#${headId})`}
        className={`wathiq-map-draw-mobile ${isInView ? 'animate-active' : ''}`}
      />
    </svg>
  );
};

const TreasureNode = ({ title, desc, position }) => (
  <div className={`wathiq-treasure-node node-${position}`}>
    <div className="treasure-step-number" aria-hidden="true">{position}</div>
    <div className="wathiq-treasure-content">
      <h3 className="wathiq-treasure-step-title">{title}</h3>
      <p className="wathiq-treasure-desc">{desc}</p>
    </div>
  </div>
);

export default function TreasureMapSection({ t, isRtl }) {
  return (
    <section className="container wathiq-treasure-section" dir={isRtl ? 'rtl' : 'ltr'}>
      <h2 className="wathiq-section-title wathiq-treasure-title">
        {t('hiw_title_1')}<span className="wathiq-section-accent">{t('hiw_title_mint')}</span>
      </h2>
      
      <div className={`wathiq-treasure-map ${isRtl ? 'map-rtl' : 'map-ltr'}`}>
        <TreasureNode title={t('hiw_step1_title')} desc={t('hiw_step1_desc')} position="1" />
        <MapArrow1to2 isRtl={isRtl} />
        <MapArrowMobile reverse={false} />
        
        <TreasureNode title={t('hiw_step2_title')} desc={t('hiw_step2_desc')} position="2" />
        <MapArrow2to3 isRtl={isRtl} />
        <MapArrowMobile reverse={true} />
        
        <TreasureNode title={t('hiw_step3_title')} desc={t('hiw_step3_desc')} position="3" />
      </div>
    </section>
  );
}