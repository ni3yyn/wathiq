// --- START OF FILE SearchHomePage.jsx ---

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search, Scan, Camera, FileText, Sparkles, CheckCircle2,
  ShieldCheck, FlaskConical, AlertTriangle, Download,
  X, Check, ChevronRight, Zap, Heart,
  ChevronDown, Leaf, XCircle, Beaker, Loader2,
  Eye, Fingerprint, Facebook, Instagram, Play, Droplets,
  Sun, Layers, MessageSquare, Award, BookOpen, Clock, Activity, Target, Star, HelpCircle, Hourglass,
  Calendar, Moon, Trash2, Menu, Banknote, Coins
} from 'lucide-react';
import { useLang } from '../context/LangContext';
import wathiqLogo from '../assets/wathiq-logo.png';
import WathiqFooter from './WathiqFooter';
import SEO from './SEO';
import { LandingTicker } from './NewsTicker';
import articlesAr from '../data/articles/ar/index';
import articlesFr from '../data/articles/fr/index';
import articlesEn from '../data/articles/en/index';
import { getClaimsByProductType } from './analysisHelpers';
import analyticsService from '../services/analytics'; // Imported for DownloadButtonsGroup

// CSS Imports
import '../SearchHomePage.css';
import '../LandingPage.css'; // Essential for the Bento Grid & old marketing sections
import './Blog/Blog.css';

// Translations
import arLanding from '../data/translations/landing/ar';
import enLanding from '../data/translations/landing/en';
import frLanding from '../data/translations/landing/fr';

const landingTranslations = {
  en: enLanding,
  fr: frLanding,
  ar: arLanding
};

const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.wathiq.app";
const CATALOG_URL = "https://cdn.jsdelivr.net/gh/ni3yyn/prdcts@main/finalcatalog506.json";

// Live Production API Endpoints
const VERCEL_BACKEND_URL = "https://oilguard-backend.vercel.app/api/analyze.js";
const VERCEL_EVALUATE_URL = "https://oilguard-backend.vercel.app/api/evaluate.js";
const VERCEL_PARSE_TEXT_URL = "https://oilguard-backend.vercel.app/api/parse-text.js";

// High-profile curated default products for instant search
const POPULAR_PRODUCTS = [
  {
    id: 'pop-1',
    name: 'Niacinamide 10% + Zinc 1%',
    brand: 'The Ordinary',
    category: { id: 'skin_serum', label: 'سيروم بشرة' },
    image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=200',
    ingredients: 'Aqua (Water), Niacinamide, Pentylene Glycol, Zinc PCA, Tamarindus Indica Seed Gum, Xanthan Gum, Isoceteth-20, Ethoxydiglycol, Phenoxyethanol, Chlorphenesin.',
    claims: [
      'توازن الدهون والزيوت',
      'تنقية المسام',
      'تفتيح البقع الداكنة',
      'مضاد لحب الشباب',
      'توحيد لون البشرة'
    ]
  },
  {
    id: 'pop-2',
    name: 'Hydrating Facial Cleanser',
    brand: 'CeraVe',
    category: { id: 'cleanser', label: 'غسول بشرة' },
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=200',
    ingredients: 'Aqua/Water, Glycerin, Cetearyl Alcohol, Peg-40 Stearate, Stearyl Alcohol, Potassium Phosphate, Ceramide NP, Ceramide AP, Ceramide EOP, Carbomer, Glyceryl Stearate, Behentrimonium Methosulfate, Sodium Lauroyl Lactylate, Sodium Hyaluronate, Cholesterol, Phenoxyethanol.',
    claims: [
      'تنظيف لطيف',
      'مرطب للبشرة',
      'للبشرة الجافة',
      'للبشرة الحساسة',
      'تهدئة البشرة'
    ]
  },
  {
    id: 'pop-3',
    name: 'Anthelios UVMune 400 Invisible Fluid SPF50+',
    brand: "La Roche-Posay",
    category: { id: 'sunscreen', label: 'واقي شمس' },
    image: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=200',
    ingredients: 'Aqua / Water, Alcohol Denat., Diisopropyl Sebacate, Silica, Isopropyl Myristate, Ethylhexyl Salicylate, Ethylhexyl Triazone, Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine, Butyl Methoxydibenzoylmethane, Glycerin.',
    claims: [
      'حماية من الشمس',
      'حماية واسعة الطيف',
      'مقاوم للماء',
      'مضاد للأكسدة'
    ]
  },
  {
    id: 'pop-4',
    name: 'Dermo-Capillaire Anti-Dandruff Shampoo',
    brand: 'Eucerin',
    category: { id: 'shampoo', label: 'شامبو شعر' },
    image: 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=200',
    ingredients: 'Aqua, Sodium Laureth Sulfate, Cocamidopropyl Betaine, Laureth-9, Piroctone Olamine, Climbazole, Undecylenamido Propyl Betaine, Polyquaternium-10, Glycerin, Sodium Chloride, Citric Acid.',
    claims: [
      'مضاد للقشرة',
      'تنظيف عميق',
      'تغذية الشعر',
      'مهدئ'
    ]
  }
];

