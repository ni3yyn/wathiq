import React, { useState, useEffect } from 'react';
import { ShieldCheck, Heart, Beaker, ChevronDown, Check, Sparkles, FlaskConical } from 'lucide-react';
import MarketingClaimsSection from './MarketingClaimsSection';
import './AnalysisReportDashboard.css';

// ══════════════════════════════════════════════════════════════
// ENTRANCE CHOREOGRAPHY
// Milliseconds after the loader starts to hand over (the overlay is fully opaque for the first ~250ms).
// The product name is not in this list: it flies in from the loader headline (see AnalysisOverlay),
// and `.hud-name` simply fades in on its own if that flight is not possible.
// ══════════════════════════════════════════════════════════════
const T = { thumb: 300, brand: 380, cat: 520, verdict: 600, ringA: 700, ringB: 860, save: 980, divider: 900, claims: 1000, footer: 1250 };
const d = (ms) => ({ '--d': `${ms}ms` });

// ══════════════════════════════════════════════════════════════
// UTILITIES
// ══════════════════════════════════════════════════════════════
const useCountUp = (target, duration = 1300, delay = 0) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setValue(target); return; }
    let raf = 0;
    const timer = setTimeout(() => {
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / duration);
        setValue(Math.round(target * (1 - Math.pow(1 - p, 4)))); // same family of ease as the ring's CSS curve
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, delay);
    return () => { clearTimeout(timer); cancelAnimationFrame(raf); };
  }, [target, duration, delay]);

  return value;
};

const getScoreLevel = (score, isAr) => {
  if (score >= 85) return { label: isAr ? 'ممتاز' : 'Excellent', tone: 'og-success' };
  if (score >= 65) return { label: isAr ? 'جيد' : 'Good', tone: 'og-success-alt' };
  if (score >= 45) return { label: isAr ? 'متوسط' : 'Fair', tone: 'og-warning' };
  return { label: isAr ? 'ضعيف' : 'Weak', tone: 'og-danger' };
};

// Colours chosen for the light aurora surface (the dark-theme ones are too pale on ivory)
const TONE_COLORS = {
  'og-success': '#047857',
  'og-success-alt': '#059669',
  'og-warning': '#b45309',
  'og-danger': '#e11d48',
};

