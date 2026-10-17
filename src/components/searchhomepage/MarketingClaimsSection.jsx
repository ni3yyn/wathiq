import React, { useState, useId } from 'react';
import { Sparkles, CheckCircle2, AlertTriangle, XCircle, ChevronDown } from 'lucide-react';
import './MarketingClaimsSection.css';
// ══════════════════════════════════════════════════════════════
// INDIVIDUAL CLAIM ROW (ACCORDION)
// ══════════════════════════════════════════════════════════════
const MarketingClaimRow = ({ item, isAr, index = 0 }) => {
  const [expanded, setExpanded] = useState(false);
  const panelId = `claim-panel-${useId().replace(/:/g, '')}`; // stable across renders and safe for SSR

  const cleanStatusText = (text) => (text ? text.toString().replace(/[✅🌿⚖️❌🚫⚠️]/g, '').trim() : '');

  const getStatusConfig = (statusRaw, confidence) => {
    const s = statusRaw ? statusRaw.toString() : '';
    if (s.includes('مبالغة') || s.includes('تناقض') || s.includes('لا توجد') || s.includes('فارغ') || s.includes('وهمي')) {
      return { colorClass: 'og-danger', Icon: XCircle };
    }
    if (s.includes('محقق')) {
      return { colorClass: 'og-success', Icon: CheckCircle2 };
    }
    if (s.includes('جزئي') || s.includes('Angel') || s.includes('تركيز') || s.includes('منخفض') || s.includes('دون الفعال')) {
      return { colorClass: 'og-warning', Icon: AlertTriangle };
    }
    if (confidence === 'منخفضة' || confidence === 'معدومة') {
      return { colorClass: 'og-danger', Icon: XCircle };
    }
    if (confidence === 'متوسطة') {
      return { colorClass: 'og-warning', Icon: AlertTriangle };
    }
    return { colorClass: 'og-success', Icon: CheckCircle2 };
  };

  const { Icon, colorClass } = getStatusConfig(item?.status, item?.confidence);
  const cleanStatus = cleanStatusText(item?.status);

  const isLowConcentrationClaim = cleanStatus.includes('Angel') || 
                                  cleanStatus.includes('دون الفعال') || 
                                  (cleanStatus.includes('تركيز') && cleanStatus.includes('منخفض'));

  const rawEvidence = [...(item?.proven || []), ...(item?.traditionallyProven || [])];
  const strongEvidence = [];
  const weakEvidence = [];

  const seenIds = new Set();

  rawEvidence.forEach(ev => {
    const isObj = typeof ev === 'object' && ev !== null;
    const id = isObj ? ev.id : ev;
    
    if (seenIds.has(id)) return;
    seenIds.add(id);

    const name = isObj ? (ev.name || 'مكون غير معروف') : ev;
    const display = isObj ? (ev.concentrationDisplay || (ev.estimatedPct ? `~${ev.estimatedPct}%` : null)) : null;
    const benefit = isObj ? ev.benefit : null;
    const isTrace = isObj ? (ev.isTrace ?? false) : false;
    const estimatedPct = isObj ? (ev.estimatedPct || (parseFloat(display?.replace(/[^0-9.]/g, '')) || 0)) : 0;

    const isPotentActive = isObj && (
      ev.isPotentMicro || 
      (display && (display.includes('فعال') || display.includes('كافٍ'))) ||
      ev.dosageBadge === 'potent' ||
      ev.dosageBadge === 'optimal' ||
      ev.dosageBadge === 'effective'
    );

    const isClinicallyEffective = estimatedPct >= 1.0 || isPotentActive || (!isTrace && !isLowConcentrationClaim);

    if (isClinicallyEffective) {
      strongEvidence.push({ name, display, benefit, isTrace, isPotentActive });
    } else {
      weakEvidence.push({ name, display, benefit, isTrace, isPotentActive });
    }
  });

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setExpanded(!expanded);
    }
  };

  const hasDetailedReasons = Array.isArray(item?.reasons) && item.reasons.length > 0;

  return (
    <div className={`ur-claim-table-wrapper og-accent-${colorClass}${expanded ? ' is-open' : ''}`} style={{ '--i': index }}>
      <div
        className="ur-claim-main-row"
        onClick={() => setExpanded(!expanded)}
        onKeyDown={handleKeyDown}
        role="button"
        tabIndex={0}
        aria-expanded={expanded}
        aria-controls={panelId}
      >
        <div className="ur-col-claim">
          <Icon size={18} className={`og-icon-${colorClass} ur-claim-icon`} aria-hidden="true" />
          <span className="ur-claim-title">{item?.claim}</span>
        </div>

        <div className="ur-col-verdict">
          <span className={`ur-status-pill og-text-${colorClass} og-bg-pill-${colorClass}`}>
            {cleanStatus}
          </span>
          {item?.confidence && (
            <span className="ur-confidence-badge">
              {isAr ? `درجة الثقة: ${item.confidence}` : `Confidence: ${item.confidence}`}
            </span>
          )}
        </div>

        <div className="ur-col-actives">
          {strongEvidence.length > 0 || weakEvidence.length > 0 ? (
            <span className="ur-actives-text-preview">
              {[...strongEvidence, ...weakEvidence].slice(0, 3).map((e) => {
                const concStr = e.display ? ` (${e.display})` : '';
                return `${e.name}${concStr}`;
              }).join(' • ')}
              {([...strongEvidence, ...weakEvidence].length > 3) && (
                <span className="ur-text-more"> (+{[...strongEvidence, ...weakEvidence].length - 3})</span>
              )}
            </span>
          ) : (
            <span className="ur-no-actives">{isAr ? 'لا توجد مكونات مباشرة' : 'No direct actives'}</span>
          )}
        </div>

        <div className="ur-col-toggle">
          <ChevronDown size={18} className={`ur-toggle-chevron ${expanded ? 'rotated' : ''}`} aria-hidden="true" />
        </div>
      </div>

      <div 
        id={panelId} 
        role="region" 
        className={`css-accordion ${expanded ? 'expanded' : ''}`}
      >
        <div className="css-accordion-inner">
          <div className="ur-claim-expanded-inner">
            <div className="ur-explanation-box">
              <span className="ur-explanation-label">
                {isAr ? 'التحليل العلمي والتفاصيل:' : 'Scientific Analysis:'}
              </span>
              {hasDetailedReasons ? (
                <div className="ur-reasons-list">
                  {item.reasons.map((r, i) => {
                    const isRisk = r?.type === 'risk' || r?.type === 'negative';
                    const isCaveat = r?.type === 'caveat';
                    const IconComponent = isRisk ? XCircle : isCaveat ? AlertTriangle : CheckCircle2;
                    const iconColorClass = isRisk ? 'og-text-danger' : isCaveat ? 'og-text-warning' : 'og-text-success';
                    return (
                      <div key={`reason-${i}`} className="ur-reason-item">
                        <IconComponent size={15} className={`ur-reason-icon ${iconColorClass}`} aria-hidden="true" />
                        <span className="ur-reason-text">{r?.text || ''}</span>
                      </div>
                    );
                  })}
                </div>
              ) : item?.explanation ? (
                <p className="ur-claim-explanation">{item.explanation}</p>
              ) : null}
            </div>

            {Array.isArray(item?.userAdvice) && item.userAdvice.length > 0 && (
              <div className="ur-advice-box">
                <div className="ur-advice-header">
                  <Sparkles size={15} className="ur-advice-icon" aria-hidden="true" />
                  <strong>{isAr ? 'ماذا أفعل؟ (نصيحة الاستخدام)' : 'What to do?'}</strong>
                </div>
                <ul className="ur-advice-list">
                  {item.userAdvice.map((advice, i) => (
                    <li key={`advice-${i}`}>{advice}</li>
                  ))}
                </ul>
              </div>
            )}

            {strongEvidence.length > 0 && (
              <div className="ur-clean-actives-block">
                <span className="ur-clean-actives-label og-text-success">
                  <CheckCircle2 size={14} aria-hidden="true" />
                  <span>{isAr ? 'مكونات فعالة أساسية:' : 'Essential Actives:'}</span>
                </span>
                <p className="ur-clean-actives-list">
                  {strongEvidence.map((ing, i) => (
                    <span key={`strong-${i}`} className="ur-active-item">
                      <strong className="ur-active-name">{ing.name}</strong>
                      {ing.display && <span className="ur-active-conc"> ({ing.display})</span>}
                      {ing.benefit && <span className="ur-active-benefit"> — {ing.benefit}</span>}
                      {i < strongEvidence.length - 1 ? ' • ' : ''}
                    </span>
                  ))}
                </p>
              </div>
            )}

            {weakEvidence.length > 0 && (
              <div className="ur-clean-actives-block">
                <span className="ur-clean-actives-label og-text-warning">
                  <AlertTriangle size={14} aria-hidden="true" />
                  <span>{isAr ? 'تراكيز ثانوية / منخفضة:' : 'Secondary Traces:'}</span>
                </span>
                <p className="ur-clean-actives-list trace">
                  {weakEvidence.map((ing, i) => (
                    <span key={`weak-${i}`} className="ur-active-item">
                      <strong className="ur-active-name">{ing.name}</strong>
                      {ing.display && <span className="ur-active-conc warning"> ({ing.display})</span>}
                      {ing.benefit && <span className="ur-active-benefit"> — {ing.benefit}</span>}
                      {i < weakEvidence.length - 1 ? ' • ' : ''}
                    </span>
                  ))}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};


// ══════════════════════════════════════════════════════════════
// MAIN MARKETING CLAIMS SECTION CONTAINER
// ══════════════════════════════════════════════════════════════
// `delay` (ms) lets the report schedule this section on its own entrance timeline; rows then stagger after it.
export default function MarketingClaimsSection({ marketingResults, isAr, delay = 0 }) {
  if (!marketingResults || marketingResults.length === 0) return null;

  return (
    <div className="ur-claims-section" style={{ '--d': `${delay}ms` }}>
      <h3 className="ur-section-title">
        <Sparkles size={18} className="ur-title-icon" aria-hidden="true" />
        <span>{isAr ? 'الادعاءات التسويقية والمكونات الفعالة' : 'Marketing Claims & Actives'}</span>
        <span className="ur-count" aria-hidden="true">{marketingResults.length}</span>
      </h3>

      <div className="ur-claims-table-container">
        <div className="ur-claims-table-head" aria-hidden="true">
          <span className="ur-th col-claim">{isAr ? 'الادعاء' : 'Claim'}</span>
          <span className="ur-th col-verdict">{isAr ? 'النتيجة العلمية' : 'Verdict'}</span>
          <span className="ur-th col-actives">{isAr ? 'المكونات الفعالة' : 'Key Actives'}</span>
          <span className="ur-th col-toggle"></span>
        </div>

        <div className="ur-claims-table-body">
          {marketingResults.map((item, idx) => (
            <MarketingClaimRow key={idx} item={item} isAr={isAr} index={idx} />
          ))}
        </div>
      </div>
    </div>
  );
}