import React, { useState, useEffect } from 'react';
import { X, Check, Sparkles, Loader2, Camera, FlaskConical, Download, CheckCircle2 } from 'lucide-react';
import { getClaimsByProductType } from '../analysisHelpers';
import wathiqLogo from '../../assets/wathiq-logo.png';
import './SearchHomeModals.css';

const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.wathiq.app";

// ══════════════════════════════════════════════════════════════
// HIGH-PERFORMANCE PURE CSS MODAL WRAPPER
// ══════════════════════════════════════════════════════════════
const BottomSheetModal = ({ isOpen, onClose, children, variantClass = "" }) => {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isVisible, setIsVisible] = useState(false);
  const modalRef = React.useRef(null);
  const startYRef = React.useRef(0);
  const draggingRef = React.useRef(false);
  const lastTranslateRef = React.useRef(0);
  const rafRef = React.useRef(null);

  useEffect(() => {
    let timer;
    let raf;

    if (isOpen) {
      setShouldRender(true);
      timer = setTimeout(() => {
        raf = requestAnimationFrame(() => setIsVisible(true));
      }, 15);
    } else {
      setIsVisible(false);
      timer = setTimeout(() => setShouldRender(false), 250);
    }

    return () => {
      clearTimeout(timer);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [isOpen]);

  // Touch handlers for swipe-down-to-close on mobile bottom sheets
  const handleTouchStart = (e) => {
    if (!modalRef.current) return;
    if (e.touches.length !== 1) return;
    // only start drag if scroll is at top
    if (modalRef.current.scrollTop > 0) return;
    startYRef.current = e.touches[0].clientY;
    draggingRef.current = true;
    lastTranslateRef.current = 0;
    modalRef.current.style.transition = 'none';
  };

  const handleTouchMove = (e) => {
    if (!draggingRef.current || e.touches.length !== 1) return;
    const dy = Math.max(0, e.touches[0].clientY - startYRef.current);
    lastTranslateRef.current = dy;
    if (modalRef.current) {
      // move the modal down by dy pixels
      modalRef.current.style.transform = `translate3d(0, ${dy}px, 0)`;
    }
  };

  const handleTouchEnd = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    const threshold = 80; // px to consider as swipe-down
    const dy = lastTranslateRef.current || 0;
    if (modalRef.current) modalRef.current.style.transition = '';
    if (dy > threshold) {
      // animate out and close
      if (modalRef.current) modalRef.current.style.transform = `translate3d(0, 100%, 0)`;
      // small timeout to allow animation to be visible
      setTimeout(() => {
        if (typeof onClose === 'function') onClose();
        if (modalRef.current) modalRef.current.style.transform = '';
      }, 180);
    } else {
      // reset
      if (modalRef.current) modalRef.current.style.transform = '';
    }
  };

  useEffect(() => {
    // Ensure we reset transform when modal is opened/closed externally
    if (!modalRef.current) return;
    if (isOpen) {
      modalRef.current.style.transform = '';
    } else {
      modalRef.current.style.transform = '';
    }
  }, [isOpen]);

  if (!shouldRender) return null;

  return (
    <div className={`sleek-modal-overlay ${isVisible ? 'is-visible' : ''}`} onClick={onClose}>
      <div
        ref={modalRef}
        className={`sleek-modal bottom-sheet ${variantClass} ${isVisible ? 'is-visible' : ''}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {children}
      </div>
    </div>
  );
};


// ══════════════════════════════════════════════════════════════
// MAIN MODALS COMPONENT
// ══════════════════════════════════════════════════════════════
export default function SearchHomeModals({
  isAr,
  analyzing,
  // Options Modal
  showOptionsModal,
  setShowOptionsModal,
  pendingProduct,
  selectedClaims,
  setSelectedClaims,
  analyzeProduct,
  // Paste Modal
  showPasteModal,
  setShowPasteModal,
  pasteCategory,
  setPasteCategory,
  pasteIngredients,
  setPasteIngredients,
  handlePasteSubmit,
  // Scan Modal
  showScanModal,
  setShowScanModal,
  selectedImageName,
  setSelectedImageFile,
  setSelectedImageName,
  handleImageProcess,
  scanError,
  // Conversion Modal
  showConversionModal,
  setShowConversionModal
}) {

  // Local helper for toggling claims
  const toggleClaim = (claim) => {
    setSelectedClaims(prev =>
      prev.includes(claim) ? prev.filter(c => c !== claim) : [...prev, claim]
    );
  };

  return (
    <>
      {/* 1. OPTIONS MODAL (CLAIMS SELECTOR) */}
      <BottomSheetModal isOpen={showOptionsModal && pendingProduct !== null} onClose={() => setShowOptionsModal(false)}>
        {pendingProduct && (
          <>
            <div className="sheet-drag-handle" aria-hidden="true" />

            <div className="sleek-modal-head">
              <div className="sleek-modal-prod-info">
                {pendingProduct.image ? (
                  <img src={pendingProduct.image} alt={pendingProduct.name} className="sleek-modal-thumb" />
                ) : (
                  <div className="sleek-modal-thumb placeholder"><FlaskConical size={20} aria-hidden="true" /></div>
                )}
                <div>
                  <span className="sleek-modal-brand">{pendingProduct.brand}</span>
                  <h3 className="sleek-modal-title">{pendingProduct.name}</h3>
                </div>
              </div>
              <button type="button" className="sleek-close-btn" onClick={() => setShowOptionsModal(false)} aria-label={isAr ? 'إغلاق' : 'Close'}><X size={16} /></button>
            </div>

            <div className="sleek-claims-selector-flat">
              <div className="sleek-claims-selector-head">
                <span className="sleek-claims-selector-title">{isAr ? 'حدد الادعاءات للتحقق منها:' : 'Select Claims:'}</span>
                <div className="sleek-claims-actions">
                  <button type="button" onClick={() => setSelectedClaims(getClaimsByProductType(pendingProduct.category?.id || 'skin_serum'))}>{isAr ? 'تحديد الكل' : 'Select All'}</button>
                  <span>•</span>
                  <button type="button" onClick={() => setSelectedClaims([])}>{isAr ? 'مسح' : 'Clear'}</button>
                </div>
              </div>

              <div className="sleek-claims-chips">
                {getClaimsByProductType(pendingProduct.category?.id || 'skin_serum').map((claim, idx) => {
                  const isSelected = selectedClaims.includes(claim);
                  return (
                    <button key={idx} type="button" className={`sleek-chip-toggle ${isSelected ? 'active' : ''}`} onClick={() => toggleClaim(claim)} aria-pressed={isSelected}>
                      {isSelected && <Check size={12} aria-hidden="true" />}
                      <span>{claim}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="sleek-modal-foot">
              <button type="button" className="btn-glass" onClick={() => setShowOptionsModal(false)} disabled={analyzing}>
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={analyzing}
                onClick={() => analyzeProduct({...pendingProduct, selectedClaims})}
              >
                {analyzing ? (
                  <Loader2 size={16} className="spin-icon" aria-hidden="true" />
                ) : (
                  <Sparkles size={15} aria-hidden="true" />
                )}
                <span>
                  {analyzing
                    ? (isAr ? 'جاري الفحص...' : 'Analyzing...')
                    : (isAr ? `فحص (${selectedClaims.length})` : `Analyze (${selectedClaims.length})`)}
                </span>
              </button>
            </div>
          </>
        )}
      </BottomSheetModal>

      {/* 2. PASTE MODAL */}
      <BottomSheetModal isOpen={showPasteModal} onClose={() => setShowPasteModal(false)}>
        <div className="sheet-drag-handle" aria-hidden="true" />

        <div className="sleek-modal-head">
          <h3 className="sleek-modal-main-title">{isAr ? 'لصق المكونات (INCI)' : 'Paste Ingredients'}</h3>
          <button type="button" className="sleek-close-btn" onClick={() => setShowPasteModal(false)} aria-label={isAr ? 'إغلاق' : 'Close'}><X size={16} /></button>
        </div>

        <div className="sleek-input-group">
          <label htmlFor="wathiq-paste-category">{isAr ? 'فئة المنتج:' : 'Product Category:'}</label>
          <select id="wathiq-paste-category" className="glass-select" value={pasteCategory} onChange={(e) => { setPasteCategory(e.target.value); setSelectedClaims([]); }}>
            <option value="skin_serum">سيروم بشرة (Skin Serum)</option>
            <option value="cleanser">غسول بشرة (Cleanser)</option>
            <option value="lotion_cream">كريم / لوشن (Lotion / Cream)</option>
            <option value="sunscreen">واقي شمس (Sunscreen)</option>
            <option value="toner">تونر (Toner)</option>
            <option value="eye_cream">كريم عيون (Eye Cream)</option>
            <option value="mask">ماسك بشرة (Face Mask)</option>
            <option value="scrub">مقشر (Scrub)</option>
            <option value="shampoo">شامبو شعر (Shampoo)</option>
            <option value="conditioner">بلسم شعر (Conditioner)</option>
            <option value="hair_mask">ماسك شعر (Hair Mask)</option>
            <option value="hair_serum">سيروم شعر (Hair Serum)</option>
            <option value="oil_blend">خلطة زيوت (Oil Blend)</option>
            <option value="body_wash">غسول جسم (Body Wash)</option>
          </select>
        </div>

        <div className="sleek-claims-selector-flat">
          <span className="sleek-claims-selector-title">{isAr ? 'الادعاءات:' : 'Claims:'}</span>
          <div className="sleek-claims-chips">
            {getClaimsByProductType(pasteCategory).map((claim, idx) => {
              const isSelected = selectedClaims.includes(claim);
              return (
                <button key={idx} type="button" className={`sleek-chip-toggle ${isSelected ? 'active' : ''}`} onClick={() => toggleClaim(claim)} aria-pressed={isSelected}>
                  {isSelected && <Check size={12} aria-hidden="true" />}
                  <span>{claim}</span>
                </button>
              );
            })}
          </div>
        </div>

        <textarea id="wathiq-paste-textarea" className="sleek-textarea" placeholder="Aqua, Niacinamide, Glycerin, Zinc PCA..." value={pasteIngredients} onChange={(e) => setPasteIngredients(e.target.value)} />

        <div className="sleek-modal-foot">
          <button type="button" className="btn-glass" onClick={() => setShowPasteModal(false)} disabled={analyzing}>
            {isAr ? 'إلغاء' : 'Cancel'}
          </button>
          <button type="button" className="btn-primary" onClick={handlePasteSubmit} disabled={analyzing}>
            {analyzing ? (
              <Loader2 size={16} className="spin-icon" aria-hidden="true" />
            ) : (
              <Sparkles size={15} aria-hidden="true" />
            )}
            <span>{analyzing ? (isAr ? 'جاري الفحص...' : 'Analyzing...') : (isAr ? 'فحص فوري' : 'Start Scan')}</span>
          </button>
        </div>
      </BottomSheetModal>

      {/* 3. SCAN MODAL */}
      <BottomSheetModal isOpen={showScanModal} onClose={() => setShowScanModal(false)}>
        <div className="sheet-drag-handle" aria-hidden="true" />

        <div className="sleek-modal-head">
          <h3 className="sleek-modal-main-title">{isAr ? 'تصوير المكونات' : 'Scan Ingredients'}</h3>
          <button type="button" className="sleek-close-btn" onClick={() => setShowScanModal(false)} aria-label={isAr ? 'إغلاق' : 'Close'}><X size={16} /></button>
        </div>

        <div className="sleek-dropzone-clean" onClick={() => document.getElementById('scan-file-input').click()} role="button" tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') document.getElementById('scan-file-input').click(); }}>
          <Camera size={32} className="dropzone-icon" aria-hidden="true" />
          <p>{selectedImageName || (isAr ? 'انقري لاختيار صورة المكونات' : 'Click to select image')}</p>
          <span>PNG, JPG, WEBP</span>
          <input
            type="file" accept="image/*" style={{display: 'none'}} id="scan-file-input"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                setSelectedImageFile(e.target.files[0]);
                setSelectedImageName(e.target.files[0].name);
              }
            }}
          />
        </div>

        {scanError && (
          <div className="scan-error-note" role="alert" aria-live="assertive">
            {scanError}
          </div>
        )}

        <div className="sleek-modal-foot">
          <button type="button" className="btn-glass" onClick={() => setShowScanModal(false)} disabled={analyzing}>
            {isAr ? 'إلغاء' : 'Cancel'}
          </button>
          <button type="button" className="btn-primary" onClick={handleImageProcess} disabled={analyzing}>
            {analyzing ? (
              <Loader2 size={16} className="spin-icon" aria-hidden="true" />
            ) : (
              <Sparkles size={15} aria-hidden="true" />
            )}
            <span>{analyzing ? (isAr ? 'جاري التحليل...' : 'Analyzing...') : (isAr ? 'تحليل الصورة' : 'Analyze')}</span>
          </button>
        </div>
      </BottomSheetModal>

      {/* 4. CONVERSION MODAL */}
      <BottomSheetModal isOpen={showConversionModal} onClose={() => setShowConversionModal(false)} variantClass="conversion-variant">
        <div className="sheet-drag-handle" aria-hidden="true" />

        <div className="conversion-modal-header">
          <img src={wathiqLogo} alt="وثيق" className="conversion-logo-badge" />
          <h3 className="conversion-title">{isAr ? 'افتحي تجربة وثيق الكاملة' : 'Unlock Full Wathiq App'}</h3>
          <p className="conversion-sub">{isAr ? 'احصل على ميزات التخصيص والمتابعة في التطبيق:' : 'Get full features in the official mobile app:'}</p>
        </div>

        <div className="conversion-features-list">
          {[
            isAr ? 'توافق مخصص لبشرتك وفروة رأسك' : 'Personalized skin compatibility',
            isAr ? 'باني الروتين اليومي الذكي' : 'Routine Builder',
            isAr ? 'ماسح المكونات السريع بالكاميرا' : 'Ingredient Scanner',
            isAr ? 'مقارنة المنتجات وحفظ المفضلة' : 'Product Comparisons & Favorites'
          ].map((txt, i) => (
            <div key={i} className="conversion-feature-item">
              <CheckCircle2 size={15} className="conversion-check-icon" aria-hidden="true" />
              <span>{txt}</span>
            </div>
          ))}
        </div>

        <div className="conversion-actions">
          <a href={PLAY_STORE_URL} target="_blank" rel="noreferrer" className="btn-primary w-full">
            <Download size={16} aria-hidden="true" />
            <span>{isAr ? 'تنزيل التطبيق' : 'Download App'}</span>
          </a>
          <button type="button" className="sleek-close-text w-full mt-2" onClick={() => setShowConversionModal(false)}>
            {isAr ? 'ربما لاحقاً' : 'Maybe Later'}
          </button>
        </div>
      </BottomSheetModal>
    </>
  );
}