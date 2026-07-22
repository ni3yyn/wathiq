import React, { useState, useEffect } from 'react';
import { AlertTriangle, Check, CheckCircle2, Info, XCircle, Zap, User, Activity, Heart } from 'lucide-react';
import { useWathiqAnalysis } from './useWathiqAnalysis';

function themeFor(safetyScore, matchStatus) {
  if (matchStatus === 'danger' || safetyScore < 40) {
    return { cls: 'wtb-danger', Icon: XCircle, title: 'غير مناسب لاحتياجاتك' };
  }
  if (matchStatus === 'warning' || safetyScore < 75) {
    return { cls: 'wtb-warning', Icon: AlertTriangle, title: 'يحتوي على ملاحظات' };
  }
  return { cls: 'wtb-good', Icon: CheckCircle2, title: 'آمن ومناسب لاحتياجاتك' };
}

function alertIcon(type) {
  if (type === 'good')    return <Check size={14} />;
  if (type === 'warning') return <Info  size={14} />;
  return <AlertTriangle size={14} />;
}

const SKIN_TYPES = [
  { id: 'normal', label: 'عادية' },
  { id: 'oily',   label: 'دهنية' },
  { id: 'dry',    label: 'جافة' },
  { id: 'combo',  label: 'مختلطة' }
];

const CONDITIONS = [
  { id: 'acne_prone', label: 'حب الشباب' },
  { id: 'sensitive_skin', label: 'بشرة حساسة' },
  { id: 'rosacea_prone', label: 'الوردية' },
  { id: 'eczema', label: 'الأكزيما' },
  { id: 'pregnancy_nursing', label: 'الحمل والرضاعة' }
];

const ALLERGIES = [
  { id: 'nuts', label: 'المكسرات' },
  { id: 'fragrance', label: 'العطور' },
  { id: 'soy', label: 'الصويا' },
  { id: 'salicylates', label: 'الساليسيلات' }
];