// ══════════════════════════════════════════════════════════════
// SCORE RING
// The ring draws itself with a CSS stroke animation and the number counts up on the same delay and
// a matching ease, so the two always finish together. The number is SVG <text> with
// dominant-baseline="central" so it centres on real glyph metrics.
// ══════════════════════════════════════════════════════════════
const HUDProgress = ({ value, color, size = 76, delay = 0 }) => {
  const shown = useCountUp(value, 1300, delay);
  const v = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div
      className="hud-ring"
      style={{ width: size, height: size, '--c': color, '--delay': `${delay}ms` }}
      role="img"
      aria-label={String(v)}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle className="hud-ring-track" cx="50" cy="50" r="44" pathLength="100" />
        <circle className="hud-ring-bar" cx="50" cy="50" r="44" pathLength="100" strokeDashoffset={100 - v} />
        <text x="50" y="50" textAnchor="middle" dominantBaseline="central" className="hud-ring-num">{shown}</text>
      </svg>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════
// MAIN DASHBOARD COMPONENT
// ══════════════════════════════════════════════════════════════
export default function AnalysisReportDashboard({
  analysisResult,
  activeProduct,
  isAr,
  resultsRef,
  onSaveClick
}) {
  const [showIngredients, setShowIngredients] = useState(false);

  if (!analysisResult) return null;

  const efficacyLevel = getScoreLevel(analysisResult.efficacyScore, isAr);
  const safetyLevel = getScoreLevel(analysisResult.safetyScore, isAr);
  const efficacyColor = TONE_COLORS[efficacyLevel.tone];
  const safetyColor = TONE_COLORS[safetyLevel.tone];
  const hasClaims = analysisResult.marketingResults && analysisResult.marketingResults.length > 0;

  return (
    <section ref={resultsRef} className="unified-report-container" aria-label={isAr ? 'نتيجة التحليل' : 'Analysis result'}>

      {/* Header & Scores Section */}
      <div className="ur-top-dashboard">
        <div className="hud-top-row">

          {/* Product image */}
          <div className="hud-product-hero ur-in ur-pop" style={d(T.thumb)}>
            {activeProduct?.image ? (
              <img src={activeProduct.image} alt={activeProduct.name} className="hud-thumb-hero" loading="lazy" />
            ) : (
              <div className="hud-thumb-hero placeholder"><FlaskConical size={44} aria-hidden="true" /></div>
            )}
          </div>

          {/* Titles & verdict. No element in this column may carry a transform: the name's landing spot is measured. */}
          <div className="hud-product-details">
            <div className="hud-titles">
              <span className="hud-brand ur-in" style={d(T.brand)}>{activeProduct?.brand || 'Wathiq Engine'}</span>
              <h2 className="hud-name">{activeProduct?.name || 'Custom Formula'}</h2>
              <span className="hud-cat ur-in" style={d(T.cat)}><ShieldCheck size={14} aria-hidden="true" /> {activeProduct?.category?.label || 'Verified Analysis'}</span>
            </div>

            <div className="hud-verdict-badge ur-in" style={d(T.verdict)}>
              <p className="hud-verdict-text">{analysisResult.verdict}</p>
            </div>
          </div>

          {/* Scores & actions */}
          <div className="hud-metrics-actions">
            <div className="hud-scores-widget">
              <div className="hud-score-compact ur-in" style={d(T.ringA - 120)}>
                <HUDProgress value={analysisResult.efficacyScore} size={76} color={efficacyColor} delay={T.ringA} />
                <div className="hud-score-labels">
                  <span className="hud-score-title">{isAr ? 'الفعالية' : 'Efficacy'}</span>
                  <span className="hud-score-tag" style={{ color: efficacyColor }}>{efficacyLevel.label}</span>
                </div>
              </div>
              <div className="hud-score-divider" />
              <div className="hud-score-compact ur-in" style={d(T.ringB - 120)}>
                <HUDProgress value={analysisResult.safetyScore} size={76} color={safetyColor} delay={T.ringB} />
                <div className="hud-score-labels">
                  <span className="hud-score-title">{isAr ? 'الأمان' : 'Safety'}</span>
                  <span className="hud-score-tag" style={{ color: safetyColor }}>{safetyLevel.label}</span>
                </div>
              </div>
            </div>

            <button className="btn-glass hud-save-btn icon-only ur-in ur-pop" style={d(T.save)} onClick={onSaveClick} title={isAr ? 'حفظ' : 'Save'} aria-label={isAr ? 'حفظ التقرير' : 'Save report'}>
              <Heart size={22} aria-hidden="true" />
            </button>
          </div>

        </div>
      </div>

      {/* Hairline that draws itself in from the reading-start edge, like the hero's search baseline */}
      {hasClaims && <hr className="ur-divider" style={d(T.divider)} />}

      {/* Marketing claims. Kept on a deep-green panel so its (dark-theme) styling stays legible on the light surface. */}
      {hasClaims && (
        <div className="ur-claims-panel ur-in" style={d(T.claims)}>
          <MarketingClaimsSection marketingResults={analysisResult.marketingResults} isAr={isAr} />
        </div>
      )}

      <hr className="ur-divider" style={d(T.claims + 150)} />

      {/* Footer (INCI toggle & CTA) */}
      <div className="ur-footer-section ur-in" style={d(T.footer)}>
        <div className="sleek-inci-toggle-container">
          <button className="sleek-inci-btn" onClick={() => setShowIngredients(!showIngredients)} aria-expanded={showIngredients} aria-controls="wathiq-inci-panel">
            <Beaker size={18} aria-hidden="true" />
            <span>{isAr ? 'عرض تحليل قائمة المكونات الكاملة (INCI)' : 'View Complete INCI Analysis'}</span>
            <ChevronDown size={18} className={`toggle-chevron ${showIngredients ? 'rotated' : ''}`} aria-hidden="true" />
          </button>

          <div id="wathiq-inci-panel" className={`css-accordion ${showIngredients ? 'expanded' : ''}`}>
            <div className="css-accordion-inner">
              <div className="sleek-inci-grid">
                {analysisResult.ingredientList.map((ing, idx) => (
                  <span key={idx} className="sleek-inci-chip" style={{ '--i': Math.min(idx, 40) }}>
                    <Check size={14} aria-hidden="true" /> {ing.name || ing.id}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="sleek-report-cta">
          <button type="button" className="btn-primary large sleek-cta" onClick={onSaveClick}>
            <Sparkles size={20} aria-hidden="true" />
            <span>{isAr ? 'احصل على التقرير الشخصي لبشرتك' : 'Get Personalized Report'}</span>
            <div className="shine-effect" aria-hidden="true" />
          </button>
        </div>
      </div>

    </section>
  );
}