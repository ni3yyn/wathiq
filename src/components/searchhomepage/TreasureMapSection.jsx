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
    <svg ref={ref} className={`map-arrow-desktop arrow-1-2 ${isRtl ? 'rtl' : 'ltr'}`} viewBox="0 0 150 150" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={gradId} x1={isRtl ? "100%" : "0%"} y1="0%" x2={isRtl ? "0%" : "100%"} y2="0%">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="1" />
        </linearGradient>
        <marker id={headId} markerWidth="14" markerHeight="14" refX="8" refY="7" orient="auto" markerUnits="userSpaceOnUse">
          <path d="M 0 1 L 14 7 L 0 13 Z" fill="#10b981" />
        </marker>
        <filter id={`glow-${gradId}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path
        d={pathD}
        stroke={`url(#${gradId})`}
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        markerEnd={`url(#${headId})`}
        filter={`url(#glow-${gradId})`}
        className={`pure-css-draw-arrow-1 ${isInView ? 'animate-active' : ''}`}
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
    <svg ref={ref} className={`map-arrow-desktop arrow-2-3 ${isRtl ? 'rtl' : 'ltr'}`} viewBox="0 0 150 150" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={gradId} x1={isRtl ? "100%" : "0%"} y1="0%" x2={isRtl ? "0%" : "100%"} y2="0%">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="1" />
        </linearGradient>
        <marker id={headId} markerWidth="14" markerHeight="14" refX="8" refY="7" orient="auto" markerUnits="userSpaceOnUse">
          <path d="M 0 1 L 14 7 L 0 13 Z" fill="#10b981" />
        </marker>
        <filter id={`glow-${gradId}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path
        d={pathD}
        stroke={`url(#${gradId})`}
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        markerEnd={`url(#${headId})`}
        filter={`url(#glow-${gradId})`}
        className={`pure-css-draw-arrow-2 ${isInView ? 'animate-active' : ''}`}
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
    <svg ref={ref} className="map-arrow-mobile" viewBox="0 0 300 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="1" />
        </linearGradient>
        <marker id={headId} markerWidth="14" markerHeight="14" refX="8" refY="7" orient="auto" markerUnits="userSpaceOnUse">
          <path d="M 0 1 L 14 7 L 0 13 Z" fill="#10b981" />
        </marker>
        <filter id={`glow-${gradId}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path
        d={dPath}
        stroke={`url(#${gradId})`}
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        markerEnd={`url(#${headId})`}
        filter={`url(#glow-${gradId})`}
        className={`pure-css-draw-arrow-mob ${isInView ? 'animate-active' : ''}`}
      />
    </svg>
  );
};

const TreasureNode = ({ title, desc, position }) => (
  <div className={`treasure-node node-${position} animate-fade-in-up`}>
    <div style={{
      width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.15)',
      border: '1px solid #10b981', color: '#10b981', fontWeight: '900', fontSize: '1.2rem',
      display: 'grid', placeItems: 'center', marginBottom: '10px', boxShadow: '0 0 15px rgba(16, 185, 129, 0.3)'
    }}>
      {position}
    </div>
    <div className="treasure-content">
      <h3 className="treasure-title">{title}</h3>
      <p className="treasure-desc">{desc}</p>
    </div>
  </div>
);

export default function TreasureMapSection({ t, isRtl }) {
  return (
    <section className="container section-padding" style={{ direction: isRtl ? 'rtl' : 'ltr', overflow: 'hidden' }}>
      <h2 className="section-title text-center" style={{ color: '#fff' }}>
        {t('hiw_title_1')}<span className="text-mint">{t('hiw_title_mint')}</span>
      </h2>
      
      <div className={`treasure-map-container ${isRtl ? 'map-rtl' : 'map-ltr'}`}>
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