// ══════════════════════════════════════════════════════════════
// HIGH-PERFORMANCE PURE CSS MODAL WRAPPER
// ══════════════════════════════════════════════════════════════
const BottomSheetModal = ({ isOpen, onClose, children, variantClass = "" }) => {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isVisible, setIsVisible] = useState(false);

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

  if (!shouldRender) return null;

  return (
    <div className={`sleek-modal-overlay ${isVisible ? 'is-visible' : ''}`} onClick={onClose}>
      <div
        className={`sleek-modal bottom-sheet ${variantClass} ${isVisible ? 'is-visible' : ''}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {children}
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════
// SMALL UTILITIES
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
// HEADLINE COMPONENTS (Animations)
// ══════════════════════════════════════════════════════════════
const WingedMoneySVG = ({ size = 45 }) => (
  <svg width={size * 1.5} height={size} viewBox="0 0 60 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="winged-money-svg" aria-hidden="true" focusable="false">
    <g className="wing-left">
      <path d="M22 20C10 8 2 12 3 18C10 20 15 23 19 25Z" fill="#e2e8e6" stroke="#c3ccc9" strokeWidth="0.5" />
      <path d="M20 22C12 12 5 15 5 19C11 21 15 23 18 25Z" fill="#cbd5d2" opacity="0.8" />
    </g>
    <g className="wing-right">
      <path d="M38 20C50 8 58 12 57 18C50 20 45 23 41 25Z" fill="#e2e8e6" stroke="#c3ccc9" strokeWidth="0.5" />
      <path d="M40 22C48 12 55 15 55 19C49 21 45 23 42 25Z" fill="#cbd5d2" opacity="0.8" />
    </g>
    <rect x="16" y="12" width="28" height="16" rx="3" fill="#0d9488" />
    <rect x="18" y="14" width="24" height="12" rx="2" fill="#2dd4bf" />
    <circle cx="30" cy="20" r="3.5" fill="#0d9488" />
    <path d="M20 16.5H23 M37 16.5H40 M20 23.5H23 M37 23.5H40" stroke="#0d9488" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const WastedMoneyEffect = () => {
  const items = [
    { id: 1, left: '10%', delay: '0s', duration: '3.2s', xDrift: '-15px', rotDrift: '-15deg', size: 30 },
    { id: 2, left: '40%', delay: '1.2s', duration: '3.8s', xDrift: '10px', rotDrift: '20deg', size: 24 },
    { id: 3, left: '70%', delay: '0.6s', duration: '3.5s', xDrift: '-12px', rotDrift: '-10deg', size: 32 },
    { id: 4, left: '85%', delay: '2.1s', duration: '3.6s', xDrift: '18px', rotDrift: '15deg', size: 26 },
  ];
  return (
    <div className="money-emitter reduce-motion-hide" aria-hidden="true">
      {items.map((item) => (
        <div key={item.id} className="money-item winged" style={{ left: item.left, '--delay': item.delay, '--duration': item.duration, '--x-drift': item.xDrift, '--rot-drift': item.rotDrift }}>
          <WingedMoneySVG size={item.size} />
        </div>
      ))}
    </div>
  );
};

const RotatingText = ({ isAr }) => {
  const words = useMemo(
    () => isAr
      ? ["سيرومك", "مرطبك", "غسولك", "بلسمك"]
      : ["serum", "moisturizer", "cleanser", "conditioner"],
    [isAr]
  );
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setIndex((prev) => (prev + 1) % words.length), 2000);
    return () => clearInterval(interval);
  }, [words.length]);

  const longestWord = words.reduce((a, b) => (a.length > b.length ? a : b));

  return (
    <span className="rotating-word-container">
      <span className="ghost-word" aria-hidden="true">{longestWord}</span>
      <span key={index} className="rotating-text-active animate-rotate-word">
        {words[index]}
      </span>
    </span>
  );
};

// ══════════════════════════════════════════════════════════════
// BENTO GRID DEMO WIDGET COMPONENTS
// ══════════════════════════════════════════════════════════════
const IngredientTruthDemo = () => {
  const { lang } = useLang();
  const t = (key) => landingTranslations[lang]?.[key] ?? landingTranslations['ar']?.[key] ?? key;
  const isRtl = lang === 'ar';

  return (
    <div className="demo-widget truth-widget" style={{ minWidth: '100%', direction: isRtl ? 'rtl' : 'ltr', padding: '16px', background: 'rgba(16, 185, 129, 0.03)', border: '1px solid rgba(16, 185, 129, 0.1)', [isRtl ? 'borderRight' : 'borderLeft']: '2px solid #10b981', borderRadius: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div className="live-ui-badge"><span className="pulse"></span> {t('demo_truth_badge')}</div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexDirection: isRtl ? 'row' : 'row-reverse' }}>
        <div style={{ border: '1px solid #10b981', padding: '8px 12px', borderRadius: '8px', textAlign: 'center' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#10b981' }}>{t('demo_truth_score')}</div>
          <div style={{ fontSize: '0.75rem', color: '#10b981' }}>{t('demo_truth_score_label')}</div>
        </div>
        <div style={{ textAlign: isRtl ? 'right' : 'left' }}>
          <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#fff' }}>{t('demo_truth_title')}</div>
          <div style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>{t('demo_truth_subtitle')}</div>
        </div>
      </div>
      <div style={{ borderRadius: '12px', overflow: 'hidden', marginBottom: '10px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={20} color="#10b981" />
            <div style={{ textAlign: isRtl ? 'right' : 'left' }}>
              <div style={{ fontWeight: 'bold', color: '#fff' }}>{t('demo_truth_claim_title')}</div>
              <div style={{ fontSize: '0.8rem', color: '#10b981' }}>{t('demo_truth_claim_status')}</div>
            </div>
          </div>
        </div>
        <div style={{ paddingBottom: '12px', fontSize: '0.85rem', color: '#cbd5e1', lineHeight: '1.6', textAlign: isRtl ? 'right' : 'left' }}>
          {t('demo_truth_claim_desc_1')}
          <div style={{ marginTop: '10px', color: '#10b981', fontWeight: 'bold' }}>{t('demo_truth_claim_active')}</div>
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '6px', borderRadius: '6px', marginTop: '4px', textAlign: 'center', color: '#34d399' }}>
            {t('demo_truth_claim_active_item')}
          </div>
        </div>
      </div>
    </div>
  );
};

const DashboardAlertsDemo = () => {
  const { lang } = useLang();
  const t = (key) => landingTranslations[lang]?.[key] ?? landingTranslations['ar']?.[key] ?? key;
  const isRtl = lang === 'ar';

  return (
    <div className="demo-widget routine-widget" style={{ minWidth: '100%', direction: isRtl ? 'rtl' : 'ltr', padding: '16px', background: 'rgba(16, 185, 129, 0.03)', border: '1px solid rgba(16, 185, 129, 0.1)', [isRtl ? 'borderRight' : 'borderLeft']: '2px solid #10b981', borderRadius: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div className="live-ui-badge"><span className="pulse"></span> {t('demo_dash_badge')}</div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexDirection: isRtl ? 'row' : 'row-reverse' }}>
        <span style={{ fontSize: '1.2rem', color: '#fff', fontWeight: 'bold' }}>{t('demo_dash_hello')}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>{t('demo_dash_tagline')}</span>
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '6px', borderRadius: '50%' }}>
            <Target size={16} color="#10b981" />
          </div>
        </div>
      </div>
      <div style={{ background: 'linear-gradient(to right, #ea580c, #f97316)', padding: '16px', borderRadius: '16px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexDirection: isRtl ? 'row' : 'row-reverse' }}>
        <div style={{ width: '40px', height: '40px', background: 'rgba(255,255,255,0.2)', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <Droplets color="#fff" size={24} />
        </div>
        <div style={{ textAlign: isRtl ? 'right' : 'left' }}>
          <h3 style={{ margin: 0, color: '#fff', fontSize: '1.1rem' }}>{t('demo_dash_alert_title')}</h3>
          <p style={{ margin: 0, color: 'rgba(255,255,255,0.8)', fontSize: '0.85rem' }}>{t('demo_dash_alert_desc')}</p>
        </div>
      </div>
    </div>
  );
};

const RoutineManagerDemo = () => {
  const { lang } = useLang();
  const t = (key) => landingTranslations[lang]?.[key] ?? landingTranslations['ar']?.[key] ?? key;
  const isRtl = lang === 'ar';

  return (
    <div className="demo-widget routine-app-ui" style={{ minWidth: '100%', direction: isRtl ? 'rtl' : 'ltr', padding: '0', background: 'transparent', border: 'none', color: '#fff' }}>
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div className="live-ui-badge"><span className="pulse"></span> {t('demo_routine_badge')}</div>
      </div>
      <div style={{ padding: '0 0 16px' }}>
        <div style={{ display: 'flex', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '16px', overflow: 'hidden', padding: '4px', flexDirection: isRtl ? 'row' : 'row-reverse' }}>
          <div style={{ flex: 1, color: '#cbd5e1', padding: '10px 0', fontSize: '0.9rem', textAlign: 'center', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px' }}>
            <Moon size={16} /> {t('demo_routine_tab_eve')}
          </div>
          <div style={{ flex: 1, background: '#10b981', color: '#14201d', padding: '10px 0', borderRadius: '12px', fontSize: '0.9rem', fontWeight: 'bold', textAlign: 'center', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px' }}>
            <Sun size={16} fill="#14201d" /> {t('demo_routine_tab_morn')}
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ background: 'rgba(16, 185, 129, 0.03)', border: '1px solid rgba(16, 185, 129, 0.1)', [isRtl ? 'borderRight' : 'borderLeft']: '2px solid #10b981', borderRadius: '16px', padding: '16px' }}>
          <div style={{ display: 'flex', gap: '12px', flexDirection: isRtl ? 'row' : 'row-reverse' }}>
            <div style={{ width: '36px', height: '40px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: '900', color: '#10b981', fontSize: '1.2rem' }}>1</div>
            <div style={{ textAlign: isRtl ? 'right' : 'left' }}>
              <h3 style={{ margin: 0, color: '#fff', fontSize: '1.05rem', fontWeight: 'bold' }}>{t('demo_routine_step1')}</h3>
              <div style={{ color: '#cbd5e1', fontSize: '0.8rem', marginTop: '2px' }}>{t('demo_routine_step1_prod')}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const DownloadButtonsGroup = () => {
  const { lang } = useLang();
  const t = (key) => landingTranslations[lang]?.[key] ?? landingTranslations['ar']?.[key] ?? key;
  const isRtl = lang === 'ar';
  
  const [isHovering, setIsHovering] = useState(false);

  const handleDownload = () => {
    // Optional: Call analyticsService if it is set up globally
    try {
      analyticsService.trackDownload('play_store', 'footer');
    } catch (e) {
      console.warn("Analytics not initialized");
    }
    window.open(PLAY_STORE_URL, '_blank');
  };

  return (
    <div className="cta-group-modern" style={{ direction: isRtl ? 'rtl' : 'ltr' }}>
      <button
        className="btn-primary large play-store"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        onClick={handleDownload}
      >
        <Play size={32} fill="currentColor" className="play-icon" />
        <div className="btn-text-stack">
          <span className="btn-sub">{t('download_free')}</span>
          <span className="btn-title play-font">Play Store</span>
        </div>
        {isHovering && <div className="shine-effect" />}
      </button>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════
// HUD CIRCULAR PROGRESS
// ══════════════════════════════════════════════════════════════
const HUDProgress = ({ value, color, size = 68 }) => {
  const displayValue = useCountUp(value);

  return (
    <div 
      className="hud-circular-progress"
      style={{
        width: size,
        height: size,
        minWidth: size,
        minHeight: size,
        aspectRatio: '1 / 1',
        borderRadius: '50%',
        border: `2.5px solid ${color}`,
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        background: `${color}18`,
        boxSizing: 'border-box',
        flexShrink: 0
      }}
    >
      <span 
        style={{
          color: color,
          fontSize: `${size * 0.38}px`,
          fontWeight: '900',
          lineHeight: 1,
          textAlign: 'center',
          userSelect: 'none',
          fontFamily: 'inherit'
        }}
      >
        {displayValue}
      </span>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════
// MARKETING CLAIM ROW (Accordions)
// ══════════════════════════════════════════════════════════════
const MarketingClaimRow = ({ item, isAr }) => {
  const [expanded, setExpanded] = useState(false);
  const panelId = useRef(`claim-panel-${Math.random().toString(36).slice(2, 9)}`).current;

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
    <div className={`ur-claim-table-wrapper og-accent-${colorClass}`}>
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

// ─── MISSING DEMO & MAP COMPONENTS ───

const IngredientEncyclopediaDemo = () => {
  const { lang } = useLang();
  const t = (key) => landingTranslations[lang]?.[key] ?? landingTranslations['ar']?.[key] ?? key;
  const isRtl = lang === 'ar';

  return (
    <div className="demo-widget routine-widget" style={{ minWidth: '100%', direction: isRtl ? 'rtl' : 'ltr', padding: '16px', background: 'rgba(16, 185, 129, 0.03)', border: '1px solid rgba(16, 185, 129, 0.1)', [isRtl ? 'borderRight' : 'borderLeft']: '2px solid #10b981', borderRadius: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '20px', flexDirection: isRtl ? 'row' : 'row-reverse' }}>
        <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '4px 12px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '6px', color: '#10b981', fontSize: '0.85rem', fontWeight: 'bold' }}>
          <FlaskConical size={14} /> {t('demo_enc_badge_type')}
        </div>
        <div style={{ textAlign: isRtl ? 'left' : 'right' }}>
          <h2 style={{ margin: 0, color: '#fff', fontSize: '1.5rem' }}>{t('demo_enc_title')}</h2>
          <div style={{ color: '#cbd5e1', fontSize: '0.9rem' }}>{t('demo_enc_subtitle')}</div>
        </div>
      </div>
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '16px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <div style={{ width: '3px', height: '16px', background: '#10b981' }}></div>
          <h3 style={{ margin: 0, fontSize: '1rem', color: '#fff' }}>{t('demo_enc_benefits')}</h3>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexDirection: isRtl ? 'row' : 'row-reverse' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#fff', width: '40px', textAlign: isRtl ? 'left' : 'right' }}>10/10</span>
            <div style={{ flex: 1, height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', transform: isRtl ? 'none' : 'scaleX(-1)' }}>
              <div style={{ width: '100%', height: '100%', background: '#10b981', borderRadius: '3px' }}></div>
            </div>
            <span style={{ fontSize: '0.85rem', color: '#cbd5e1', width: '100px', textAlign: isRtl ? 'right' : 'left' }}>{t('demo_enc_benefit_1')}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const TypewriterText = ({ text, placeholder }) => {
  const [displayed, setDisplayed] = useState('');
  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      if (i <= text.length) { setDisplayed(text.substring(0, i)); i++; }
      else clearInterval(interval);
    }, 80);
    return () => clearInterval(interval);
  }, [text]);
  return <span style={{ color: displayed ? '#fff' : '#64748b' }}>{displayed || placeholder}</span>;
};

const CatalogBountyDemo = () => {
  const { lang } = useLang();
  const t = (key) => landingTranslations[lang]?.[key] ?? landingTranslations['ar']?.[key] ?? key;
  const isRtl = lang === 'ar';
  return (
    <div className="demo-widget personal-widget" style={{ minWidth: '100%', direction: isRtl ? 'rtl' : 'ltr', padding: '16px', background: 'transparent' }}>
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <h2 style={{ margin: 0, color: '#fff', fontSize: '1.4rem' }}>{t('demo_cat_title')}</h2>
      </div>
      <div style={{ background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(139, 92, 246, 0.05))', border: '1px solid rgba(139, 92, 246, 0.3)', padding: '16px', borderRadius: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexDirection: isRtl ? 'row' : 'row-reverse' }}>
          <div style={{ background: 'rgba(168, 85, 247, 0.2)', color: '#c084fc', padding: '6px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold' }}>
            <FlaskConical size={14} /> {t('demo_cat_role')}
          </div>
          <div style={{ textAlign: isRtl ? 'right' : 'left' }}>
            <div style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>{t('demo_cat_balance')}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#fbbf24' }}>965 <Star fill="#fbbf24" size={20} /></div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CommunityDemo = () => {
  const { lang } = useLang();
  const t = (key) => landingTranslations[lang]?.[key] ?? landingTranslations['ar']?.[key] ?? key;
  const isRtl = lang === 'ar';
  return (
    <div className="demo-widget truth-widget" style={{ minWidth: '100%', direction: isRtl ? 'rtl' : 'ltr', padding: '16px', background: 'rgba(16, 185, 129, 0.03)', border: '1px solid rgba(16, 185, 129, 0.1)', [isRtl ? 'borderRight' : 'borderLeft']: '2px solid #10b981', borderRadius: '16px' }}>
      <div style={{ textAlign: 'center', marginBottom: '15px' }}>
        <h2 style={{ margin: 0, color: '#fff', fontSize: '1.4rem' }}>{t('demo_com_title')}</h2>
        <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.85rem' }}>{t('demo_com_subtitle')}</p>
      </div>
    </div>
  );
};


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
      <style>{`
        @keyframes drawArrowPath1 {
          0% { stroke-dashoffset: 260; opacity: 0; }
          15% { opacity: 1; }
          100% { stroke-dashoffset: 0; opacity: 1; }
        }
        .pure-css-draw-arrow-1 {
          stroke-dasharray: 260;
          stroke-dashoffset: 260;
          opacity: 0;
        }
        .pure-css-draw-arrow-1.animate-active {
          animation: drawArrowPath1 2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          will-change: stroke-dashoffset, opacity;
        }
      `}</style>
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
      <style>{`
        @keyframes drawArrowPath2 {
          0% { stroke-dashoffset: 260; opacity: 0; }
          15% { opacity: 1; }
          100% { stroke-dashoffset: 0; opacity: 1; }
        }
        .pure-css-draw-arrow-2 {
          stroke-dasharray: 260;
          stroke-dashoffset: 260;
          opacity: 0;
        }
        .pure-css-draw-arrow-2.animate-active {
          animation: drawArrowPath2 2s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards;
          will-change: stroke-dashoffset, opacity;
        }
      `}</style>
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
      <style>{`
        @keyframes drawArrowPathMob {
          0% { stroke-dashoffset: 320; opacity: 0; }
          15% { opacity: 1; }
          100% { stroke-dashoffset: 0; opacity: 1; }
        }
        .pure-css-draw-arrow-mob {
          stroke-dasharray: 320;
          stroke-dashoffset: 320;
          opacity: 0;
        }
        .pure-css-draw-arrow-mob.animate-active {
          animation: drawArrowPathMob 2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          will-change: stroke-dashoffset, opacity;
        }
      `}</style>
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
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      background: 'rgba(16, 185, 129, 0.15)',
      border: '1px solid #10b981',
      color: '#10b981',
      fontWeight: '900',
      fontSize: '1.2rem',
      display: 'grid',
      placeItems: 'center',
      marginBottom: '10px',
      boxShadow: '0 0 15px rgba(16, 185, 129, 0.3)'
    }}>
      {position}
    </div>
    <div className="treasure-content">
      <h3 className="treasure-title">{title}</h3>
      <p className="treasure-desc">{desc}</p>
    </div>
  </div>
);

// ══════════════════════════════════════════════════════════════
// MAIN PAGE COMPONENT (SearchHomePage + LandingPage Content)
// ══════════════════════════════════════════════════════════════
export default function SearchHomePage() {
  const { lang } = useLang();
  const isAr = lang === 'ar';
    const isRtl = lang === 'ar'; // Add this line!

     // Dynamic loading stages (using lang directly to prevent undefined errors)
  const loadingStages = useMemo(() => (lang === 'ar' ? [
    'نقرأ قائمة المكونات (INCI)...',
    'نقارن مع قواعد بيانات FDA و ECHA المعتمدة...',
    'نحلل التراكيز والفاعلية الطبية كيميائياً...',
    'نستخرج حقيقة الادعاءات التسويقية...'
  ] : [
    'Reading INCI ingredient list...',
    'Cross-referencing FDA & ECHA databases...',
    'Analyzing clinical concentration efficacy...',
    'Verifying marketing claims truth...'
  ]), [lang]);

  const [stageIndex, setStageIndex] = useState(0);

  
  // Dynamic translation helper mapping keys to the objects
  const t = (key) => landingTranslations[lang]?.[key] ?? landingTranslations['ar']?.[key] ?? key;

  // Search Tool State
  const [catalog, setCatalog] = useState(POPULAR_PRODUCTS);
  const [loadingCatalog, setLoadingCatalog] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const searchInputRef = useRef(null);
  const searchBoxRef = useRef(null);
  const resultsRef = useRef(null);


  const [activeProduct, setActiveProduct] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [showIngredients, setShowIngredients] = useState(false);

  const [reportsViewedCount, setReportsViewedCount] = useState(0);
  const [showConversionModal, setShowConversionModal] = useState(false);

  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pasteIngredients, setPasteIngredients] = useState('');
  const [pasteCategory, setPasteCategory] = useState('skin_serum');

  const [selectedClaims, setSelectedClaims] = useState([]);
  const [pendingProduct, setPendingProduct] = useState(null);
  const [showOptionsModal, setShowOptionsModal] = useState(false);

  const [showScanModal, setShowScanModal] = useState(false);
  const [selectedImageFile, setSelectedImageFile] = useState(null);
  const [selectedImageName, setSelectedImageName] = useState('');

  // Blog Articles mapping
  const allArticles = {
    ar: articlesAr,
    fr: articlesFr,
    en: articlesEn
  };
  const activeArticles = allArticles[lang] || articlesAr;

  const toggleClaim = (claim) => {
    setSelectedClaims(prev =>
      prev.includes(claim) ? prev.filter(c => c !== claim) : [...prev, claim]
    );
  };

  const handleProductClick = (prod) => {
    setIsDropdownOpen(false);
    setSearchQuery('');
    
    // 1. تحديد الادعاءات المخصصة للمنتج أو الادعاءات الافتراضية
    const catId = prod.category?.id || 'skin_serum';
    const productClaims = (prod.claims && prod.claims.length > 0) 
      ? prod.claims 
      : getClaimsByProductType(catId).slice(0, 4);

    setSelectedClaims(productClaims);
    setActiveProduct(prod);

    // 2. تفكيك قائمة المكونات (INCI)
    const list = (prod.ingredients || '')
      .split(/[,;\n]/)
      .map(s => s.trim())
      .filter(s => s.length > 1);

    // 3. بدء الفحص المباشر لدى الخادم (Server)
    executeAnalysis(prod, {
      ingredients_list: list,
      product_type: catId,
      selected_claims: productClaims,
      user_profile: { allergies: [], conditions: [] }
    });
  };

  const handleSuggestionKeyDown = (e, prod) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleProductClick(prod);
    }
  };

    useEffect(() => {
    if (!analyzing) {
      setStageIndex(0);
      return;
    }
    const interval = setInterval(() => {
      setStageIndex((prev) => (prev + 1) % loadingStages.length);
    }, 1800);
    return () => clearInterval(interval);
  }, [analyzing, loadingStages]);

  useEffect(() => {
    const fetchCatalogData = async () => {
      try {
        setLoadingCatalog(true);
        const res = await fetch(CATALOG_URL);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setCatalog(data);
          }
        }
      } catch (err) {
        console.warn("Using offline fallback catalog:", err);
      } finally {
        setLoadingCatalog(false);
      }
    };
    fetchCatalogData();
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredProducts([]);
      setIsDropdownOpen(false);
      return;
    }
    const q = searchQuery.toLowerCase().trim();
    const matches = catalog.filter(p =>
      (p.name && p.name.toLowerCase().includes(q)) ||
      (p.brand && p.brand.toLowerCase().includes(q)) ||
      (p.ingredients && p.ingredients.toLowerCase().includes(q))
    ).slice(0, 6);

    setFilteredProducts(matches);
    setIsDropdownOpen(true);
  }, [searchQuery, catalog]);

  useEffect(() => {
    if (!isDropdownOpen) return;
    const handleOutsideClick = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, [isDropdownOpen]);

  useEffect(() => {
  if (analysisResult && !analyzing && resultsRef.current) {
    const timer = setTimeout(() => {
      resultsRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 100); // 100ms delay ensures React finishes mounting the DOM element first

    return () => clearTimeout(timer);
  }
}, [analysisResult, analyzing]);

  // Android Native Back Button Interception
  const isAnyModalOpen = showOptionsModal || showPasteModal || showScanModal || showConversionModal;
  useEffect(() => {
    if (!isAnyModalOpen) return;

    document.body.style.overflow = 'hidden';
    window.history.pushState({ wathiqModalOpen: true }, '');

    const handlePopState = () => {
      setShowOptionsModal(false);
      setShowPasteModal(false);
      setShowScanModal(false);
      setShowConversionModal(false);
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowOptionsModal(false);
        setShowPasteModal(false);
        setShowScanModal(false);
        setShowConversionModal(false);
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAnyModalOpen]);


  const formatReport = (productData, rawINCI, fullAnalysisData) => {
    const efficacyScore = fullAnalysisData.efficacy?.score || Math.min(98, Math.max(40, Math.round((fullAnalysisData.oilGuardScore || 70) * 1.05)));
    const safetyScore = fullAnalysisData.safety?.score || Math.min(100, Math.max(30, Math.round(fullAnalysisData.oilGuardScore || 75)));

    const sortedMarketingResults = [...(fullAnalysisData.marketing_results || [])].sort((a, b) => {
        const getScore = (item) => {
            const s = item?.status ? item.status.toString() : '';
            if (s.includes('محقق بنسبة معتبرة')) return 5;
            if (s.includes('محقق بنسبة متوسطة')) return 4;
            if (s.includes('جزئي') || s.includes('Angel') || s.includes('تركيز')) return 3;
            if (s.includes('مبالغة') || s.includes('تناقض') || s.includes('لا توجد') || s.includes('فارغ') || s.includes('وهمي')) return 1;
            return 2;
        };
        return getScore(b) - getScore(a);
    });

    return {
      product: productData,
      rawINCI,
      ingredientList: fullAnalysisData.detected_ingredients || [],
      efficacyScore,
      safetyScore,
      verdict: fullAnalysisData.finalVerdict || 'تركيبة عالية الجودة والفاعلية',
      breakdown: fullAnalysisData.scoreBreakdown || [],
      marketingResults: sortedMarketingResults
    };
  };

  const executeAnalysis = async (productOrCustom, payload) => {
    setAnalyzing(true);
    setIsDropdownOpen(false);
    setShowIngredients(false);
    
    try {
      const response = await fetch(VERCEL_EVALUATE_URL, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error("Server analysis failed");
      const data = await response.json();
      setActiveProduct(productOrCustom);
      setAnalysisResult(formatReport(productOrCustom, payload.ingredients_list.join(', '), data));

      // CLOSE ALL MODALS ONCE RESULTS ARE READY
      setShowOptionsModal(false);
      setShowPasteModal(false);
      setShowScanModal(false);
      
      const newCount = reportsViewedCount + 1;
      setReportsViewedCount(newCount);
      if (newCount >= 2) setTimeout(() => setShowConversionModal(true), 1800);
    } catch(err) {
      alert(isAr ? "حدث خطأ أثناء الاتصال بالمحرك." : "Error connecting to engine.");
    } finally {
      setAnalyzing(false);
    }
  };

  const analyzeProduct = async (productOrCustom) => {
    const type = productOrCustom.category?.id || pasteCategory || 'skin_serum';
    const claims = productOrCustom.claims?.length > 0
      ? productOrCustom.claims
      : (productOrCustom.selectedClaims?.length > 0 ? productOrCustom.selectedClaims : getClaimsByProductType(type).slice(0, 4));
      
    const list = (productOrCustom.ingredients || '').split(/[,;\n]/).map(s => s.trim()).filter(s => s.length > 1);
    executeAnalysis(productOrCustom, { ingredients_list: list, product_type: type, selected_claims: claims, user_profile: { allergies: [], conditions: [] }});
  };

  const handleImageProcess = () => {
      if (!selectedImageFile) return;
      // Do NOT close modal yet - let the spinner show inside the button
      setAnalyzing(true);

      const reader = new FileReader();
      reader.readAsDataURL(selectedImageFile);
      reader.onload = async () => {
          const base64Data = reader.result.split(',')[1];
          try {
              const ocrRes = await fetch(VERCEL_BACKEND_URL, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ base64Data: base64Data, localOcrText: "", scanMode: "fast" }),
              });
              const ocrData = await ocrRes.json();

              let jsonResponse = typeof ocrData.result === 'object' ? ocrData.result : JSON.parse(ocrData.result.replace(/```json|```/g, '').trim());
              if (jsonResponse.status !== 'success' || !jsonResponse.ingredients_list) {
                  throw new Error("Could not detect ingredients");
              }

              const rawList = jsonResponse.ingredients_list;
              const detectedType = jsonResponse.detected_type || 'skin_serum';

              executeAnalysis(
                { name: isAr ? 'تحليل الصورة الممسوحة' : 'Scanned Image Analysis', brand: 'Wathiq Vision', category: { id: detectedType, label: 'Scanned' } },
                { ingredients_list: rawList, product_type: detectedType, selected_claims: getClaimsByProductType(detectedType).slice(0, 4), user_profile: { allergies: [], conditions: [] } }
              );

          } catch (err) {
              console.error("Vision Error:", err);
              alert(isAr ? "فشل استخراج المكونات من الصورة." : "Failed to extract ingredients from image.");
              setAnalyzing(false);
          }
      };
  };

  const handlePasteSubmit = async () => {
      if (!pasteIngredients.trim()) return;
      // Do NOT close modal yet - let the spinner show inside the button
      setAnalyzing(true);

      try {
          const parseRes = await fetch(VERCEL_PARSE_TEXT_URL, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ text: pasteIngredients }),
          });
          const parseData = await parseRes.json();
          const rawList = parseData.result?.ingredients_list || pasteIngredients.split(/[,;\n]/).map(s => s.trim());
          const detectedType = parseData.result?.detected_type || pasteCategory;
          const claimsToEvaluate = selectedClaims.length > 0 ? selectedClaims : getClaimsByProductType(detectedType).slice(0, 4);

          executeAnalysis(
            { name: isAr ? 'تركيبة مخصصة ملصوقة' : 'Pasted Formula', brand: 'Wathiq Engine', category: { id: detectedType, label: 'Pasted' } },
            { ingredients_list: rawList, product_type: detectedType, selected_claims: claimsToEvaluate, user_profile: { allergies: [], conditions: [] } }
          );

      } catch (err) {
          console.error("Paste Error:", err);
          analyzeProduct({
              name: isAr ? 'تركيبة مخصصة ملصوقة' : 'Pasted Formula',
              brand: 'Wathiq Engine',
              ingredients: pasteIngredients,
              category: { id: pasteCategory, label: 'Pasted' },
              selectedClaims
          });
      }
  };

  const handleAction = (type) => {
    if (type === 'search') {
      if (searchInputRef.current) searchInputRef.current.focus();
    } else if (type === 'paste') {
      setShowPasteModal(true);
    } else if (type === 'scan' || type === 'scan_inci') {
      setShowScanModal(true);
    }
  };

  const structuredData = useMemo(() => ({
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": isAr ? "وثيق - محرك تحليل فاعلية المنتجات التجميلية" : "Wathiq - Cosmetic Product Efficacy Engine",
    "url": typeof window !== 'undefined' ? window.location.href : undefined,
    "applicationCategory": "HealthApplication",
    "operatingSystem": "Any (Web-based)",
    "description": isAr
      ? "تحليل علمي فوري لمكونات المنتجات التجميلية (INCI) والتحقق من الادعاءات التسويقية بدون حاجة لإنشاء حساب."
      : "Instant scientific INCI ingredient breakdown and marketing-claim verification for skincare and haircare products, no account required.",
    "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
  }), [isAr]);

  const efficacyLevel = analysisResult ? getScoreLevel(analysisResult.efficacyScore, isAr) : null;
  const safetyLevel = analysisResult ? getScoreLevel(analysisResult.safetyScore, isAr) : null;


  return (
    <div className="search-home-wrapper" dir={isAr ? 'rtl' : 'ltr'}>
      <SEO
        title={isAr ? "وثيق | محرك بحث وفاعلية المنتجات التجميلية" : "Wathiq | Cosmetic Product Efficacy Search Engine"}
        description={isAr ? "ابحثي عن أي منتج تجميلي واكتشف فاعليته وأمانه الحقيقي قبل الشراء مع محرك وثيق العلمي." : "Search any cosmetic product and discover whether it is truly worth buying."}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <div className="grid-overlay" aria-hidden="true" />
      <div className="search-glow-orb" aria-hidden="true" />

      {/* ══════════════════════════════════════════════════════════════
         SECTION 1: THE HOOK (PRODUCT-LED GROWTH SEARCH UI)
         ══════════════════════════════════════════════════════════════ */}
      <main className="search-home-container container">

        {/* Landing Page Headline (Hybrid) */}
        <h1 className="search-hero-title animate-fade-in-up">
          {isAr ? "هل " : "Is your "}
          <RotatingText isAr={isAr} />
          {isAr ? " فعّال" : " effective"}
          <br />
          {isAr ? "أم مجرد " : "or just a "}
          <span className="money-peek-container">
            <span style={{ color: 'var(--danger)' }}>{isAr ? "هدر للمال؟" : "waste of money?"}</span>
            <WastedMoneyEffect />
          </span>
        </h1>

        <p className="search-hero-sub animate-fade-in delay-200">
          {isAr
            ? "ندفع الكثير من المال على منتجات تعدنا بالكثير ولا تقدم شيئاً. بدلاً من تصديق وعود الغلاف الأمامي، صوّري قائمة المكونات وسنقرأها لكِ ببساطة لنخبركِ الحقيقة."
            : "We pay a lot for products that promise much and deliver nothing. Instead of believing front-cover promises, scan the complex ingredients list and we will read it for you."
          }
        </p>

        {/* Minimal Search Bar */}
        <div
          ref={searchBoxRef}
          className="search-box-wrapper animate-scale-in delay-200"
        >
          <label htmlFor="wathiq-main-search" className="sr-only">
            {isAr ? 'ابحثي عن منتج تجميلي' : 'Search for a cosmetic product'}
          </label>
          <div 
            className="sleek-search-input zero-gap" 
            style={{ cursor: 'text' }}
            onClick={(e) => {
              // Ensure clicking anywhere in the container focuses the input (except buttons)
              if (!e.target.closest('button')) {
                searchInputRef.current?.focus();
              }
            }}
          >
            <Search size={22} className="search-icon-muted" aria-hidden="true" />
            
            <input
              id="wathiq-main-search"
              ref={searchInputRef}
              type="text"
              className="search-main-input"
              placeholder={isAr ? "ابحثي عن أي منتج..." : "Search any skincare or haircare product..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsDropdownOpen(true)} // Open immediately to show Trending Searches
              role="combobox"
              aria-expanded={isDropdownOpen}
              aria-controls="wathiq-suggestions"
              aria-autocomplete="list"
              autoComplete="off"
              dir={isAr ? 'rtl' : 'ltr'}
            />

            {/* CLEAR BUTTON - Only shows when there's text */}
            {searchQuery.length > 0 && (
              <button 
                type="button" 
                className="sleek-clear-btn" 
                aria-label={isAr ? 'مسح البحث' : 'Clear search'}
                onClick={() => {
                  setSearchQuery('');
                  searchInputRef.current?.focus();
                }}
              >
                <X size={18} />
              </button>
            )}

            {/* SEAMLESS SINGLE-WORD SUBMIT BUTTON */}
            <button
              type="button"
              className="sleek-attached-btn"
              onClick={() => {
                if (filteredProducts.length > 0) handleProductClick(filteredProducts[0]);
              }}
            >
              {isAr ? 'فحص' : 'Scan'}
            </button>
          </div>

          {isDropdownOpen && (
            <div
              id="wathiq-suggestions"
              role="listbox"
              className="sleek-autocomplete dropdown-pop"
            >
              {searchQuery.trim() === '' ? (
                /* --- STATE 1: EMPTY SEARCH BAR (TRENDING) --- */
                <div className="trending-searches-state">
                  <span className="sugg-category" style={{ padding: '12px 20px', display: 'block', fontWeight: 'bold' }}>
                    🔥 {isAr ? 'عمليات البحث الشائعة' : 'Trending Searches'}
                  </span>
                  {POPULAR_PRODUCTS.slice(0, 3).map((prod) => (
                    <div
                      key={`trend-${prod.id}`}
                      className="sleek-suggestion"
                      onClick={() => handleProductClick(prod)}
                      onKeyDown={(e) => handleSuggestionKeyDown(e, prod)}
                      role="option"
                      aria-selected="false"
                      tabIndex={0}
                    >
                      {prod.image ? (
                        <img src={prod.image} alt={prod.name} className="sugg-thumb" loading="lazy" />
                      ) : (
                        <div className="sugg-thumb placeholder">
                          <FlaskConical size={20} aria-hidden="true" />
                        </div>
                      )}
                      <div className="sugg-info">
                        <span className="sugg-brand">{prod.brand}</span>
                        <span className="sugg-title">{prod.name}</span>
                        <span className="sugg-category">{prod.category?.label || 'منتج عناية'}</span>
                      </div>
                      <ChevronRight size={18} className="sugg-arrow" aria-hidden="true" />
                    </div>
                  ))}
                </div>
              ) : filteredProducts.length > 0 ? (
                /* --- STATE 2: RESULTS FOUND --- */
                <>
                  {filteredProducts.map((prod) => (
                    <div
                      key={prod.id || prod.name}
                      className="sleek-suggestion"
                      onClick={() => handleProductClick(prod)}
                      onKeyDown={(e) => handleSuggestionKeyDown(e, prod)}
                      role="option"
                      aria-selected="false"
                      tabIndex={0}
                    >
                      {prod.image ? (
                        <img src={prod.image} alt={prod.name} className="sugg-thumb" loading="lazy" />
                      ) : (
                        <div className="sugg-thumb placeholder">
                          <FlaskConical size={20} aria-hidden="true" />
                        </div>
                      )}
                      <div className="sugg-info">
                        <span className="sugg-brand">{prod.brand}</span>
                        <span className="sugg-title">{prod.name}</span>
                        <span className="sugg-category">{prod.category?.label || 'منتج عناية'}</span>
                      </div>
                      <ChevronRight size={18} className="sugg-arrow" aria-hidden="true" />
                    </div>
                  ))}
                </>
              ) : (
                /* --- STATE 3: NO RESULTS FOUND (FALLBACK CTA) --- */
                <div 
                  className="no-results-state animate-fade-in" 
                  style={{ 
                    padding: '30px 20px', 
                    textAlign: 'center', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center', 
                    gap: '12px' 
                  }}
                >
                  <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '50%' }}>
                    <Search size={24} color="#cbd5e1" style={{ opacity: 0.5 }} />
                  </div>
                  <p style={{ color: '#cbd5e1', fontSize: '0.95rem', margin: 0, maxWidth: '280px', lineHeight: 1.5 }}>
                    {isAr 
                      ? 'لم نجد هذا المنتج في قاعدة البيانات. جرب تصوير العبوة للتحليل الفوري!' 
                      : 'Product not found. Try scanning the box or INCI list for instant analysis!'}
                  </p>
                  <button 
                    type="button"
                    onClick={(e) => { 
                      e.preventDefault(); 
                      setIsDropdownOpen(false); // Close dropdown first
                      handleAction('scan');     // Trigger camera modal
                    }} 
                    className="btn-glass mt-2" 
                    style={{ color: '#10b981', borderColor: 'rgba(16, 185, 129, 0.3)' }}
                  >
                    <Camera size={16} /> 
                    <span>{isAr ? 'تصوير العبوة' : 'Scan Box'}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Minimal Action Buttons Directly on Background */}
        <div className="sleek-actions-grid animate-fade-in-up delay-300">
          <button className="sleek-action-btn" onClick={() => handleAction('scan_inci')}>
            <Scan size={18} aria-hidden="true" /> 
            <span>{isAr ? 'تصوير المكونات' : 'Scan Ingredients'}</span>
          </button>
          
          <button className="sleek-action-btn" onClick={() => handleAction('paste')}>
            <FileText size={18} aria-hidden="true" /> 
            <span>{isAr ? 'لصق المكونات' : 'Paste Text'}</span>
          </button>
        </div>

        {/* Visual Quick Try Section (Marquee Ticker) */}
        <div className="quick-try-section animate-fade-in delay-300">
          <h2 className="quick-try-header">
  <span>{isAr ? 'جرّبي مع أشهر المنتجات:' : 'Test with popular products:'}</span>
</h2>
          
          <div className="qt-marquee-wrapper">
            {/* Render 3 identical sets of products to create a seamless infinite loop */}
            <div className={`qt-marquee-track ${isRtl ? 'rtl-track' : 'ltr-track'}`}>
              {[...POPULAR_PRODUCTS, ...POPULAR_PRODUCTS, ...POPULAR_PRODUCTS].map((p, index) => (
                <button 
                  key={`${p.id}-${index}`} 
                  className="quick-try-card" 
                  onClick={() => handleProductClick(p)}
                  title={isAr ? `تحليل ${p.name}` : `Analyze ${p.name}`}
                >
                  <div className="qt-image-wrapper">
                    <img src={p.image} alt={p.name} loading="lazy" />
                    <div className="qt-hover-overlay">
                      <Search size={24} color="#fff" />
                    </div>
                  </div>
                  <div className="qt-info">
                    <span className="qt-brand">{p.brand}</span>
                    <span className="qt-name">{p.name}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* PREMIUM NATIVE-INSPIRED LIQUID WAVE LOADER */}
        {analyzing && (
          <div className="analyzing-state-container animate-fade-in" role="status" aria-live="polite">
            
            <div className="liquid-circle-container">
              <div className="liquid-circle-bg" />

              <div className="liquid-mask">
                <div className="liquid-wave wave-back" />
                <div className="liquid-wave wave-middle" />
                <div className="liquid-wave wave-front" />

                <div className="liquid-bubble b1" />
                <div className="liquid-bubble b2" />
                <div className="liquid-bubble b3" />
                <div className="liquid-bubble b4" />
                <div className="liquid-bubble b5" />
              </div>

              <div className="liquid-icon-layer">
                <FlaskConical size={38} color="#f1f5f9" strokeWidth={2} aria-hidden="true" />
              </div>

              <div className="liquid-outer-ring" />
            </div>

            <div className="analyzing-text-block">
              <h3 className="analyzing-title">{isAr ? 'جاري التحليل العلمي الدقيق...' : 'Analyzing Formula...'}</h3>
              <p className="analyzing-sub animate-fade-in" key={stageIndex}>
                {loadingStages[stageIndex]}
              </p>
            </div>

          </div>
        )}

        {/* COMPACT HUD DASHBOARD */}
        {analysisResult && !analyzing && (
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
                      <HUDProgress value={analysisResult.efficacyScore} size={76} color={{'og-success': '#10b981', 'og-success-alt': '#34d399', 'og-warning': '#fbbf24', 'og-danger': '#f43f5e'}[efficacyLevel.tone] || '#10b981'} />
                      <div className="hud-score-labels">
                        <span className="hud-score-title">{isAr ? 'الفاعلية' : 'Efficacy'}</span>
                        <span className={`hud-score-tag og-text-${efficacyLevel.tone}`}>{efficacyLevel.label}</span>
                      </div>
                    </div>
                    <div className="hud-score-divider" />
                    <div className="hud-score-compact">
                      <HUDProgress value={analysisResult.safetyScore} size={76} color={{'og-success': '#10b981', 'og-success-alt': '#34d399', 'og-warning': '#fbbf24', 'og-danger': '#f43f5e'}[safetyLevel.tone] || '#fbbf24'} />
                      <div className="hud-score-labels">
                        <span className="hud-score-title">{isAr ? 'الأمان' : 'Safety'}</span>
                        <span className={`hud-score-tag og-text-${safetyLevel.tone}`}>{safetyLevel.label}</span>
                      </div>
                    </div>
                  </div>

                  <button className="btn-glass hud-save-btn icon-only" onClick={() => setShowConversionModal(true)} title={isAr ? 'حفظ' : 'Save'} aria-label={isAr ? 'حفظ التقرير' : 'Save report'}>
                    <Heart size={22} aria-hidden="true" />
                  </button>
                </div>

              </div>
            </div>

            {/* Seamless Divider */}
            {analysisResult.marketingResults && analysisResult.marketingResults.length > 0 && <hr className="ur-divider" />}

            {/* Marketing Claims Verification */}
            {analysisResult.marketingResults && analysisResult.marketingResults.length > 0 && (
              <div className="ur-claims-section">
                <h3 className="ur-section-title">
                  <Sparkles size={18} className="ur-title-icon" aria-hidden="true" />
                  <span>{isAr ? 'الادعاءات التسويقية والمكونات الفعالة' : 'Marketing Claims & Actives'}</span>
                </h3>

                <div className="ur-claims-table-container">
                  <div className="ur-claims-table-head" aria-hidden="true">
                    <span className="ur-th col-claim">{isAr ? 'الادعاء' : 'Claim'}</span>
                    <span className="ur-th col-verdict">{isAr ? 'النتيجة العلمية' : 'Verdict'}</span>
                    <span className="ur-th col-actives">{isAr ? 'المكونات الفعالة' : 'Key Actives'}</span>
                    <span className="ur-th col-toggle"></span>
                  </div>

                  <div className="ur-claims-table-body">
                    {analysisResult.marketingResults.map((item, idx) => (
                      <MarketingClaimRow key={idx} item={item} isAr={isAr} />
                    ))}
                  </div>
                </div>
              </div>
            )}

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
                <button type="button" className="btn-primary large sleek-cta" onClick={() => setShowConversionModal(true)}>
                  <Sparkles size={20} aria-hidden="true" />
                  <span>{isAr ? 'احصل على التقرير الشخصي لبشرتك' : 'Get Personalized Report'}</span>
                  <div className="shine-effect" aria-hidden="true" />
                </button>
              </div>
            </div>

          </section>
        )}
      </main>

      {/* ══════════════════════════════════════════════════════════════
         SECTION 2: TRUST & INFO (MARKETING-LED GROWTH SECTIONS)
         ══════════════════════════════════════════════════════════════ */}

      {/* Social Proof (Ticker) */}
      <LandingTicker />

      {/* ══════════════════════════════════════════════════════════════
         SECTION 2: BENTO GRID ("طبيب جلد في جيبك")
         ══════════════════════════════════════════════════════════════ */}
      <section className="container section-padding">
        <div className="section-header" style={{ direction: isRtl ? 'rtl' : 'ltr', textAlign: 'center' }}>
          <h2 className="section-title" style={{ color: '#fff' }}>
            {t('bento_title_1')}<span className="text-gold">{t('bento_title_gold')}</span>
          </h2>
          <p className="section-subtitle">{t('bento_subtitle')}</p>
        </div>

        <div className="bento-grid">
          {/* Feature Card 1: Marketing Claims */}
          <div className="bento-card col-span-7 animate-fade-in-up" style={{ direction: isRtl ? 'rtl' : 'ltr', textAlign: isRtl ? 'right' : 'left' }}>
            <div className="card-top" style={{ marginBottom: '15px', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div className="card-icon gold" style={{ boxShadow: '0 0 15px rgba(251, 191, 36, 0.3)' }}><Eye /></div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#fbbf24', fontSize: '0.75rem', fontWeight: 'bold', marginBottom: '4px' }}>
                    <Star size={12} fill="#fbbf24" /> {t('card1_badge')}
                  </div>
                  <h3 style={{ margin: 0, color: '#e2e8f0' }}>{t('card1_title')}</h3>
                </div>
              </div>
            </div>
            <p className="bento-desc">{t('card1_desc')}</p>
            <div className="demo-stage"><IngredientTruthDemo /></div>
          </div>

          {/* Feature Card 2: Environmental Alerts */}
          <div className="bento-card col-span-5 animate-fade-in-up delay-200" style={{ direction: isRtl ? 'rtl' : 'ltr', textAlign: isRtl ? 'right' : 'left' }}>
            <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '15px', marginBottom: '15px', flexWrap: 'nowrap' }}>
              <div className="card-icon mint" style={{ flexShrink: 0 }}><Activity /></div>
              <h3 style={{ margin: 0, color: '#e2e8f0' }}>{t('card2_title')}</h3>
            </div>
            <p className="bento-desc">{t('card2_desc')}</p>
            <DashboardAlertsDemo />
          </div>

          {/* Feature Card 3: Ingredient Encyclopedia */}
          <div className="bento-card col-span-5 animate-fade-in-up delay-200" style={{ direction: isRtl ? 'rtl' : 'ltr', textAlign: isRtl ? 'right' : 'left' }}>
            <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '15px', marginBottom: '15px', flexWrap: 'nowrap' }}>
              <div className="card-icon mint" style={{ flexShrink: 0 }}><BookOpen /></div>
              <h3 style={{ margin: 0, color: '#e2e8f0' }}>{t('card3_title')}</h3>
            </div>
            <p className="bento-desc">{t('card3_desc')}</p>
            <IngredientEncyclopediaDemo />
          </div>

          {/* Feature Card 4: Routine Manager */}
          <div className="bento-card col-span-7 animate-fade-in-up delay-300" style={{ direction: isRtl ? 'rtl' : 'ltr', textAlign: isRtl ? 'right' : 'left' }}>
            <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '15px', marginBottom: '15px', flexWrap: 'nowrap' }}>
              <div className="card-icon blue" style={{ flexShrink: 0 }}><Layers /></div>
              <h3 style={{ margin: 0, color: '#e2e8f0' }}>{t('card4_title')}</h3>
            </div>
            <p className="bento-desc">{t('card4_desc')}</p>
            <RoutineManagerDemo />
          </div>

          {/* Feature Card 5: Catalog Bounty */}
          <div className="bento-card col-span-8 animate-fade-in-up delay-300" style={{ direction: isRtl ? 'rtl' : 'ltr', textAlign: isRtl ? 'right' : 'left' }}>
            <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '15px', marginBottom: '15px', flexWrap: 'nowrap' }}>
              <div className="card-icon gold" style={{ flexShrink: 0 }}><Award /></div>
              <h3 style={{ margin: 0, color: '#e2e8f0' }}>{t('card5_title')}</h3>
            </div>
            <p className="bento-desc">{t('card5_desc')}</p>
            <CatalogBountyDemo />
          </div>

          {/* Feature Card 6: Community */}
          <div className="bento-card col-span-4 animate-fade-in-up delay-300" style={{ direction: isRtl ? 'rtl' : 'ltr', textAlign: isRtl ? 'right' : 'left' }}>
            <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '15px', marginBottom: '15px', flexWrap: 'nowrap' }}>
              <div className="card-icon purple" style={{ flexShrink: 0 }}><MessageSquare /></div>
              <h3 style={{ margin: 0, color: '#e2e8f0' }}>{t('card6_title')}</h3>
            </div>
            <p className="bento-desc">{t('card6_desc')}</p>
            <CommunityDemo />
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
         SECTION 3: HOW IT WORKS (TREASURE MAP)
         ══════════════════════════════════════════════════════════════ */}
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

      {/* ══════════════════════════════════════════════════════════════
         SECTION 4: SCIENTIFIC CITATIONS (SEO & TRUST)
         ══════════════════════════════════════════════════════════════ */}
      <section className="landing-citations-section" style={{ direction: isRtl ? 'rtl' : 'ltr' }}>
        <div className="container">
          <div className="citations-header">
            <FlaskConical className="citations-icon" size={24} style={{ color: 'var(--primary)' }} />
            <h3 className="citations-title-text" style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800, color: '#fff' }}>{t('citations_title')}</h3>
          </div>
          <p className="citations-subtitle" style={{ fontSize: '1.05rem', color: '#cbd5e1', margin: '10px 0 25px 0', lineHeight: 1.6 }}>{t('citations_sub')}</p>
          <ul className="citations-list">
            <li>
              <cite><a href="https://www.fda.gov/" target="_blank" rel="noopener noreferrer" className="citation-link">FDA (U.S. Food and Drug Administration)</a></cite>
              <span className="citation-desc"> {t('citation_fda_desc')}</span>
            </li>
            <li>
              <cite><a href="https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32009R1223" target="_blank" rel="noopener noreferrer" className="citation-link">European Commission (Regulation EC 1223/2009)</a></cite>
              <span className="citation-desc"> {t('citation_ec_desc')}</span>
            </li>
            <li>
              <cite><a href="https://pubmed.ncbi.nlm.nih.gov/" target="_blank" rel="noopener noreferrer" className="citation-link">PubMed (National Institutes of Health)</a></cite>
              <span className="citation-desc"> {t('citation_pubmed_desc')}</span>
            </li>
            <li>
              <cite><a href="https://echa.europa.eu/" target="_blank" rel="noopener noreferrer" className="citation-link">ECHA (European Chemicals Agency)</a></cite>
              <span className="citation-desc"> {t('citation_echa_desc')}</span>
            </li>
          </ul>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
         SECTION 5: BLOG MARQUEE TRACK
         ══════════════════════════════════════════════════════════════ */}
      <section className="landing-blog-section" style={{ direction: isRtl ? 'rtl' : 'ltr', paddingBottom: '4rem' }}>
        <div className="container">
          <div className="section-header" style={{ textAlign: 'center' }}>
            <h2 className="section-title" style={{ color: '#fff' }}>
              {t('blog_title_1')}<span className="text-mint">{t('blog_title_mint')}</span>
            </h2>
            <p className="section-subtitle">{t('blog_subtitle')}</p>
          </div>
          
          <div className="blog-marquee-wrapper">
            <div className={`blog-marquee-track ${isRtl ? 'rtl-track' : 'ltr-track'}`}>
              {[...activeArticles, ...activeArticles].map((article, idx) => {
                const catLabel = article.category === 'claims' ? t('blog_cat_claims') : article.category === 'audit' ? t('blog_cat_audit') : t('blog_cat_science');
                return (
                  <a
                    href={`/blog/${article.slug}`}
                    key={`${article.slug}-${idx}`}
                    className={`blog-card marquee-blog-card ${article.category === 'claims' ? 'cat-claims' : article.category === 'audit' ? 'cat-science' : 'cat-science'}`}
                    style={{ textDecoration: 'none', textAlign: isRtl ? 'right' : 'left', width: '350px', flexShrink: 0 }}
                  >
                    <div className="blog-card-meta-top" style={{ flexDirection: isRtl ? 'row-reverse' : 'row' }}>
                      <span className="blog-card-cat-badge-clean">{catLabel}</span>
                      <span className="blog-card-read-clean">
                        {article.readTime} {t('blog_read_min')}
                      </span>
                    </div>
                    <h3 className="blog-card-title">{article.seo.title.split(' | ')[0]}</h3>
                    <p className="blog-card-excerpt">{article.seo.description}</p>
                    <div style={{ display: 'flex', justifyContent: isRtl ? 'flex-end' : 'flex-start', marginTop: 'auto', paddingTop: '10px' }}>
                      <span style={{ color: '#10b981', fontSize: '0.85rem', fontWeight: 700 }}>
                        {t('blog_read_btn')} {isRtl ? '←' : '→'}
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
          <div className="landing-blog-cta" style={{ textAlign: 'center' }}>
            <a href="/blog" className="landing-blog-cta-btn" style={{ color: '#10b981', textDecoration: 'none', fontWeight: 700 }}>
              {t('blog_cta_btn')}
            </a>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
         SECTION 6: FOOTER CALL TO ACTION (CTA)
         ══════════════════════════════════════════════════════════════ */}
      <section className="footer-cta" style={{ direction: isRtl ? 'rtl' : 'ltr' }}>
        <div className="grid-overlay top-fade" />
        <div className="container cta-content animate-scale-in">
          <div className="brand-logo-large">
            <img src={wathiqLogo} alt="Wathiq" style={{ height: '150px' }} />
          </div>
          <h2 className="cta-headline" style={{ color: '#fbbf24', fontSize: '2.5rem', fontWeight: 900 }}>
            {t('footer_headline')}
          </h2>
          <p className="cta-sub" style={{ color: '#cbd5e1', marginBottom: '2rem' }}>
            {t('footer_sub')}
          </p>

          <DownloadButtonsGroup />

          <div className="trust-badges" style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', marginTop: '2rem' }}>
            <span className="badge"><CheckCircle2 size={14} /> {t('footer_badge_safe')} </span>
            <span className="badge"><CheckCircle2 size={14} /> {t('footer_badge_local')}</span>
            <span className="badge"><CheckCircle2 size={14} /> {t('footer_badge_free')}</span>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
         SECTION 7: PURE-CSS MODALS & BOTTOM SHEETS
         ══════════════════════════════════════════════════════════════ */}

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
          <h3 className="sleek-modal-main-title">{isAr ? '📋 لصق المكونات (INCI)' : 'Paste Ingredients'}</h3>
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
          <h3 className="sleek-modal-main-title">{isAr ? '📷 تصوير المكونات' : 'Scan Ingredients'}</h3>
          <button type="button" className="sleek-close-btn" onClick={() => setShowScanModal(false)} aria-label={isAr ? 'إغلاق' : 'Close'}><X size={16} /></button>
        </div>

        <div className="sleek-dropzone-clean" onClick={() => document.getElementById('scan-file-input').click()} role="button" tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') document.getElementById('scan-file-input').click(); }}>
          <Camera size={32} className="dropzone-icon" aria-hidden="true" />
          <p>{selectedImageName || (isAr ? 'انقر لاختيار صورة العبوة' : 'Click to select image')}</p>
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

      {/* Global Wathiq Footer */}
      <WathiqFooter />
    </div>
  );
}

// --- END OF FILE SearchHomePage.jsx ---