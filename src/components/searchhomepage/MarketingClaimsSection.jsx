import React, { useState, useId } from 'react';
import { Sparkles, CheckCircle2, AlertTriangle, XCircle, ChevronDown, Info } from 'lucide-react';
import './MarketingClaimsSection.css';

// ══════════════════════════════════════════════════════════════
// BACKEND CONTRACT
// v2 results (schema_version 2) carry: verdict {state,label,headline,tone}, reasons[].side/severity/meta,
// evidenceSections, methodNote, confidenceNote. v1 results (older backend / cached) carry none of them.
// Every read below falls back to the v1 behaviour, so both shapes render and nothing here can throw on a missing field.
// ══════════════════════════════════════════════════════════════
const METHOD_PREFIX = 'هذا الحكم مبني على ترتيب المكونات فقط';
const SIDE_BY_TYPE = { mechanism: 'for', positive: 'for', risk: 'against', negative: 'against', caveat: 'note' };
const TONE_TO_CLASS = { success: 'og-success', warning: 'og-warning', danger: 'og-danger', info: 'og-info' };
const TONE_ICON = { success: CheckCircle2, warning: AlertTriangle, danger: XCircle, info: Info };

const L = {
  support:  { ar: 'ما يدعم الادعاء', en: 'What supports it' },
  weakens:  { ar: 'ما يضعفه', en: 'What weakens it' },
  problem:  { ar: 'المشكلة', en: 'The problem' },
  notes:    { ar: 'ملاحظات', en: 'Notes' },
  analysis: { ar: 'التحليل العلمي والتفاصيل:', en: 'Scientific analysis:' },
  confidence: { ar: 'درجة الثقة', en: 'Confidence' },
  noActives: { ar: 'لا توجد مكونات مباشرة', en: 'No direct actives' },
  advice:   { ar: 'ماذا أفعل؟ (نصيحة الاستخدام)', en: 'What to do?' },
  essential: { ar: 'مكونات فعالة أساسية:', en: 'Essential actives:' },
  unverified: { ar: 'مكونات داعمة (الجرعة الفعالة غير محددة):', en: 'Supporting (effective dose not established):' },
  weak:     { ar: 'تراكيز ثانوية / منخفضة:', en: 'Minor / low amounts:' },
};
const tr = (key, isAr) => (L[key] ? (isAr ? L[key].ar : L[key].en) : key);

// ── Text helpers ───────────────────────────────────────────────
// "~10.00%" -> "~10%": precision the estimate cannot back is noise (the v2 backend already does this; v1 does not).
const roundNum = (m) => {
  const v = Number(m);
  if (!Number.isFinite(v)) return m;
  if (v >= 10) return String(Math.round(v));
  if (v >= 1) return String(Math.round(v * 10) / 10);
  return String(Math.round(v * 100) / 100);
};
const tidyDose = (s) => (typeof s === 'string' ? s.replace(/\d+(?:\.\d+)?/g, roundNum) : s);

// Latin names and numbers inside Arabic sentences are isolated so "(~5.68%)" and "(Parfum)" never reorder.
const ISOLATE_RX = /([A-Za-z][A-Za-z0-9\-+./ ]*[A-Za-z0-9]|~?\d+(?:[.,]\d+)?(?:–\d+(?:[.,]\d+)?)?%?)/g;
const Isolated = ({ text }) => {
  if (text == null || text === '') return null;
  return String(text).split(ISOLATE_RX).map((part, i) => (i % 2 === 1 ? <bdi key={i} dir="ltr">{part}</bdi> : part));
};

const cleanStatusText = (text) => (text ? text.toString().replace(/[✅🌿⚖️❌🚫⚠️]/g, '').trim() : '');

// ── v1 status -> tone (only used when the backend sends no verdict) ──
const legacyStatusConfig = (statusRaw, confidence) => {
  const s = statusRaw ? statusRaw.toString() : '';
  if (s.includes('مبالغة') || s.includes('تناقض') || s.includes('لا توجد') || s.includes('فارغ') || s.includes('وهمي')) return 'danger';
  if (s.includes('محقق')) return 'success';
  if (s.includes('جزئي') || s.includes('Angel') || s.includes('تركيز') || s.includes('منخفض') || s.includes('دون الفعال') || s.includes('مختلط') || s.includes('ملاءمة')) return 'warning';
  if (confidence === 'منخفضة' || confidence === 'معدومة') return 'danger';
  if (confidence === 'متوسطة') return 'warning';
  return 'success';
};

