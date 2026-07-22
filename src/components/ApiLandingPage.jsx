import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Terminal, Zap, ShoppingCart, ShieldCheck, 
  Layers, Box, AlertTriangle, CheckCircle2, 
  UserCircle, HeartPulse, Activity, Code2, LineChart, 
  ArrowLeft, Check, XCircle, Info, Globe, ChevronDown
} from 'lucide-react';
import SEO from './SEO';
import wathiqLogo from '../assets/wathiq-logo.png';
import WathiqFooter from './WathiqFooter';
import { useLang } from '../context/LangContext';
import '../LandingPage.css';
import '../ApiLandingPage.css';

// ─── البيانات الأساسية للمحرك ───
const commonAllergies = [
  { id: 'nuts', name: { ar: 'حساسية المكسرات', en: 'Nut allergy' } },
  { id: 'soy', name: { ar: 'حساسية الصويا', en: 'Soy allergy' } },
  { id: 'fragrance', name: { ar: 'حساسية العطور', en: 'Fragrance allergy' } },
  { id: 'salicylates', name: { ar: 'حساسية الساليسيلات', en: 'Salicylates allergy' } },
  { id: 'gluten', name: { ar: 'حساسية الغلوتين', en: 'Gluten allergy' } },
  { id: 'bees', name: { ar: 'حساسية منتجات النحل', en: 'Bee product allergy' } }
];

const basicSkinTypes = [
  { id: 'normal', label: { ar: 'عادية', en: 'Normal' } },
  { id: 'oily', label: { ar: 'دهنية', en: 'Oily' } },
  { id: 'dry', label: { ar: 'جافة', en: 'Dry' } },
  { id: 'combo', label: { ar: 'مختلطة', en: 'Combination' } }
];

const basicScalpTypes = [
  { id: 'normal', label: { ar: 'عادية', en: 'Normal' } },
  { id: 'oily', label: { ar: 'دهنية', en: 'Oily' } },
  { id: 'dry', label: { ar: 'جافة', en: 'Dry' } }
];

const commonConditions = [
  { id: 'acne_prone', category: 'skin_concern', name: { ar: 'حب الشباب', en: 'Acne prone' } },
  { id: 'sensitive_skin', category: 'skin_concern', name: { ar: 'بشرة حساسة', en: 'Sensitive skin' } },
  { id: 'rosacea_prone', category: 'skin_concern', name: { ar: 'الوردية', en: 'Rosacea' } },
  { id: 'eczema', category: 'skin_concern', name: { ar: 'الأكزيما', en: 'Eczema' } },
  { id: 'sensitive_scalp', category: 'scalp_concern', name: { ar: 'فروة رأس حساسة', en: 'Sensitive scalp' } },
  { id: 'dandruff', category: 'scalp_concern', name: { ar: 'قشرة الرأس', en: 'Dandruff' } },
  { id: 'pregnancy_nursing', category: 'health', name: { ar: 'الحمل والرضاعة', en: 'Pregnancy & nursing' } },
  { id: 'high_blood_pressure', category: 'health', name: { ar: 'ضغط دم مرتفع', en: 'High blood pressure' } }
];

const PRODUCT_TYPES = [
  { id: 'cleanser', labelAr: 'غسول', category: 'skin' },
  { id: 'skin_serum', labelAr: 'سيروم بشرة', category: 'skin' },
  { id: 'lotion_cream', labelAr: 'كريم / لوشن', category: 'skin' },
  { id: 'sunscreen', labelAr: 'واقي شمس', category: 'skin' },
  { id: 'toner', labelAr: 'تونر', category: 'skin' },
  { id: 'eye_cream', labelAr: 'كريم عين', category: 'skin' },
  { id: 'mask', labelAr: 'ماسك بشرة', category: 'skin' },
  { id: 'scrub', labelAr: 'مقشر (سكراب)', category: 'skin' },
  { id: 'body_wash', labelAr: 'غسول جسم', category: 'skin' },
  
  { id: 'shampoo', labelAr: 'شامبو', category: 'hair' },
  { id: 'conditioner', labelAr: 'بلسم (Conditioner)', category: 'hair' },
  { id: 'hair_mask', labelAr: 'ماسك شعر', category: 'hair' },
  { id: 'hair_serum', labelAr: 'سيروم شعر', category: 'hair' },
  { id: 'oil_replacement', labelAr: 'بديل الزيت', category: 'hair' },

  { id: 'oil_blend', labelAr: 'خلطة زيوت', category: 'global' },
  { id: 'other', labelAr: 'منتج آخر', category: 'global' },
];