export default function WathiqTrustWidget({
  apiUrl,
  storeId,
  productType,
  ingredients,
  userProfile: initialProfile = { skinType: 'oily', conditions: [], allergies: [] },
  selectedClaims,
  autoRun = false,
}) {
  const { run, retry, isLoading, result, error } = useWathiqAnalysis({ apiUrl, storeId });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [profile, setProfile] = useState(initialProfile);

  useEffect(() => {
    if (autoRun) {
      run({ ingredients, productType, userProfile: profile, selectedClaims });
    }
  }, [productType, JSON.stringify(ingredients), autoRun]);

  const handleToggleCondition = (id) => {
    const list = profile.conditions || [];
    const next = list.includes(id) ? list.filter(c => c !== id) : [...list, id];
    setProfile({ ...profile, conditions: next });
  };

  const handleToggleAllergy = (id) => {
    const list = profile.allergies || [];
    const next = list.includes(id) ? list.filter(a => a !== id) : [...list, id];
    setProfile({ ...profile, allergies: next });
  };

  const handleScanNow = () => {
    setIsModalOpen(false);
    run({ ingredients, productType, userProfile: profile, selectedClaims });
  };

  return (
    <div className="wathiq-react-widget" style={{ fontFamily: "'Tajawal', sans-serif", direction: 'rtl' }}>
      {/* Loading state */}
      {isLoading && (
        <div className="wtb-loading" style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center', padding: '16px', color: '#5A9C84', fontWeight: 'bold' }}>
          <div className="wtb-spinner" style={{ width: '20px', height: '20px', border: '3px solid rgba(90,156,132,.2)', borderTopColor: '#5A9C84', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
          <span>جاري تحليل الأمان والملاءمة…</span>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="wtb-box wtb-danger" style={{ padding: '16px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', color: '#b91c1c' }}>
          <p>{error}</p>
          <button type="button" className="wtb-retry-btn" onClick={retry} style={{ marginTop: '8px', background: '#b91c1c', color: '#fff', border: 'none', padding: '6px 14px', borderRadius: '8px', cursor: 'pointer' }}>
            حاول مرة أخرى
          </button>
        </div>
      )}

      {/* Trigger Button (before result) */}
      {!result && !isLoading && !error && (
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          style={{
            width: '100%', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '12px',
            padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            cursor: 'pointer', fontFamily: 'inherit', fontWeight: 'bold'
          }}
        >
          <span>افحص الملاءمة مع وثيق (Scan with Wathiq)</span>
          <span style={{ background: 'rgba(90,156,132,0.15)', color: '#047857', padding: '4px 10px', borderRadius: '50px', fontSize: '0.78rem' }}>
            🔍 فحص الأمان
          </span>
        </button>
      )}

      {/* Result Display */}
      {result && !isLoading && (() => {
        const theme = themeFor(result.safetyScore, result.matchStatus);
        const ThemeIcon = theme.Icon;

        return (
          <div className={`wtb-box ${theme.cls}`} style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', background: '#fff' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '4px' }}>🔍 محلل بواسطة وثيق</div>
            <div className="wtb-score" style={{ fontWeight: 'bold', marginBottom: '8px' }}>مستوى الأمان: {result.safetyScore}%</div>
            <div className="wtb-verdict" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', fontSize: '1rem', marginBottom: '8px' }}>
              <ThemeIcon size={18} />
              <span>{theme.title}</span>
            </div>
            {result.alerts?.slice(0, 3).map((alert, i) => (
              <div key={i} className={`wtb-alert wtb-alert-${alert.type}`} style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', fontSize: '0.82rem', marginTop: '4px' }}>
                {alertIcon(alert.type)}
                <span>{alert.text}</span>
              </div>
            ))}

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              style={{
                marginTop: '12px', width: '100%', background: 'transparent', border: '1px dashed #cbd5e1',
                padding: '8px', borderRadius: '8px', cursor: 'pointer', color: '#64748b', fontSize: '0.8rem', fontFamily: 'inherit'
              }}
            >
              ⚙️ تعديل التفضيلات (Scan with Wathiq)
            </button>
          </div>
        );
      })()}

      {/* Modal Popup */}
      {isModalOpen && (
        <div
          onClick={() => setIsModalOpen(false)}
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(4px)',
            zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#fff', borderRadius: '20px', width: '100%', maxWidth: '460px',
              maxHeight: '85vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', textAlign: 'right'
            }}
          >
            {/* Modal Header */}
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>افحص الملاءمة والأمان مع وثيق</span>
              <button type="button" onClick={() => setIsModalOpen(false)} style={{ background: '#f1f5f9', border: 'none', width: '30px', height: '30px', borderRadius: '50%', cursor: 'pointer' }}>
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px', flex: 1 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 'bold', marginBottom: '6px', color: '#475569' }}>
                  نوع البشرة:
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {SKIN_TYPES.map(st => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setProfile({ ...profile, skinType: st.id })}
                      style={{
                        padding: '6px 14px', borderRadius: '50px', fontSize: '0.78rem', cursor: 'pointer', fontFamily: 'inherit',
                        border: '1px solid',
                        borderColor: profile.skinType === st.id ? '#10b981' : '#cbd5e1',
                        background: profile.skinType === st.id ? '#d1fae5' : '#f1f5f9',
                        color: profile.skinType === st.id ? '#047857' : '#475569'
                      }}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 'bold', marginBottom: '6px', color: '#475569' }}>
                  الحالات الصحية (اختياري):
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {CONDITIONS.map(cond => {
                    const active = (profile.conditions || []).includes(cond.id);
                    return (
                      <button
                        key={cond.id}
                        type="button"
                        onClick={() => handleToggleCondition(cond.id)}
                        style={{
                          padding: '6px 14px', borderRadius: '50px', fontSize: '0.78rem', cursor: 'pointer', fontFamily: 'inherit',
                          border: '1px solid',
                          borderColor: active ? '#10b981' : '#cbd5e1',
                          background: active ? '#d1fae5' : '#f1f5f9',
                          color: active ? '#047857' : '#475569'
                        }}
                      >
                        {cond.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 'bold', marginBottom: '6px', color: '#475569' }}>
                  الحساسيات (اختياري):
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {ALLERGIES.map(alg => {
                    const active = (profile.allergies || []).includes(alg.id);
                    return (
                      <button
                        key={alg.id}
                        type="button"
                        onClick={() => handleToggleAllergy(alg.id)}
                        style={{
                          padding: '6px 14px', borderRadius: '50px', fontSize: '0.78rem', cursor: 'pointer', fontFamily: 'inherit',
                          border: '1px solid',
                          borderColor: active ? '#ef4444' : '#cbd5e1',
                          background: active ? '#fee2e2' : '#f1f5f9',
                          color: active ? '#b91c1c' : '#475569'
                        }}
                      >
                        {alg.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Sticky Modal Bottom Footer */}
            <div style={{ position: 'sticky', bottom: 0, background: '#fff', padding: '14px 20px', borderTop: '1px solid #f1f5f9' }}>
              <button
                type="button"
                onClick={handleScanNow}
                style={{
                  width: '100%', background: '#5A9C84', color: '#fff', border: 'none', padding: '14px',
                  borderRadius: '12px', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer', fontFamily: 'inherit'
                }}
              >
                ⚡ افحص الآن (Scan Now)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