// Verdict view-model: ONE place that turns either backend shape into what the row renders.
const readVerdict = (item) => {
  const v = item?.verdict && typeof item.verdict === 'object' ? item.verdict : null;
  // Unknown or missing tone never defaults to green: it falls back to a neutral state.
  const tone = TONE_TO_CLASS[v?.tone] ? v.tone : (TONE_TO_CLASS[item?.tone] ? item.tone : (v ? 'info' : legacyStatusConfig(item?.status, item?.confidence)));
  return {
    tone,
    colorClass: TONE_TO_CLASS[tone],
    Icon: TONE_ICON[tone] || Info,
    label: (v?.label || cleanStatusText(item?.statusText || item?.status)),
    headline: v?.headline || '',
    state: v?.state || null,
  };
};

// Reasons: tag with side / severity even for v1 data, drop empties, keep the disclaimer out of the main list.
const readReasons = (item) => {
  const list = Array.isArray(item?.reasons) ? item.reasons : [];
  return list
    .filter(r => r && r.text)
    .map(r => {
      const side = r.side || (String(r.text).startsWith(METHOD_PREFIX) ? 'meta' : (SIDE_BY_TYPE[r.type] || 'for'));
      const severity = r.severity || (r.type === 'risk' || r.type === 'negative' ? 'major' : (r.type === 'caveat' ? 'minor' : 'info'));
      return { text: String(r.text), side, severity };
    });
};

// Evidence sections: the backend's own (v2) or the v1 split computed here.
const readSections = (item, isAr) => {
  if (Array.isArray(item?.evidenceSections) && item.evidenceSections.length > 0) {
    return item.evidenceSections.map(sec => ({
      key: sec.key,
      title: isAr ? (sec.title || tr(sec.key, true)) : tr(sec.key, false),
      items: (sec.items || []).map(e => ({ name: e.name, dose: tidyDose(e.doseText), benefit: e.benefit, tone: e.tone })),
    })).filter(sec => sec.items.length > 0);
  }
  const confidenceLow = /Angel|دون الفعال|تركيز.*منخفض/.test(cleanStatusText(item?.status));
  const strong = [], weak = [];
  const seen = new Set();
  [...(item?.proven || []), ...(item?.traditionallyProven || [])].forEach(ev => {
    const isObj = ev && typeof ev === 'object';
    const id = isObj ? ev.id : ev;
    if (seen.has(id)) return;
    seen.add(id);
    const display = isObj ? (ev.concentrationDisplay || (ev.estimatedPct ? `~${ev.estimatedPct}%` : null)) : null;
    const estimatedPct = isObj ? (ev.estimatedPct || (parseFloat(display?.replace(/[^0-9.]/g, '')) || 0)) : 0;
    const potent = isObj && (ev.isPotentMicro || (display && (display.includes('فعال') || display.includes('كافٍ'))) || ['potent', 'optimal', 'effective'].includes(ev.dosageBadge));
    const effective = estimatedPct >= 1.0 || potent || (!(isObj && ev.isTrace) && !confidenceLow);
    (effective ? strong : weak).push({ name: isObj ? (ev.name || 'مكون غير معروف') : ev, dose: tidyDose(display), benefit: isObj ? ev.benefit : null, tone: effective ? 'success' : 'warning' });
  });
  return [
    { key: 'essential', title: tr('essential', isAr), items: strong },
    { key: 'weak', title: tr('weak', isAr), items: weak },
  ].filter(sec => sec.items.length > 0);
};

const REASON_ICON = (r) => {
  if (r.side === 'against') return r.severity === 'minor' ? { I: AlertTriangle, c: 'og-text-warning' } : { I: XCircle, c: 'og-text-danger' };
  if (r.side === 'note' || r.side === 'meta') return { I: Info, c: 'ur-text-muted' };
  return { I: CheckCircle2, c: 'og-text-success' };
};

