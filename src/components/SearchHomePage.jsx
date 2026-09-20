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
import SearchHomepageOrchestrator from './searchhomepage/SearchHomepageOrchestrator';
import MarketingClaimsSection from './searchhomepage/MarketingClaimsSection';
import BentoFeaturesSection from './searchhomepage/BentoFeaturesSection';
import SearchHomeModals from './searchhomepage/SearchHomeModals';
import AnalysisReportDashboard from './searchhomepage/AnalysisReportDashboard';
import TreasureMapSection from './searchhomepage/TreasureMapSection';
import LiquidWaveLoader from './searchhomepage/LiquidWaveLoader';
import ScientificCitationsSection from './searchhomepage/ScientificCitationsSection';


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
    'نحلل التراكيز والفعالية الطبية كيميائياً...',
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
  const [scanError, setScanError] = useState('');

  // Blog Articles mapping
  const allArticles = {
    ar: articlesAr,
    fr: articlesFr,
    en: articlesEn
  };
  const activeArticles = allArticles[lang] || articlesAr;

  const handleProductClick = (prod) => {
    setIsDropdownOpen(false);
    setSearchQuery('');

    const catId = prod.category?.id || 'skin_serum';
    const productClaims = (prod.claims && prod.claims.length > 0)
      ? prod.claims
      : getClaimsByProductType(catId).slice(0, 4);

    setPendingProduct(prod);
    setSelectedClaims(productClaims);
    setShowOptionsModal(true);
    setActiveProduct(prod);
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
      const safeSetLoadingCatalog = typeof setLoadingCatalog === 'function' ? setLoadingCatalog : () => {};
      try {
        safeSetLoadingCatalog(true);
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
        safeSetLoadingCatalog(false);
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
      verdict: fullAnalysisData.finalVerdict || 'تركيبة عالية الجودة والفعالية',
      breakdown: fullAnalysisData.scoreBreakdown || [],
      marketingResults: sortedMarketingResults
    };
  };

  const executeAnalysis = async (productOrCustom, payload) => {
    setAnalyzing(true);
    setActiveProduct(productOrCustom);
    setIsDropdownOpen(false);
    setShowIngredients(false);
    
    try {
      const response = await fetch(VERCEL_EVALUATE_URL, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error(t('error_analysis_failed'));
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
      alert(t('error_server_connection'));
    } finally {
      setAnalyzing(false);
    }
  };

  const analyzeProduct = async (productOrCustom) => {
    // Close the options modal immediately so the sheet can slide down
    // and the page can show the compact loading state while analysis runs.
    setShowOptionsModal(false);

    const type = productOrCustom.category?.id || pasteCategory || 'skin_serum';
    const claims = productOrCustom.claims?.length > 0
      ? productOrCustom.claims
      : (productOrCustom.selectedClaims?.length > 0 ? productOrCustom.selectedClaims : getClaimsByProductType(type).slice(0, 4));
      
    const list = (productOrCustom.ingredients || '').split(/[,;\n]/).map(s => s.trim()).filter(s => s.length > 1);
    executeAnalysis(productOrCustom, { ingredients_list: list, product_type: type, selected_claims: claims, user_profile: { allergies: [], conditions: [] }});
  };

  const handleImageProcess = () => {
      if (!selectedImageFile) return;
      // Close scan modal immediately and show the compact loading state.
      setShowScanModal(false);
      setAnalyzing(true);

      const scanFailureText = t('error_image_read_failed');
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

              if (!ocrRes.ok) {
                const failureReason = ocrData?.error?.details || ocrData?.error || ocrData?._debug?.fallback_reason || ocrData?.details || `HTTP ${ocrRes.status}`;
                console.warn('OCR server failure:', failureReason);
                throw new Error(scanFailureText);
              }

              let jsonResponse = typeof ocrData.result === 'object' ? ocrData.result : JSON.parse(ocrData.result.replace(/```json|```/g, '').trim());
              if (jsonResponse.status !== 'success' || !jsonResponse.ingredients_list) {
                  const failureReason = jsonResponse.status ? jsonResponse.status : (ocrData?._debug?.fallback_reason || 'Could not detect ingredients');
                  console.warn('OCR parse failure:', failureReason);
                  if (jsonResponse.status === 'front_label_detected') {
                    throw new Error(t('error_image_front_label'));
                  }
                  throw new Error(scanFailureText);
              }

              const rawList = jsonResponse.ingredients_list;
              const detectedType = jsonResponse.detected_type || 'skin_serum';

              executeAnalysis(
                { name: isAr ? 'تحليل الصورة الممسوحة' : 'Scanned Image Analysis', brand: 'Wathiq Vision', category: { id: detectedType, label: 'Scanned' } },
                { ingredients_list: rawList, product_type: detectedType, selected_claims: getClaimsByProductType(detectedType).slice(0, 4), user_profile: { allergies: [], conditions: [] } }
              );

          } catch (err) {
              console.error("Vision Error:", err);
              const failureMessage = err?.message || t('error_image_read_failed');
              setScanError(failureMessage);
              setShowScanModal(true);
              setAnalyzing(false);
          }
      };
  };

  const handlePasteSubmit = async () => {
      if (!pasteIngredients.trim()) return;
      // Close paste modal immediately and show the compact loading state.
      setShowPasteModal(false);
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
      setIsDropdownOpen(true);
    } else if (type === 'paste') {
      setShowPasteModal(true);
    } else if (type === 'scan' || type === 'scan_inci') {
      setScanError('');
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

  return (
    <div className="search-home-wrapper" dir={isAr ? 'rtl' : 'ltr'}>
      <SEO
        title={isAr ? "وثيق | التحقق من ادعاءات المنتجات التجميلية" : "Wathiq | Cosmetic Product Efficacy Search Engine"}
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

        <SearchHomepageOrchestrator
          isAr={isAr}
          popularProducts={catalog}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          isDropdownOpen={isDropdownOpen}
          setIsDropdownOpen={setIsDropdownOpen}
          filteredProducts={filteredProducts}
          onSelectProduct={handleProductClick}
          onPrimaryAction={() => handleAction('scan')}
          onAction={handleAction}
          activeProduct={activeProduct}
          analyzing={analyzing}
        />

        {/* Visual Quick Try Section (Marquee Ticker) */}
        <div className="quick-try-section animate-fade-in delay-300">
          <h2 className="quick-try-header">
  <span>{isAr ? 'جرّبي مع أشهر المنتجات:' : 'Test with popular products:'}</span>
</h2>
          
          <div className="qt-marquee-wrapper">
            {/* Render 2 identical sets of products to create a seamless infinite loop */}
            <div className={`qt-marquee-track ${isRtl ? 'rtl-track' : 'ltr-track'}`}>
              {[...catalog.slice(0, 6), ...catalog.slice(0, 6)].map((p, index) => (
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
  <LiquidWaveLoader t={t} loadingStages={loadingStages} stageIndex={stageIndex} />
)}

        {/* COMPACT HUD DASHBOARD */}
        {!analyzing && (
          <AnalysisReportDashboard 
            analysisResult={analysisResult} 
            activeProduct={activeProduct}
            isAr={isAr}
            resultsRef={resultsRef}
            onSaveClick={() => setShowConversionModal(true)}
          />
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
<BentoFeaturesSection />

      {/* ══════════════════════════════════════════════════════════════
         SECTION 3: HOW IT WORKS (TREASURE MAP)
         ══════════════════════════════════════════════════════════════ */}
      <TreasureMapSection t={t} isRtl={isRtl} />

      {/* ══════════════════════════════════════════════════════════════
         SECTION 4: SCIENTIFIC CITATIONS (SEO & TRUST)
         ══════════════════════════════════════════════════════ */}
      <ScientificCitationsSection t={t} isRtl={isRtl} />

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
      {/* ══════════════════════════════════════════════════════════════
         SECTION 7: PURE-CSS MODALS & BOTTOM SHEETS
         ══════════════════════════════════════════════════════════════ */}
      <SearchHomeModals 
        isAr={isAr}
        analyzing={analyzing}
        showOptionsModal={showOptionsModal}
        setShowOptionsModal={setShowOptionsModal}
        pendingProduct={pendingProduct}
        selectedClaims={selectedClaims}
        setSelectedClaims={setSelectedClaims}
        analyzeProduct={analyzeProduct}
        showPasteModal={showPasteModal}
        setShowPasteModal={setShowPasteModal}
        pasteCategory={pasteCategory}
        setPasteCategory={setPasteCategory}
        pasteIngredients={pasteIngredients}
        setPasteIngredients={setPasteIngredients}
        handlePasteSubmit={handlePasteSubmit}
        showScanModal={showScanModal}
        setShowScanModal={setShowScanModal}
        selectedImageName={selectedImageName}
        setSelectedImageFile={setSelectedImageFile}
        setSelectedImageName={setSelectedImageName}
        handleImageProcess={handleImageProcess}
        scanError={scanError}
        showConversionModal={showConversionModal}
        setShowConversionModal={setShowConversionModal}
      />

      {/* Global Wathiq Footer */}
      <WathiqFooter />
    </div>
  );
}

// --- END OF FILE SearchHomePage.jsx ---