const REAL_DEFAULT_FORMULAS = {
  cleanser: "Aqua, Glycerin, Cetearyl Alcohol, Ceramide NP, Ceramide AP, Ceramide EOP, Hyaluronic Acid, Cholesterol, Phenoxyethanol, Xanthan Gum, Coco-Betaine",
  skin_serum: "Aqua, Niacinamide, Pentylene Glycol, Zinc PCA, Tamarindus Indica Seed Gum, Xanthan Gum, Isoceteth-20, Ethoxydiglycol, Phenoxyethanol, Chlorphenesin",
  lotion_cream: "Aqua, Glycerin, Caprylic/Capric Triglyceride, Niacinamide, Cetearyl Alcohol, Ceramide NP, Ceramide AP, Ceramide EOP, Hyaluronic Acid, Cholesterol, Xanthan Gum",
  sunscreen: "Aqua, Diisopropyl Sebacate, Alcohol Denat., Ethylhexyl Salicylate, Ethylhexyl Triazone, Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine, Butyl Methoxydibenzoylmethane, Glycerin, Silica, Tocopherol",
  toner: "Aqua, Glycolic Acid, Sodium Hydroxide, Glycerin, Aloe Barbadensis Leaf Juice, Panax Ginseng Root Extract, Fructose, Glucose, Hexyl Nicotinate, Caramel, Phenoxyethanol",
  eye_cream: "Aqua, Butyrospermum Parkii Butter, Persea Gratissima Oil, Glycerin, Propylene Glycol, Squalane, PEG-100 Stearate, Glyceryl Stearate, Tocopheryl Acetate, Phenoxyethanol",
  mask: "Aqua, Kaolin, Glycerin, Glyceryl Stearate, Zea Mays Starch, Decyl Glucoside, Charcoal Powder, Polyglycerin-10, Citric Acid, Phenoxyethanol",
  scrub: "Aqua, Juglans Regia Shell Powder, Glycerin, Glyceryl Stearate, Cetearyl Alcohol, Zea Mays Kernel Meal, Cocamidopropyl Betaine, Prunus Armeniaca Fruit Extract, Phenoxyethanol",
  shampoo: "Aqua, Sodium Laureth Sulfate, Cocamidopropyl Betaine, Zinc Pyrithione, Sodium Chloride, Parfum, Dimethicone, Salicylic Acid, Prunus Amygdalus Dulcis Oil, Sodium Benzoate",
  conditioner: "Aqua, Cetearyl Alcohol, Behentrimonium Chloride, Cetyl Esters, Prunus Amygdalus Dulcis Oil, Salicylic Acid, Isopropyl Alcohol, Glycerin, Citric Acid, Phenoxyethanol",
  hair_mask: "Aqua, Cetearyl Alcohol, Stearamidopropyl Dimethylamine, Isopropyl Myristate, Musa Paradisiaca Fruit Juice, Glycine Soja Oil, Helianthus Annuus Seed Oil, Salicylic Acid",
  hair_serum: "Cyclopentasiloxane, Dimethiconol, Chamomilla Recutita Flower Extract, Cocos Nucifera Oil, Helianthus Annuus Seed Oil, Nelumbo Nucifera Flower Extract, Tocopherol",
  oil_replacement: "Aqua, Dimethicone, Stearamidopropyl Dimethylamine, Cetyl Alcohol, Quaternium-18, Stearyl Alcohol, PEG-2M, Isopropyl Alcohol, Citric Acid",
  oil_blend: "Prunus Amygdalus Dulcis Oil, Ricinus Communis Seed Oil, Argania Spinosa Kernel Oil, Simmondsia Chinensis Seed Oil, Tocheryl Acetate, Rosmarinus Officinalis Leaf Oil",
  body_wash: "Aqua, Cocamidopropyl Betaine, Sodium Hydroxypropyl Starch Phosphate, Lauric Acid, Sodium Lauroyl Glycinate, Sodium Chloride, Glycerin",
  other: "Aqua, Glycerin, Propylene Glycol, Phenoxyethanol, Ethylhexylglycerin"
};