const ReasonRow = ({ r }) => {
  const { I, c } = REASON_ICON(r);
  return (
    <div className="ur-reason-item">
      <I size={15} className={`ur-reason-icon ${c}`} aria-hidden="true" />
      <span className="ur-reason-text"><Isolated text={r.text} /></span>
    </div>
  );
};

const ActiveItems = ({ items, trace }) => (
  <p className={`ur-clean-actives-list${trace ? ' trace' : ''}`}>
    {items.map((ing, i) => (
      <span key={`${ing.name}-${i}`} className="ur-active-item">
        <strong className="ur-active-name"><Isolated text={ing.name} /></strong>
        {ing.dose && <span className={`ur-active-conc${trace ? ' warning' : ''}`}> (<bdi dir="ltr">{ing.dose}</bdi>)</span>}
        {ing.benefit && <span className="ur-active-benefit"> — {ing.benefit}</span>}
        {i < items.length - 1 ? ' • ' : ''}
      </span>
    ))}
  </p>
);

// ══════════════════════════════════════════════════════════════
// INDIVIDUAL CLAIM ROW (ACCORDION)
// ══════════════════════════════════════════════════════════════
const MarketingClaimRow = ({ item, isAr, index = 0 }) => {
  const [expanded, setExpanded] = useState(false);
  const panelId = `claim-panel-${useId().replace(/:/g, '')}`;

  const verdict = readVerdict(item);
  // The headline is often the first sentence of a reason: show that sentence once, keep only what the reason adds.
  const headStem = verdict.headline.replace(/…$/, '').trim();
  const reasons = readReasons(item).flatMap((r) => {
    if (!headStem || r.side === 'meta' || !r.text.startsWith(headStem)) return [r];
    const rest = r.text.slice(headStem.length).replace(/^[\s.؟!؛…]+/, '').trim();
    return rest ? [{ ...r, text: rest }] : [];
  });
  const sections = readSections(item, isAr);

  const forReasons = reasons.filter(r => r.side === 'for');
  const againstReasons = reasons.filter(r => r.side === 'against');
  const noteReasons = reasons.filter(r => r.side === 'note');
  const metaText = item?.methodNote || reasons.find(r => r.side === 'meta')?.text || '';
  const hasDetailedReasons = reasons.length > 0;

  const mainSections = sections.filter(sec => sec.key !== 'weak');
  const weakSection = sections.find(sec => sec.key === 'weak');
  const previewItems = sections.flatMap(sec => sec.items);
  const againstIsMinor = againstReasons.length > 0 && againstReasons.every(r => r.severity === 'minor');
  const againstTitle = againstIsMinor || verdict.tone === 'warning' ? tr('weakens', isAr) : tr('problem', isAr);
  const twoColumns = againstReasons.length > 0 && (forReasons.length > 0 || mainSections.length > 0);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setExpanded(!expanded); }
  };

  return (
    <div className={`ur-claim-table-wrapper og-accent-${verdict.colorClass}${expanded ? ' is-open' : ''}`} style={{ '--i': index }}>
      <div className="ur-claim-main-row" onClick={() => setExpanded(!expanded)} onKeyDown={handleKeyDown} role="button" tabIndex={0} aria-expanded={expanded} aria-controls={panelId}>
        <div className="ur-col-claim">
          <verdict.Icon size={18} className={`og-icon-${verdict.colorClass} ur-claim-icon`} aria-hidden="true" />
          <span className="ur-claim-title">{item?.claim}</span>
        </div>

        <div className="ur-col-verdict">
          <span className={`ur-status-pill og-text-${verdict.colorClass} og-bg-pill-${verdict.colorClass}`}>{verdict.label}</span>
          {item?.confidence && (
            <span className="ur-confidence-badge" title={item?.confidenceNote || undefined}>
              {tr('confidence', isAr)}: {item.confidence}
            </span>
          )}
        </div>

        <div className="ur-col-actives">
          {previewItems.length > 0 ? (
            <span className="ur-actives-text-preview">
              {previewItems.slice(0, 3).map((e, i) => (
                <React.Fragment key={`${e.name}-${i}`}>
                  {i > 0 && ' • '}<Isolated text={e.name} />{e.dose && <> (<bdi dir="ltr">{e.dose}</bdi>)</>}
                </React.Fragment>
              ))}
              {previewItems.length > 3 && <span className="ur-text-more"> (+{previewItems.length - 3})</span>}
            </span>
          ) : (
            <span className="ur-no-actives">{tr('noActives', isAr)}</span>
          )}
        </div>

        <div className="ur-col-toggle">
          <ChevronDown size={18} className={`ur-toggle-chevron ${expanded ? 'rotated' : ''}`} aria-hidden="true" />
        </div>
      </div>

      <div id={panelId} role="region" className={`css-accordion ${expanded ? 'expanded' : ''}`}>
        <div className="css-accordion-inner">
          <div className="ur-claim-expanded-inner">
            {verdict.headline && <p className="ur-claim-headline"><Isolated text={verdict.headline} /></p>}

            <div className="ur-explanation-box">
              <span className="ur-explanation-label">{tr('analysis', isAr)}</span>

              {hasDetailedReasons ? (
                <div className={`ur-evidence-cols${twoColumns ? ' is-two' : ''}`}>
                  {(forReasons.length > 0 || mainSections.length > 0) && (
                    <div className="ur-ev-col is-for">
                      {twoColumns && <h4 className="ur-ev-title">{tr('support', isAr)}</h4>}
                      {forReasons.map((r, i) => <ReasonRow key={`f${i}`} r={r} />)}
                      {mainSections.map(sec => (
                        <div key={sec.key} className="ur-clean-actives-block">
                          <span className={`ur-clean-actives-label og-text-${sec.key === 'essential' || sec.key === 'unverified' ? 'success' : 'warning'}`}>
                            <CheckCircle2 size={14} aria-hidden="true" /><span>{sec.title}</span>
                          </span>
                          <ActiveItems items={sec.items} />
                        </div>
                      ))}
                    </div>
                  )}
                  {againstReasons.length > 0 && (
                    <div className={`ur-ev-col ${againstIsMinor ? 'is-against-minor' : 'is-against'}`}>
                      {twoColumns && <h4 className="ur-ev-title">{againstTitle}</h4>}
                      {againstReasons.map((r, i) => <ReasonRow key={`a${i}`} r={r} />)}
                    </div>
                  )}
                </div>
              ) : item?.explanation ? (
                <p className="ur-claim-explanation"><Isolated text={item.explanation} /></p>
              ) : null}

              {noteReasons.length > 0 && (
                <div className="ur-reasons-list ur-notes">
                  {noteReasons.map((r, i) => <ReasonRow key={`n${i}`} r={r} />)}
                </div>
              )}
            </div>

            {Array.isArray(item?.userAdvice) && item.userAdvice.length > 0 && (
              <div className="ur-advice-box">
                <div className="ur-advice-header">
                  <Sparkles size={15} className="ur-advice-icon" aria-hidden="true" />
                  <strong>{tr('advice', isAr)}</strong>
                </div>
                <ul className="ur-advice-list">
                  {item.userAdvice.map((advice, i) => <li key={`advice-${i}`}>{advice}</li>)}
                </ul>
              </div>
            )}

            {!hasDetailedReasons && mainSections.map(sec => (
              <div key={sec.key} className="ur-clean-actives-block">
                <span className="ur-clean-actives-label og-text-success"><CheckCircle2 size={14} aria-hidden="true" /><span>{sec.title}</span></span>
                <ActiveItems items={sec.items} />
              </div>
            ))}

            {weakSection && (
              <div className="ur-clean-actives-block">
                <span className="ur-clean-actives-label og-text-warning"><AlertTriangle size={14} aria-hidden="true" /><span>{weakSection.title}</span></span>
                <ActiveItems items={weakSection.items} trace />
              </div>
            )}

            {(item?.confidenceNote || metaText) && (
              <p className="ur-foot">
                <Info size={13} aria-hidden="true" />
                <span>{[item?.confidenceNote, metaText].filter(Boolean).join(' ')}</span>
              </p>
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