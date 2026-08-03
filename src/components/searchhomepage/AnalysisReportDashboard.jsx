import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { ShieldCheck, Heart, Beaker, ChevronDown, Check, Sparkles, FlaskConical } from 'lucide-react';
import MarketingClaimsSection from './MarketingClaimsSection';
import './AnalysisReportDashboard.css';

// ══════════════════════════════════════════════════════════════
// UTILITIES
// ══════════════════════════════════════════════════════════════
const useCountUp = (target, duration = 1200) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setValue(target);
      return;
    }
    let raf;
    const start = performance.now();
    const from = 0;
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(from + (target - from) * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return value;
};

const getScoreLevel = (score, isAr) => {
  if (score >= 85) return { label: isAr ? 'ممتاز' : 'Excellent', tone: 'og-success' };
  if (score >= 65) return { label: isAr ? 'جيد' : 'Good', tone: 'og-success-alt' };
  if (score >= 45) return { label: isAr ? 'متوسط' : 'Fair', tone: 'og-warning' };
  return { label: isAr ? 'ضعيف' : 'Weak', tone: 'og-danger' };
};

// ══════════════════════════════════════════════════════════════
// HUD CIRCULAR PROGRESS COMPONENT
// Renders the number as SVG <text> with dominant-baseline="central"
// instead of HTML/CSS text, because SVG text-centering is based on
// the font's actual glyph metrics — not the line-box — so it lands
// dead-center regardless of font, weight, or size. This is the part
// that fixes the "never quite centered" issue for good.
// ══════════════════════════════════════════════════════════════
const HUDProgress = ({ value, color, size = 68 }) => {
  const displayValue = useCountUp(value);

  return (
    <div
      className="hud-circular-progress"
      style={{
        width: size, height: size, minWidth: size, minHeight: size, aspectRatio: '1 / 1',
        borderRadius: '50%', border: `2.5px solid ${color}`, position: 'relative',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        overflow: 'hidden', background: `${color}18`, boxSizing: 'border-box', flexShrink: 0
      }}
    >
      <svg
        className="hud-progress-val"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
        aria-hidden="true"
      >
        <text
          x="50%"
          y="50%"
          textAnchor="middle"
          dominantBaseline="central"
          fill={color}
          fontSize={size * 0.38}
          fontWeight="900"
          fontFamily="inherit"
          style={{ userSelect: 'none' }}
        >
          {displayValue}
        </text>
      </svg>
      {/* Visually hidden text for accessibility / copy-paste, since the
          visible number now lives inside the SVG */}
      <span className="hud-progress-val-sr" aria-hidden="false">
        {displayValue}
      </span>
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

  // Map tone strings to hex colors
  const toneMap = {
    'og-success': '#10b981',
    'og-success-alt': '#34d399',
    'og-warning': '#fbbf24',
    'og-danger': '#f43f5e'
  };

  return (
    <section ref={resultsRef} className="unified-report-container animate-fade-in-up" aria-label={isAr ? 'نتيجة التحليل' : 'Analysis result'}>

      {/* Header & Scores Section */}
      <div className="ur-top-dashboard">
        <div className="hud-top-row">

          {/* Left: Giant Product Image */}
          <div className="hud-product-hero">
            {activeProduct?.image ? (
              <img src={activeProduct.image} alt={activeProduct.name} className="hud-thumb-hero" loading="lazy" />
            ) : (
              <div className="hud-thumb-hero placeholder"><FlaskConical size={48} aria-hidden="true" /></div>
            )}
          </div>

          {/* Middle: Titles & Verdict Badge */}
          <div className="hud-product-details">
            <div className="hud-titles">
              <span className="hud-brand">{activeProduct?.brand || 'Wathiq Engine'}</span>
              <h2 className="hud-name">{activeProduct?.name || 'Custom Formula'}</h2>
              <span className="hud-cat"><ShieldCheck size={14} aria-hidden="true" /> {activeProduct?.category?.label || 'Verified Analysis'}</span>
            </div>

            <div className="hud-verdict-badge">
              <p className="hud-verdict-text">{analysisResult.verdict}</p>
            </div>
          </div>

          {/* Right: Scaled Scores & Actions */}
          <div className="hud-metrics-actions">
            <div className="hud-scores-widget">
              <div className="hud-score-compact">
                <HUDProgress value={analysisResult.efficacyScore} size={76} color={toneMap[efficacyLevel.tone] || '#10b981'} />
                <div className="hud-score-labels">
                  <span className="hud-score-title">{isAr ? 'الفعالية' : 'Efficacy'}</span>
                  <span className={`hud-score-tag og-text-${efficacyLevel.tone}`}>{efficacyLevel.label}</span>
                </div>
              </div>
              <div className="hud-score-divider" />
              <div className="hud-score-compact">
                <HUDProgress value={analysisResult.safetyScore} size={76} color={toneMap[safetyLevel.tone] || '#fbbf24'} />
                <div className="hud-score-labels">
                  <span className="hud-score-title">{isAr ? 'الأمان' : 'Safety'}</span>
                  <span className={`hud-score-tag og-text-${safetyLevel.tone}`}>{safetyLevel.label}</span>
                </div>
              </div>
            </div>

            <button className="btn-glass hud-save-btn icon-only" onClick={onSaveClick} title={isAr ? 'حفظ' : 'Save'} aria-label={isAr ? 'حفظ التقرير' : 'Save report'}>
              <Heart size={22} aria-hidden="true" />
            </button>
          </div>

        </div>
      </div>

      {/* Seamless Divider */}
      {analysisResult.marketingResults && analysisResult.marketingResults.length > 0 && <hr className="ur-divider" />}

      {/* Marketing Claims Verification */}
      <MarketingClaimsSection marketingResults={analysisResult.marketingResults} isAr={isAr} />

      <hr className="ur-divider" />

      {/* Footer (INCI Toggle & CTA) */}
      <div className="ur-footer-section">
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
                  <span key={idx} className="sleek-inci-chip">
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