const ApiLandingPage = () => {
  const { lang } = useLang();
  
  const [activeTab, setActiveTab] = useState('vanilla');
  const [productType, setProductType] = useState('skin_serum');
  const [demoIngredients, setDemoIngredients] = useState(REAL_DEFAULT_FORMULAS.skin_serum);
  const [skinType, setSkinType] = useState('oily');
  const [scalpType, setScalpType] = useState('normal');
  const [selectedConditions, setSelectedConditions] = useState([]);
  const [selectedAllergies, setSelectedAllergies] = useState([]);
  const [activeSelectModal, setActiveSelectModal] = useState(null); 
  const [isWidgetActivated, setIsWidgetActivated] = useState(false);

  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [demoResult, setDemoResult] = useState(null);
  const [apiError, setApiError] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (activeSelectModal) setActiveSelectModal(null);
        else setIsModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen, activeSelectModal]);
  const selectedProductCategory = PRODUCT_TYPES.find(pt => pt.id === productType)?.category || 'skin';
  const showSkinType = selectedProductCategory === 'skin' || selectedProductCategory === 'global';
  const showScalpType = selectedProductCategory === 'hair' || selectedProductCategory === 'global';

  const handleProductTypeChange = (e) => {
    const nextType = e.target.value;
    setProductType(nextType);
    setDemoIngredients(REAL_DEFAULT_FORMULAS[nextType] || REAL_DEFAULT_FORMULAS.other);
    setDemoResult(null);
  };

  const toggleSelection = (id, list, setList) => {
    if (list.includes(id)) setList(list.filter(item => item !== id));
    else setList([...list, id]);
  };

  const DEMO_TIMEOUT_MS = 8000;
  const DEMO_MAX_RETRIES = 2;
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const validateDemoInput = (ingredients, type) => {
    const errors = [];
    const list = ingredients.split(',').map((i) => i.trim()).filter(Boolean);
    if (list.length === 0) errors.push('أضف مكوناً واحداً على الأقل.');
    else if (list.length > 60) errors.push('عدد المكونات كبير جداً (الحد الأقصى 60).');
    if (!type) errors.push('اختر نوع المنتج أولاً.');
    return { errors, list };
  };

  const runDemoAnalysis = async () => {
    const startTime = Date.now();
    const currentFormula = demoIngredients.trim() || REAL_DEFAULT_FORMULAS[productType] || REAL_DEFAULT_FORMULAS.other;
    const { errors, list: ingredientsArray } = validateDemoInput(currentFormula, productType);

    if (errors.length) {
      setApiError(errors.join(' '));
      setDemoResult(null);
      return;
    }

    setIsAnalyzing(true);
    setDemoResult(null);
    setApiError(null);

    const payload = {
      ingredients_list: ingredientsArray,
      product_type: productType,
      user_profile: { skinType, scalpType, allergies: selectedAllergies, conditions: selectedConditions },
      selected_claims: [],
    };

    let lastError;

    for (let attempt = 0; attempt <= DEMO_MAX_RETRIES; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), DEMO_TIMEOUT_MS);

      try {
        const response = await fetch('https://oilguard-backend.vercel.app/api/evaluate.js', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
        clearTimeout(timer);

        if (!response.ok) {
          if ((response.status >= 500 || response.status === 429) && attempt < DEMO_MAX_RETRIES) {
            await sleep(300 * 2 ** attempt);
            continue;
          }
          throw new Error(`خطأ في السيرفر: ${response.status}`);
        }

        const data = await response.json();

        // ⏱️ زمن تحميل سلس لمدة 0.4 ثانية (400ms) لإبراز حركة الفحص بشكل مريح
        const elapsedTime = Date.now() - startTime;
        if (elapsedTime < 400) {
          await sleep(400 - elapsedTime);
        }

        setDemoResult({
          safetyScore: data.safety?.score || 0,
          matchStatus: data.personalMatch?.status || 'unknown',
          alerts: data.user_specific_alerts || [],
        });
        setIsAnalyzing(false);
        return;

      } catch (error) {
        clearTimeout(timer);
        lastError = error;
        const isTimeout = error.name === 'AbortError';

        if (attempt === DEMO_MAX_RETRIES) break;
        if (isTimeout) {
          await sleep(300 * 2 ** attempt);
          continue;
        }
        break;
      }
    }

    setApiError(
      lastError?.name === 'AbortError'
        ? 'استغرق التحليل وقتاً طويلاً. حاول مرة أخرى.'
        : 'تعذر الاتصال بالخادم. يرجى المحاولة لاحقاً.'
    );
    setIsAnalyzing(false);
  };

  const getWidgetTheme = (safetyScore, matchStatus) => {
    if (matchStatus === 'danger' || safetyScore < 40) {
      return { class: 'theme-danger', Icon: XCircle, title: 'غير مناسب لاحتياجاتك' };
    }
    if (matchStatus === 'warning' || safetyScore < 75) {
      return { class: 'theme-warning', Icon: AlertTriangle, title: 'يحتوي على ملاحظات' };
    }
    return { class: 'theme-good', Icon: CheckCircle2, title: 'آمن ومناسب لاحتياجاتك' };
  };

  return (
    <div className="landing-wrapper api-wrapper" style={{ minHeight: '100vh' }}>
      <SEO
        title="Wathiq API"
        description="اربط متجرك بـ Wathiq API لزيادة المبيعات وتقليل المرتجعات عبر دمج التوافق الشخصي للمنتجات."
      />
      <div className="api-bg-pattern" />

      <header className="api-hero container">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="api-hero-inner"
        >
          <div className="api-badge">
            <Code2 size={16} />
            <span>Wathiq Engine API - للعلامات التجارية والمتاجر</span>
          </div>
          <h1 className="api-hero-title">
            تسوق مخصص يضاعف المبيعات.<br />
            <span className="text-mint">بدون أي احتكاك.</span>
          </h1>
          <p className="api-hero-sub">
            حوّل متجرك الإلكتروني إلى "مستشار جمال" ذكي. دع وثيق يحلل المكونات بصمت ويؤكد للعميل مدى أمان وملاءمة المنتج لبشرته قبل إضافته للسلة.
          </p>
          <div className="api-hero-actions">
            <a href="#demo" className="btn-primary large cta-btn-glow" style={{ textDecoration: 'none' }}>
              <span className="shine-effect" />
              جرب المحرك الحي (API)
            </a>
            <a href="#docs" className="btn-secondary large" style={{ textDecoration: 'none' }}>
              <Layers size={18} style={{marginLeft: '8px'}} />
              كيف يعمل الربط؟
            </a>
          </div>
          
          <div className="api-hero-metrics">
            <div className="metric-item">
              <span className="metric-val text-mint">-14%</span>
              <span className="metric-label">انخفاض المرتجعات</span>
            </div>
            <div className="metric-divider"></div>
            <div className="metric-item">
              <span className="metric-val text-mint">+22%</span>
              <span className="metric-label">زيادة ثقة المشتري</span>
            </div>
            <div className="metric-divider"></div>
            <div className="metric-item">
              <span className="metric-val text-mint">&lt; 100ms</span>
              <span className="metric-label">استجابة فورية</span>
            </div>
          </div>
        </motion.div>
      </header>

      <main>
        <section id="demo" className="container section-padding">
          <div className="section-header-center" style={{marginBottom: '3rem'}}>
            <h2 className="section-title">محاكي <span className="text-mint">الواجهة البرمجية (Playground)</span></h2>
            <p className="section-subtitle" style={{color: '#A3B1AC'}}>اختر نوع المنتج، لتشاهد كيف يتكيف المحرك ويغير التركيبة ومقاييس البشرة والفروة تلقائياً.</p>
          </div>

          <div className="api-demo-container">
            <div className="api-demo-grid">
              
              {/* ── القسم الأيمن: لوحة المطور والتاجر (Developer Console) ── */}
              <div className="api-demo-input-section">
                
                <div className="api-engine-group">
                  <div className="api-engine-label" style={{justifyContent: 'space-between'}}>
                    <span style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                      <Box size={16} className="text-mint"/> إعدادات المنتج (Developer Setup)
                    </span>
                    <span className="docs-ref-tag" style={{fontSize: '0.72rem'}}>جهة المتجر</span>
                  </div>
                  
                  <label style={{fontSize: '0.82rem', color: '#A3B1AC', marginTop: '4px'}}>نوع المنتج المقترح في المتجر:</label>
                  <select className="api-select" value={productType} onChange={handleProductTypeChange}>
                    {PRODUCT_TYPES.map(pt => (
                      <option key={pt.id} value={pt.id}>{pt.labelAr}</option>
                    ))}
                  </select>

                  <label style={{fontSize: '0.82rem', color: '#A3B1AC', marginTop: '8px'}}>قائمة المكونات الكيميائية (INCI Ingredients):</label>
                  <textarea 
                    className="api-textarea"
                    value={demoIngredients}
                    onChange={(e) => {
                      setDemoIngredients(e.target.value);
                      setDemoResult(null);
                    }}
                    rows="4"
                    placeholder="ضع قائمة الـ INCI المفصولة بفواصل هنا..."
                  />
                </div>

                <div className="api-engine-divider" />

                {/* معاينة طلب الـ API الفعلي (JSON Payload) */}
                <div className="api-engine-group">
                  <div className="api-engine-label">
                    <Terminal size={15} className="text-mint"/> طلب الـ API المرسل (API Payload)
                  </div>
                  <div className="docs-code-block" style={{fontSize: '0.78rem', background: '#0d1713', padding: '1rem', maxHeight: '180px', overflowY: 'auto'}} dir="ltr">
                    <pre><code>{JSON.stringify({
                      product_type: productType,
                      ingredients_list: demoIngredients.split(',').map(i => i.trim()).filter(Boolean).slice(0, 4).concat(['...']),
                      user_profile: {
                        skinType: showSkinType ? skinType : undefined,
                        scalpType: showScalpType ? scalpType : undefined,
                        conditions: selectedConditions,
                        allergies: selectedAllergies
                      }
                    }, null, 2)}</code></pre>
                  </div>
                </div>

                <button 
                  className="btn-primary api-submit-btn" 
                  onClick={runDemoAnalysis}
                  disabled={isAnalyzing}
                >
                  {isAnalyzing ? <div className="spinner-small"></div> : <Zap size={18} />}
                  {isAnalyzing ? 'جاري الاستعلام...' : 'إرسال طلب تجريبي (Test API)'}
                </button>

                {apiError && <div className="api-error-message mt-3"><AlertTriangle size={16}/> {apiError}</div>}
              </div>

              {/* ── القسم الأيسر: محاكاة تجربة المشتري ── */}
              <div className="api-demo-output-section">
                <div className="api-demo-header" style={{justifyContent: 'center', color: '#A3B1AC', fontSize: '0.9rem'}}>
                  <ShoppingCart size={16} /> معاينة حية: تجربة الزائر على صفحة المنتج
                </div>
                
                <div className="store-mockup-wrapper">
                  <div className="store-header-mock">
                    <span className="store-logo-mock">BEAUTY STORE</span>
                    <div className="store-nav-mock"><div/><div/><div/></div>
                  </div>

                  <div className="store-product-layout">
                    <div className="store-product-image" style={{
                      background: 'linear-gradient(135deg, #e0f2fe 0%, #f0fdf4 50%, #fef9c3 100%)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3.5rem'
                    }}>
                      <span>{
                        productType.includes('shampoo') ? '🧴' :
                        productType.includes('serum') ? '💧' :
                        productType.includes('sunscreen') ? '☀️' :
                        productType.includes('mask') ? '🧖' :
                        productType.includes('oil') ? '🫙' :
                        productType.includes('cream') || productType.includes('lotion') ? '🍶' :
                        productType.includes('scrub') ? '✨' : '🌿'
                      }</span>
                    </div>
                    <div className="store-product-details">
                      <div className="store-brand-name">Cosmetics Lab</div>
                      <div className="store-product-title">
                         {PRODUCT_TYPES.find(p => p.id === productType)?.labelAr || 'منتج عناية'}
                      </div>
                      <div className="store-product-price">
                        120 ر.س
                        <span className="store-old-price">180 ر.س</span>
                      </div>
                    </div>
                  </div>

                  {/* ── الويدجت الفاخر الجديد ── */}
                  {/* ── الحاوية الثابتة الدائمة (Zero Snapping & Fixed Dimensions) ── */}
                  <div className="wathiq-realistic-widget-container">
                    
                    {/* 1. الزر الأولي (قبل النقر الأول) */}
                    {!isWidgetActivated && (
                      <div className="shopper-trigger-wrapper">
                        <button
                          type="button"
                          className="shopper-scan-trigger-btn"
                          onClick={() => {
                            setIsWidgetActivated(true); // تفعيل الحاوية الثابتة دائمياً
                            setIsModalOpen(true);       // فتح النافذة المنبثقة
                          }}
                        >
                          <div className="sst-content">
                            <div className="sst-text">
                              <span className="sst-title">افحص الملاءمة مع وثيق</span>
                              <span className="sst-subtitle">هل هذا المنتج يناسب بشرتك؟</span>
                            </div>
                            <img src={wathiqLogo} alt="وثيق" className="sst-logo" />
                          </div>
                        </button>
                      </div>
                    )}

                    {/* 2. الحاوية الرئيسية الثابتة (تتحمل كل الحالات: الانتظار -> التحميل -> النتيجة بنفس الحجم) */}
                    {isWidgetActivated && (
                      <div className="wathiq-fixed-card">
                        <AnimatePresence mode="wait">
                          
                          {/* حالة أ: جاري التحميل (Inside Fixed Card) */}
                          {isAnalyzing && (
                            <motion.div
                              key="loading"
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -8 }}
                              transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
                              className="wtb-loading-state"
                            >
                              <div className="spinner-green" />
                              <span>جاري فحص الملاءمة والمكونات...</span>
                            </motion.div>
                          )}

                          {/* حالة ب: في انتظار الفحص / فتح النافذة المنبثقة */}
                          {!demoResult && !isAnalyzing && (
                            <motion.div
                              key="waiting"
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -8 }}
                              transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
                              className="wtb-state-wrapper"
                            >
                              <div className="wtb-header">
                                <div className="wtb-powered">
                                  <img style={{ width: '100px', height: 'auto' }} src={wathiqLogo} alt="وثيق" />
                                  <span>محلل بواسطة وثيق</span>
                                </div>
                                <span className="wtb-status-pill">في انتظار الفحص</span>
                              </div>

                              <div className="wtb-waiting-body">
                                <p>حدد تفضيلات بشرتك في النافذة المنبثقة للبدء...</p>
                                <button type="button" className="swc-edit-profile-btn" onClick={() => setIsModalOpen(true)}>
                                  ⚙️ فتح إعدادات الفحص
                                </button>
                              </div>
                            </motion.div>
                          )}

                          {/* حالة ج: عرض النتيجة النهائي (Inside Fixed Card) */}
                          {demoResult && !isAnalyzing && (() => {
                            const theme = getWidgetTheme(demoResult.safetyScore, demoResult.matchStatus);
                            const ThemeIcon = theme.Icon;
                            return (
                              <motion.div
                                key="result"
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
                                className="wtb-state-wrapper"
                              >
                                <div className="wtb-header">
                                  <div className="wtb-powered">
                                    <img src={wathiqLogo} alt="وثيق" style={{ width: '40px', height: 'auto' }} />
                                    <span>محلل بواسطة وثيق</span>
                                  </div>
                                  
                                  {/* حلقة نسبة الأمان */}
                                  <div className={`wtb-ring-container ${theme.class}`}>
                                    <svg className="wtb-ring-svg" viewBox="0 0 36 36">
                                      <path
                                        className="wtb-ring-bg"
                                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                      />
                                      <motion.path
                                        className="wtb-ring-fill"
                                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                        initial={{ strokeDasharray: '0, 100' }}
                                        animate={{ strokeDasharray: `${demoResult.safetyScore ?? 0}, 100` }}
                                        transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
                                      />
                                    </svg>
                                    <div className="wtb-ring-val">{demoResult.safetyScore ?? 0}%</div>
                                  </div>
                                </div>

                                {/* Verdict — always fixed position right under header */}
                                <div className="wtb-verdict-row">
                                  <ThemeIcon size={17} className="wtb-verdict-icon" />
                                  <span className="wtb-verdict-text">{theme.title}</span>
                                </div>

                                {/* Alerts — flexible, grows/shrinks based on count */}
                                <div className="wtb-alerts">
                                  {demoResult.alerts.length > 0 ? (
                                    demoResult.alerts.slice(0, 3).map((alert, i) => (
                                      <motion.div
                                        key={i}
                                        initial={{ opacity: 0, x: -6 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ duration: 0.25, delay: i * 0.08, ease: [0.4, 0, 0.2, 1] }}
                                        className={`wtb-alert-item ${alert.type}`}
                                      >
                                        {alert.type === 'good' ? <Check size={14} className="alert-icon" /> : 
                                         alert.type === 'warning' ? <Info size={14} className="alert-icon" /> : 
                                         <AlertTriangle size={14} className="alert-icon" />}
                                        <span>{alert.text}</span>
                                      </motion.div>
                                    ))
                                  ) : (
                                    <motion.div
                                      initial={{ opacity: 0 }}
                                      animate={{ opacity: 1 }}
                                      transition={{ duration: 0.25 }}
                                      className="wtb-alert-item neutral"
                                    >
                                      <Info size={14} className="alert-icon" />
                                      <span>لا توجد ملاحظات إضافية على هذا المنتج.</span>
                                    </motion.div>
                                  )}
                                </div>

                                {/* Edit button — always at bottom */}
                                <button type="button" className="swc-edit-profile-btn" onClick={() => setIsModalOpen(true)}>
                                  ⚙️ تعديل التفضيلات
                                </button>
                              </motion.div>
                            );
                          })()}

                        </AnimatePresence>
                      </div>
                    )}

                  </div>

                  {/* ── النافذة المنبثقة مع التوسع الدائري للخيارات ── */}
                  <AnimatePresence>
                    {isModalOpen && (
                      <div className="wathiq-modal-overlay" onClick={() => { setIsModalOpen(false); setActiveSelectModal(null); }}>
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.92, y: 16 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: 8 }}
                          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                          className="wathiq-modal-card" 
                          onClick={(e) => e.stopPropagation()}
                        >
                          {/* الهيدر */}
                          <div className="wathiq-modal-header">
                            <div className="wmh-title">
                              <img src={wathiqLogo} alt="وثيق" className="wmh-logo" />
                              <span>تفضيلات الفحص</span>
                            </div>
                            <button type="button" className="wathiq-modal-close" onClick={() => { setIsModalOpen(false); setActiveSelectModal(null); }}>
                              ✕
                            </button>
                          </div>

                          {/* محتوى النماذج بنمط السطر السفلي */}
                          <div className="wathiq-modal-body">
                            
                            {/* نوع البشرة */}
                            {showSkinType && (
                              <div className="premium-field">
                                <label><UserCircle size={15}/> نوع بشرتك:</label>
                                <div className="custom-select-trigger-wrapper">
                                  <button 
                                    type="button" 
                                    className="custom-select-trigger"
                                    onClick={() => setActiveSelectModal('skinType')}
                                  >
                                    <span>{basicSkinTypes.find(st => st.id === skinType)?.label.ar || 'اختر نوع بشرتك'}</span>
                                    <ChevronDown className="select-icon" size={16}/>
                                  </button>
                                </div>
                              </div>
                            )}

                            {/* نوع الفروة */}
                            {showScalpType && !showSkinType && (
                              <div className="premium-field">
                                <label><UserCircle size={15}/> نوع فروة رأسك:</label>
                                <div className="custom-select-trigger-wrapper">
                                  <button 
                                    type="button" 
                                    className="custom-select-trigger"
                                    onClick={() => setActiveSelectModal('scalpType')}
                                  >
                                    <span>{basicScalpTypes.find(st => st.id === scalpType)?.label.ar || 'اختر نوع فروة رأسك'}</span>
                                    <ChevronDown className="select-icon" size={16}/>
                                  </button>
                                </div>
                              </div>
                            )}

                            {/* الحالات الصحية */}
                            <div className="premium-field">
                              <label><Activity size={15} style={{color:'#fcd34d'}}/> حالات صحية (اختياري):</label>
                              <div className="custom-select-trigger-wrapper">
                                <button 
                                  type="button" 
                                  className="custom-select-trigger"
                                  onClick={() => setActiveSelectModal('conditions')}
                                >
                                  <span style={{color: '#94a3b8'}}>-- اضغط لإضافة حالة صحية --</span>
                                  <ChevronDown className="select-icon" size={16}/>
                                </button>
                              </div>
                              <div className="selected-tags">
                                <AnimatePresence>
                                  {selectedConditions.map(id => (
                                    <motion.span 
                                      key={id} 
                                      initial={{ opacity: 0, y: -8, scale: 0.95 }}
                                      animate={{ opacity: 1, y: 0, scale: 1 }}
                                      exit={{ opacity: 0, y: -8, scale: 0.95 }}
                                      layout
                                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                      className="selected-tag warning" 
                                      onClick={() => toggleSelection(id, selectedConditions, setSelectedConditions)}
                                    >
                                      {commonConditions.find(c => c.id === id)?.name.ar} <XCircle size={14}/>
                                    </motion.span>
                                  ))}
                                </AnimatePresence>
                              </div>
                            </div>

                            {/* الحساسيات */}
                            <div className="premium-field">
                              <label><HeartPulse size={15} style={{color:'#fda4af'}}/> حساسيات (اختياري):</label>
                              <div className="custom-select-trigger-wrapper">
                                <button 
                                  type="button" 
                                  className="custom-select-trigger"
                                  onClick={() => setActiveSelectModal('allergies')}
                                >
                                  <span style={{color: '#94a3b8'}}>-- اضغط لإضافة حساسية --</span>
                                  <ChevronDown className="select-icon" size={16}/>
                                </button>
                              </div>
                              <div className="selected-tags">
                                <AnimatePresence>
                                  {selectedAllergies.map(id => (
                                    <motion.span 
                                      key={id} 
                                      initial={{ opacity: 0, y: -8, scale: 0.95 }}
                                      animate={{ opacity: 1, y: 0, scale: 1 }}
                                      exit={{ opacity: 0, y: -8, scale: 0.95 }}
                                      transition={{ duration: 0.2, ease: "easeOut" }}
                                      className="selected-tag danger" 
                                      onClick={() => toggleSelection(id, selectedAllergies, setSelectedAllergies)}
                                    >
                                      {commonAllergies.find(c => c.id === id)?.name.ar} <XCircle size={14}/>
                                    </motion.span>
                                  ))}
                                </AnimatePresence>
                              </div>
                            </div>

                          </div>

                          {/* 🔴 التوسع الدائري الحركي للخيارات (Circular Options Expansion) */}
                          <AnimatePresence>
                            {activeSelectModal && (
                              <motion.div
                                key="circular-overlay"
                                initial={{ clipPath: 'circle(0% at 50% 50%)', opacity: 0 }}
                                animate={{ clipPath: 'circle(150% at 50% 50%)', opacity: 1 }}
                                exit={{ clipPath: 'circle(0% at 50% 50%)', opacity: 0 }}
                                transition={{ duration: 0.32, ease: [0.4, 0, 0.2, 1] }}
                                className="custom-options-circular-overlay"
                              >
                                <div className="cso-header">
                                  <span>
                                    {activeSelectModal === 'skinType' && 'اختر نوع بشرتك'}
                                    {activeSelectModal === 'scalpType' && 'اختر نوع فروة رأسك'}
                                    {activeSelectModal === 'conditions' && 'اختر الحالات الصحية'}
                                    {activeSelectModal === 'allergies' && 'اختر الحساسيات الكيميائية'}
                                  </span>
                                  <button type="button" className="cso-close-btn" onClick={() => setActiveSelectModal(null)}>تم ✕</button>
                                </div>

                                <div className="cso-list">
                                  {activeSelectModal === 'skinType' && basicSkinTypes.map(st => (
                                    <button
                                      key={st.id}
                                      type="button"
                                      className={`cso-item ${skinType === st.id ? 'active' : ''}`}
                                      onClick={() => { setSkinType(st.id); setActiveSelectModal(null); }}
                                    >
                                      <span>{st.label.ar}</span>
                                      {skinType === st.id && <Check size={16} className="text-mint" />}
                                    </button>
                                  ))}

                                  {activeSelectModal === 'scalpType' && basicScalpTypes.map(st => (
                                    <button
                                      key={st.id}
                                      type="button"
                                      className={`cso-item ${scalpType === st.id ? 'active' : ''}`}
                                      onClick={() => { setScalpType(st.id); setActiveSelectModal(null); }}
                                    >
                                      <span>{st.label.ar}</span>
                                      {scalpType === st.id && <Check size={16} className="text-mint" />}
                                    </button>
                                  ))}

                                  {activeSelectModal === 'conditions' && commonConditions.map(c => {
                                    const isSelected = selectedConditions.includes(c.id);
                                    return (
                                      <button
                                        key={c.id}
                                        type="button"
                                        className={`cso-item ${isSelected ? 'active' : ''}`}
                                        onClick={() => {
                                          toggleSelection(c.id, selectedConditions, setSelectedConditions);
                                          setActiveSelectModal(null); // إغلاق القائمة فوراً بنقرة واحدة
                                        }}
                                      >
                                        <span>{c.name.ar}</span>
                                        {isSelected && <Check size={16} className="text-mint" />}
                                      </button>
                                    );
                                  })}

                                  {/* الحساسيات - اختيار وإغلاق بنقرة واحدة */}
                                  {activeSelectModal === 'allergies' && commonAllergies.map(a => {
                                    const isSelected = selectedAllergies.includes(a.id);
                                    return (
                                      <button
                                        key={a.id}
                                        type="button"
                                        className={`cso-item ${isSelected ? 'active' : ''}`}
                                        onClick={() => {
                                          toggleSelection(a.id, selectedAllergies, setSelectedAllergies);
                                          setActiveSelectModal(null); // إغلاق القائمة فوراً بنقرة واحدة
                                        }}
                                      >
                                        <span>{a.name.ar}</span>
                                        {isSelected && <Check size={16} className="text-mint" />}
                                      </button>
                                    );
                                  })}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>

                          {/* الفوتر الثابت */}
                          <div className="wathiq-modal-sticky-footer">
                            <button 
                              type="button" 
                              className="wathiq-modal-scan-now-btn"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setIsModalOpen(false);
                                setActiveSelectModal(null);
                                runDemoAnalysis();
                              }}
                            >
                              <Zap size={18} /> بدء الفحص الدقيق
                            </button>
                          </div>
                        </motion.div>
                      </div>
                    )}
                  </AnimatePresence>

                  <button className="store-add-to-cart">
                    إضافة إلى السلة
                  </button>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ── Two Modes Proposition ── */}
        <section className="container section-padding">
          <div className="section-header-center">
            <h2 className="section-title">صُمم ليتوافق مع <span className="text-mint">نموذج عملك</span></h2>
            <p className="section-subtitle">نعلم أن أهداف البراندات الخاصة تختلف عن أهداف المتاجر الشاملة، لذا يوفر محركنا وضعين للعمل.</p>
          </div>
          
          <div className="api-modes-grid" style={{marginTop: '3rem'}}>
            
            <div className="bento-card mode-card brand-mode">
              <div className="mode-badge">للبراندات الخاصة (DTC Brands)</div>
              <h3>المُوفِّق الذكي (The Matchmaker)</h3>
              <p className="bento-desc">نحن لا نُخيف عملاءك أبداً. يتم إيقاف تحذيرات الخطورة الصارمة، ويركز المحرك فقط على <strong>"تأكيد الاختيار" (Validation)</strong>. يخبر العميل بأن هذا المنتج هو ما تبحث عنه بشرته بالضبط، مما يزيل التردد تماماً ويزيد نسبة التحويل للمنتجات المناسبة.</p>
              <ul className="mode-features">
                <li><CheckCircle2 size={16} className="text-mint"/> إخفاء التحذيرات السلبية.</li>
                <li><CheckCircle2 size={16} className="text-mint"/> إبراز المكونات المفيدة وتأثيرها.</li>
              </ul>
            </div>

            <div className="bento-card mode-card retail-mode">
              <div className="mode-badge retailer">للمتاجر والصيدليات (Retailers)</div>
              <h3>المستشار الموثوق (Trusted Advisor)</h3>
              <p className="bento-desc">لأنك تبيع ماركات متعددة، يهمك حماية المشتري وتقليل المرتجعات. يدمج وثيق بين الملاءمة و<strong>تحذيرات الأمان الكيميائي</strong>. إذا اختار العميل منتجاً يضره، ينبهه المحرك ويقترح عليه فوراً منتجاً بديلاً من مخزونك.</p>
              <ul className="mode-features">
                <li><CheckCircle2 size={16} className="text-mint"/> تفعيل تحذيرات الأمان وحساسية المكونات.</li>
                <li><CheckCircle2 size={16} className="text-mint"/> اقتراح بدائل آمنة من نفس المتجر (Upselling).</li>
              </ul>
            </div>

          </div>
        </section>

        {/* ── Integration Docs Section ── */}
        <section id="docs" className="container section-padding">
          <div className="section-header-center" style={{marginBottom: '3rem'}}>
            <h2 className="section-title">ابدأ الربط في <span className="text-mint">دقائق</span></h2>
            <p className="section-subtitle" style={{color: '#A3B1AC'}}>
              اختر المنصة التي يعمل عليها متجرك. كل الكود جاهز للنسخ واللصق مباشرةً.
            </p>
          </div>

          <div className="docs-tab-bar">
            {[
              { id: 'vanilla', label: 'Vanilla JS / HTML', icon: <Globe size={16} /> },
              { id: 'react',   label: 'React',             icon: <Code2 size={16} /> },
              { id: 'shopify', label: 'Shopify',           icon: <ShoppingCart size={16} /> },
            ].map(tab => (
              <button
                key={tab.id}
                className={`docs-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="docs-panel"
            >
              {/* ── Vanilla JS ── */}
              {activeTab === 'vanilla' && (
                <div className="docs-steps">
                  <div className="docs-step">
                    <div className="docs-step-num">1</div>
                    <div className="docs-step-body">
                      <div className="docs-step-title">أضف السكريبت لصفحة المنتج</div>
                      <div className="docs-step-sub">ملف واحد، لا توجد تبعيات، يعمل على أي موقع HTML.</div>
                      <div className="docs-code-block" dir="ltr">
                        <pre><code>{`<script src="wathiq-widget.js"></script>`}</code></pre>
                      </div>
                    </div>
                  </div>
                  <div className="docs-step">
                    <div className="docs-step-num">2</div>
                    <div className="docs-step-body">
                      <div className="docs-step-title">أضف حاوية الويدجت وشغّله</div>
                      <div className="docs-code-block" dir="ltr">
                        <pre><code>{`<div id="wathiq-widget"></div>

<script>
  WathiqWidget.init({
    target:      '#wathiq-widget',
    apiUrl:      'https://oilguard-backend.vercel.app/api/evaluate.js',
    productType: 'skin_serum',
    ingredients: ['Aqua', 'Niacinamide', 'Glycerin'],
    userProfile: {
      skinType:   'oily',
      scalpType:  'normal',
      allergies:  [],
      conditions: [],
    },
    autoRun: true,
  });
</script>`}</code></pre>
                      </div>
                    </div>
                  </div>
                  <div className="docs-step">
                    <div className="docs-step-num">3</div>
                    <div className="docs-step-body">
                      <div className="docs-step-title">يتولى الويدجت الباقي</div>
                      <div className="docs-step-sub">
                        يعرض تلقائياً حالات التحميل، الخطأ مع زر "حاول مرة أخرى"، والنتيجة بثيم الأمان المناسب.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ── React ── */}
              {activeTab === 'react' && (
                <div className="docs-steps">
                  <div className="docs-step">
                    <div className="docs-step-num">1</div>
                    <div className="docs-step-body">
                      <div className="docs-step-title">انسخ ملفين فقط لمشروعك</div>
                      <div className="docs-step-sub">بدون npm install. ضع الملفين في أي مجلد داخل مشروعك.</div>
                      <div className="docs-code-block" dir="ltr">
                        <pre><code>{`useWathiqAnalysis.js      ← the fetch hook
WathiqTrustWidget.jsx     ← the ready-made component`}</code></pre>
                      </div>
                    </div>
                  </div>
                  <div className="docs-step">
                    <div className="docs-step-num">2</div>
                    <div className="docs-step-body">
                      <div className="docs-step-title">ضع الكومبوننت في صفحة المنتج</div>
                      <div className="docs-code-block" dir="ltr">
                        <pre><code>{`import WathiqTrustWidget from './WathiqTrustWidget';

<WathiqTrustWidget
  apiUrl="https://oilguard-backend.vercel.app/api/evaluate.js"
  productType="skin_serum"
  ingredients={['Aqua', 'Niacinamide', 'Glycerin']}
  userProfile={{
    skinType:   'oily',
    scalpType:  'normal',
    allergies:  [],
    conditions: [],
  }}
  autoRun
/>`}</code></pre>
                      </div>
                    </div>
                  </div>
                  <div className="docs-step">
                    <div className="docs-step-num">3</div>
                    <div className="docs-step-body">
                      <div className="docs-step-title">أو استخدم الـ Hook مباشرةً للتحكم الكامل</div>
                      <div className="docs-step-sub">مناسب إن أردت بناء واجهتك الخاصة بالكامل.</div>
                      <div className="docs-code-block" dir="ltr">
                        <pre><code>{`import { useWathiqAnalysis } from './useWathiqAnalysis';

const { run, retry, cancel, isLoading, result, error } =
  useWathiqAnalysis({
    apiUrl: 'https://oilguard-backend.vercel.app/api/evaluate.js',
  });

// شغّل التحليل عند اختيار المنتج:
useEffect(() => {
  run({ ingredients, productType, userProfile });
}, [productType]);`}</code></pre>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ── Shopify ── */}
              {activeTab === 'shopify' && (
                <div className="docs-steps">
                  <div className="docs-step">
                    <div className="docs-step-num">1</div>
                    <div className="docs-step-body">
                      <div className="docs-step-title">ارفع السكريبت كـ Theme Asset</div>
                      <div className="docs-step-sub">
                        Shopify Admin → Online Store → Themes → Edit code → Assets → Add new asset → ارفع <code>wathiq-widget.js</code>
                      </div>
                      <div className="docs-code-block" dir="ltr">
                        <pre><code>{`<!-- في layout/theme.liquid قبل </body> -->
<script src="{{ 'wathiq-widget.js' | asset_url }}" defer></script>`}</code></pre>
                      </div>
                    </div>
                  </div>
                  <div className="docs-step">
                    <div className="docs-step-num">2</div>
                    <div className="docs-step-body">
                      <div className="docs-step-title">أضف Metafields لكل منتج</div>
                      <div className="docs-step-sub">Settings → Custom data → Products → Add definition (أضف الاثنين):</div>
                      <div className="docs-table-wrapper">
                        <table className="docs-table">
                          <thead>
                            <tr><th>Namespace.key</th><th>Type</th><th>مثال</th></tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td><code>custom.wathiq_ingredients</code></td>
                              <td>Single line text</td>
                              <td><code>Aqua, Niacinamide, Glycerin</code></td>
                            </tr>
                            <tr>
                              <td><code>custom.wathiq_product_type</code></td>
                              <td>Single line text</td>
                              <td><code>skin_serum</code></td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                  <div className="docs-step">
                    <div className="docs-step-num">3</div>
                    <div className="docs-step-body">
                      <div className="docs-step-title">أضف الـ Snippet في قالب المنتج</div>
                      <div className="docs-step-sub">
                        ارفع <code>wathiq-widget.liquid</code> إلى مجلد Snippets، ثم أضف سطراً واحداً في <code>sections/main-product.liquid</code> قرب زر الإضافة للسلة:
                      </div>
                      <div className="docs-code-block" dir="ltr">
                        <pre><code>{`{% render 'wathiq-widget', product: product %}`}</code></pre>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="docs-payload-ref">
                <div className="docs-payload-title">
                  <Terminal size={15} />
                  مرجع الـ API — جميع الخيارات المتاحة
                </div>
                <div className="docs-payload-grid">
                  <div className="docs-ref-col">
                    <div className="docs-ref-label">نوع البشرة <code>skinType</code></div>
                    <div className="docs-ref-tags">
                      {['normal','oily','dry','combo'].map(v => <span key={v} className="docs-ref-tag">{v}</span>)}
                    </div>
                    <div className="docs-ref-label" style={{marginTop:'0.75rem'}}>نوع الفروة <code>scalpType</code></div>
                    <div className="docs-ref-tags">
                      {['normal','oily','dry'].map(v => <span key={v} className="docs-ref-tag">{v}</span>)}
                    </div>
                  </div>
                  <div className="docs-ref-col">
                    <div className="docs-ref-label">الحساسيات <code>allergies[]</code></div>
                    <div className="docs-ref-tags">
                      {['nuts','soy','fragrance','salicylates','gluten','bees'].map(v => <span key={v} className="docs-ref-tag danger">{v}</span>)}
                    </div>
                    <div className="docs-ref-label" style={{marginTop:'0.75rem'}}>الحالات الصحية <code>conditions[]</code></div>
                    <div className="docs-ref-tags">
                      {['acne_prone','sensitive_skin','rosacea_prone','eczema','sensitive_scalp','dandruff','pregnancy_nursing','high_blood_pressure'].map(v => <span key={v} className="docs-ref-tag warning">{v}</span>)}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </section>

      </main>

      {/* ── CTA ── */}
      <section className="footer-cta">
        <div className="top-fade" />
        <h2 className="cta-headline">مستعد لدمج ذكاء وثيق؟</h2>
        <p className="cta-sub">نحن في مرحلة الإطلاق التجريبي الخاص (Closed Beta) للمتاجر والماركات المختارة.</p>
        <div className="cta-group-modern" style={{ justifyContent: 'center' }}>
          <button className="btn-primary large cta-btn-glow" onClick={() => alert('تواصل معنا عبر الإيميل لطلب مفتاح الـ API الخاص بك.')}>
            <span className="shine-effect" />
            احجز مقعدك في المرحلة التجريبية
            <ArrowLeft size={18} style={{marginRight: '8px'}} />
          </button>
        </div>
        <WathiqFooter />
      </section>
    </div>
  );
};

export default ApiLandingPage;