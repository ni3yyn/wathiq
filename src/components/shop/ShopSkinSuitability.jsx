import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, Check, LoaderCircle, ShieldCheck, Sparkles } from 'lucide-react';
import ShopDrawer from './components/ShopDrawer';
import ShopPrimaryButton from './components/ShopPrimaryButton';
import './ShopSkinSuitability.css';

const STORAGE_KEY = 'wathiq-shop-skin-preferences:v1';
const API_BASE = String(import.meta.env.VITE_ANALYZE_API_URL || 'https://oilguard-backend.vercel.app').replace(/\/+$/, '');

const EMPTY_PROFILE = {
  skinType: '',
  scalpType: null,
  conditions: [],
  allergies: [],
};

const SKIN_TYPES = [
  { id: 'oily', ar: 'دهنية', en: 'Oily', fr: 'Grasse' },
  { id: 'dry', ar: 'جافة', en: 'Dry', fr: 'Sèche' },
  { id: 'combo', ar: 'مختلطة', en: 'Combination', fr: 'Mixte' },
  { id: 'normal', ar: 'عادية', en: 'Normal', fr: 'Normale' },
];

const SCALP_TYPES = [
  { id: 'oily', ar: 'دهنية', en: 'Oily', fr: 'Grasse' },
  { id: 'dry', ar: 'جافة', en: 'Dry', fr: 'Sèche' },
  { id: 'normal', ar: 'عادية', en: 'Normal', fr: 'Normale' },
];

const CONDITIONS = [
  { id: 'acne_prone', ar: 'حب الشباب', en: 'Acne-prone skin', fr: 'Peau à tendance acnéique', group: 'skin' },
  { id: 'fungal_acne', ar: 'حب الشباب الفطري', en: 'Fungal acne', fr: 'Acné fongique', group: 'skin' },
  { id: 'sensitive_skin', ar: 'بشرة حساسة', en: 'Sensitive skin', fr: 'Peau sensible', group: 'skin' },
  { id: 'rosacea_prone', ar: 'الوردية', en: 'Rosacea-prone', fr: 'Peau sujette à la rosacée', group: 'skin' },
  { id: 'eczema_prone', ar: 'الأكزيما', en: 'Eczema-prone', fr: 'Peau sujette à l’eczéma', group: 'skin' },
  { id: 'sensitive_scalp', ar: 'فروة رأس حساسة', en: 'Sensitive scalp', fr: 'Cuir chevelu sensible', group: 'scalp' },
  { id: 'dandruff', ar: 'قشرة الرأس', en: 'Dandruff', fr: 'Pellicules', group: 'scalp' },
  { id: 'pregnancy_nursing', ar: 'الحمل أو الرضاعة', en: 'Pregnancy or nursing', fr: 'Grossesse ou allaitement', group: 'other' },
  { id: 'high_blood_pressure', ar: 'ضغط دم مرتفع', en: 'High blood pressure', fr: 'Hypertension', group: 'other' },
];

const ALLERGIES = [
  { id: 'nuts', ar: 'المكسرات', en: 'Nuts', fr: 'Fruits à coque' },
  { id: 'soy', ar: 'الصويا', en: 'Soy', fr: 'Soja' },
  { id: 'fragrance', ar: 'العطور', en: 'Fragrance', fr: 'Parfum' },
  { id: 'salicylates', ar: 'الساليسيلات', en: 'Salicylates', fr: 'Salicylates' },
  { id: 'gluten', ar: 'الغلوتين', en: 'Gluten', fr: 'Gluten' },
  { id: 'bees', ar: 'منتجات النحل', en: 'Bee products', fr: 'Produits de la ruche' },
];

const COPY = {
  ar: {
    titleBulk: 'اختيارات تناسب بشرتك',
    titleSingle: 'هل يناسبك هذا المنتج؟',
    intro: 'أجيبي عن أسئلة بسيطة لنقيّم المنتجات وفق احتياجاتك.',
    stepSkin: 'كيف تصفين بشرتك؟',
    stepNeeds: 'ما أكثر ما تريدين أن نهتم به؟',
    stepAllergies: 'هل توجد مكوّنات تفضّلين تجنّبها؟',
    skinHelp: 'اختاري الأقرب لطبيعة بشرتك.',
    scalpLabel: 'وماذا عن فروة رأسك؟ (اختياري)',
    scalpHelp: 'يفيد عند تقييم منتجات الشعر.',
    noSelection: 'لا ينطبق / لا أعرف',
    concernsSkin: 'اهتمامات البشرة',
    concernsScalp: 'اهتمامات فروة الرأس',
    concernsOther: 'اعتبارات إضافية',
    optional: 'اختياري',
    allergyHelp: 'اختاري ما يجب أن ننتبه إليه في المكونات.',
    privacy: 'نحفظ اختياراتك في هذا المتصفح، ونرسلها للتحليل عند طلب التقييم فقط. لا ننشئ حساباً أو ملفاً شخصياً.',
    back: 'رجوع',
    next: 'متابعة',
    evaluate: 'اعرضي النتيجة',
    loading: 'نراجع تركيبة المنتج ونقارنها باختياراتك…',
    loadingBulk: 'نراجع المنتجات ونرتب الأنسب لك…',
    resultBulk: 'المنتجات الأقرب لاحتياجاتك',
    resultSingle: 'نتيجة ملاءمة المنتج',
    score: 'درجة الملاءمة',
    why: 'لماذا؟',
    edit: 'تعديل اختياراتي',
    close: 'إغلاق',
    openProduct: 'عرض المنتج',
    noResults: 'لم نجد منتجاً متاحاً يمكن ترشيحه حالياً.',
    noSafeMatches: 'لم يجتز أي منتج فحوصات الملاءمة والتنبيهات التي اخترتِها.',
    noCatalog: 'قائمة المنتجات قيد التجهيز. عودي لاحقاً.',
    catalogNeedsInci: 'تحتاج بعض المنتجات إلى قائمة مكونات كاملة ونوع منتج صحيح قبل تقييمها.',
    noInci: 'لا تتوفر لدينا قائمة مكونات مكتملة لهذا المنتج حتى نقيّمه بثقة.',
    invalidType: 'نوع هذا المنتج غير مضبوط في قائمة التحليل بعد.',
    insufficient: 'المعلومات المتاحة عن المكونات غير كافية لإعطاء تقييم موثوق.',
    partial: 'بعض المكونات غير معروفة في قاعدة التحليل، لذلك اعتبري النتيجة تقديرية.',
    good: 'يبدو مناسباً لاحتياجاتك',
    warning: 'قد يناسبك مع بعض التحفظات',
    danger: 'هناك مكونات تستحق الانتباه',
    unknown: 'لا يمكن تحديد الملاءمة بعد',
    genericGood: 'توجد مكونات تدعم بعض احتياجاتك المحددة.',
    genericWarning: 'توجد نقاط تستحق المراجعة قبل الاختيار.',
    genericDanger: 'وجد التحليل مكوناً أو تعارضاً مرتبطاً باختياراتك.',
    retry: 'إعادة المحاولة',
    networkError: 'تعذر الوصول إلى خدمة التقييم. تحققي من اتصالك ثم حاولي مجدداً.',
    productMissing: 'لم نجد هذا المنتج في قائمة التحليل بعد.',
    count: 'منتج',
    recommendationNote: 'هذه مقارنة أولية لقائمة المكونات وليست تشخيصاً طبياً.',
    scoreNotAvailable: 'غير متاح',
    skinRequired: 'اختاري نوع بشرتك للمتابعة.',
    progress: 'الخطوة',
  },
  en: {
    titleBulk: 'Find what suits your skin',
    titleSingle: 'Is this product suitable for you?',
    intro: 'Answer a few quick questions so we can compare formulas with your needs.',
    stepSkin: 'How would you describe your skin?',
    stepNeeds: 'What would you like us to focus on?',
    stepAllergies: 'Are there ingredients you avoid?',
    skinHelp: 'Choose the description closest to your skin.',
    scalpLabel: 'And what about your scalp? (optional)',
    scalpHelp: 'Useful when checking hair products.',
    noSelection: 'Not sure / Not applicable',
    concernsSkin: 'Skin concerns',
    concernsScalp: 'Scalp concerns',
    concernsOther: 'Other considerations',
    optional: 'Optional',
    allergyHelp: 'Select anything we should watch for in the ingredient list.',
    privacy: 'Your choices are saved in this browser and sent for analysis only when you request a check. No account or customer profile is created.',
    back: 'Back',
    next: 'Continue',
    evaluate: 'Show my result',
    loading: 'Checking the formula against your selections…',
    loadingBulk: 'Reviewing products and ranking the closest matches…',
    resultBulk: 'Closest matches for your needs',
    resultSingle: 'Product suitability result',
    score: 'Suitability score',
    why: 'Why it matches',
    edit: 'Edit my answers',
    close: 'Close',
    openProduct: 'View product',
    noResults: 'No available products could be recommended right now.',
    noSafeMatches: 'No product passed the safety checks for the preferences you selected.',
    noCatalog: 'The product list is still being prepared. Please check again soon.',
    catalogNeedsInci: 'Some products need a complete INCI list and a supported product type before they can be evaluated.',
    noInci: 'We do not yet have a complete ingredient list for this product, so we cannot assess it reliably.',
    invalidType: 'This product has an unsupported type in the analysis catalogue.',
    insufficient: 'There is not enough ingredient information to provide a reliable score.',
    partial: 'Some ingredients are not recognised by the analysis database, so treat this result as an estimate.',
    good: 'Looks like a good match',
    warning: 'May suit you, with a few cautions',
    danger: 'Some ingredients need your attention',
    unknown: 'Suitability is not clear yet',
    genericGood: 'Some ingredients support the needs you selected.',
    genericWarning: 'A few points are worth checking before choosing.',
    genericDanger: 'The analysis found an ingredient or interaction linked to your selections.',
    retry: 'Try again',
    networkError: 'We could not reach the suitability service. Check your connection and try again.',
    productMissing: 'This product has not been added to the analysis catalogue yet.',
    count: 'products',
    recommendationNote: 'This is an initial ingredient-list comparison, not a medical diagnosis.',
    scoreNotAvailable: 'Not available',
    skinRequired: 'Choose your skin type to continue.',
    progress: 'Step',
  },
  fr: {
    titleBulk: 'Des soins adaptés à votre peau',
    titleSingle: 'Ce produit vous convient-il ?',
    intro: 'Répondez à quelques questions pour comparer les formules à vos besoins.',
    stepSkin: 'Comment décririez-vous votre peau ?',
    stepNeeds: 'Sur quoi souhaitez-vous que nous nous concentrions ?',
    stepAllergies: 'Y a-t-il des ingrédients à éviter ?',
    skinHelp: 'Choisissez la description qui correspond le mieux à votre peau.',
    scalpLabel: 'Et votre cuir chevelu ? (facultatif)',
    scalpHelp: 'Utile pour évaluer les produits capillaires.',
    noSelection: 'Je ne sais pas / Non applicable',
    concernsSkin: 'Préoccupations de la peau',
    concernsScalp: 'Préoccupations du cuir chevelu',
    concernsOther: 'Autres considérations',
    optional: 'Facultatif',
    allergyHelp: 'Indiquez les éléments à surveiller dans la liste des ingrédients.',
    privacy: 'Vos choix sont enregistrés dans ce navigateur et envoyés pour analyse uniquement lorsque vous demandez une évaluation. Aucun compte ni profil client n’est créé.',
    back: 'Retour',
    next: 'Continuer',
    evaluate: 'Voir mon résultat',
    loading: 'Nous comparons la formule à vos réponses…',
    loadingBulk: 'Nous évaluons les produits et classons les meilleurs résultats…',
    resultBulk: 'Les produits les plus adaptés',
    resultSingle: 'Résultat de compatibilité',
    score: 'Score de compatibilité',
    why: 'Pourquoi ce résultat ?',
    edit: 'Modifier mes réponses',
    close: 'Fermer',
    openProduct: 'Voir le produit',
    noResults: 'Aucun produit disponible ne peut être recommandé pour le moment.',
    noSafeMatches: 'Aucun produit ne passe les contrôles de sécurité liés à vos choix.',
    noCatalog: 'La liste des produits est en cours de préparation. Revenez bientôt.',
    catalogNeedsInci: 'Certains produits nécessitent une liste INCI complète et un type de produit pris en charge avant leur évaluation.',
    noInci: 'Nous ne disposons pas encore d’une liste INCI complète pour évaluer ce produit de manière fiable.',
    invalidType: 'Le type de ce produit n’est pas reconnu dans le catalogue d’analyse.',
    insufficient: 'Les informations sur les ingrédients sont insuffisantes pour fournir un score fiable.',
    partial: 'Certains ingrédients ne sont pas reconnus par la base d’analyse ; ce résultat reste donc indicatif.',
    good: 'Semble bien vous convenir',
    warning: 'Peut vous convenir, avec quelques réserves',
    danger: 'Certains ingrédients demandent votre attention',
    unknown: 'Compatibilité encore indéterminée',
    genericGood: 'Certains ingrédients répondent à vos besoins sélectionnés.',
    genericWarning: 'Quelques points méritent votre attention avant de choisir.',
    genericDanger: 'L’analyse a relevé un ingrédient ou une interaction lié à vos réponses.',
    retry: 'Réessayer',
    networkError: 'Impossible de joindre le service d’évaluation. Vérifiez votre connexion puis réessayez.',
    productMissing: 'Ce produit ne figure pas encore dans le catalogue d’analyse.',
    count: 'produits',
    recommendationNote: 'Il s’agit d’une comparaison initiale de la liste INCI, pas d’un diagnostic médical.',
    scoreNotAvailable: 'Indisponible',
    skinRequired: 'Choisissez votre type de peau pour continuer.',
    progress: 'Étape',
  },
};

const localLabel = (entry, lang) => entry[lang] || entry.en;

const readSavedProfile = () => {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    const value = JSON.parse(stored);
    if (!value || !['oily', 'dry', 'combo', 'normal'].includes(value.skinType)) return null;

    const validAllergies = new Set(ALLERGIES.map((item) => item.id));
    const validConditions = new Set(CONDITIONS.map((item) => item.id));
    return {
      skinType: value.skinType,
      scalpType: ['oily', 'dry', 'normal'].includes(value.scalpType) ? value.scalpType : null,
      allergies: Array.isArray(value.allergies) ? [...new Set(value.allergies.filter((id) => validAllergies.has(id)))] : [],
      conditions: Array.isArray(value.conditions) ? [...new Set(value.conditions.filter((id) => validConditions.has(id)))] : [],
    };
  } catch {
    return null;
  }
};

const writeSavedProfile = (profile) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
      version: 1,
      skinType: profile.skinType,
      scalpType: profile.scalpType || null,
      allergies: profile.allergies || [],
      conditions: profile.conditions || [],
    }));
  } catch (error) {
    console.warn('[Wathiq Shop] Suitability preferences could not be saved:', error);
  }
};

const getReasonText = (reason, lang, copy) => {
  const code = String(reason?.code || '');
  const localizedReasons = {
    allergy_match: {
      ar: 'يحتوي على مكوّن مرتبط بحساسية اخترتِها.',
      en: 'Contains an ingredient linked to an allergy you selected.',
      fr: 'Contient un ingrédient lié à une allergie que vous avez indiquée.',
    },
    allergy_ambiguous_source: {
      ar: 'يوجد مكوّن قد يرتبط بحساسيتك، لكن مصدره غير محدد.',
      en: 'An ingredient may be related to your allergy, but its source is unclear.',
      fr: 'Un ingrédient peut être lié à votre allergie, mais sa provenance est incertaine.',
    },
    comedogenic_severe: {
      ar: 'يحتوي على مكوّن قد يزيد احتمال انسداد المسام.',
      en: 'Contains an ingredient that may increase the chance of clogged pores.',
      fr: 'Contient un ingrédient susceptible de favoriser l’obstruction des pores.',
    },
    comedogenic_moderate: {
      ar: 'قد لا يناسب البشرة المعرّضة لانسداد المسام.',
      en: 'May be less suitable for skin prone to clogged pores.',
      fr: 'Peut être moins adapté aux peaux sujettes aux pores obstrués.',
    },
  };

  if (localizedReasons[code]?.[lang]) return localizedReasons[code][lang];
  if (code.startsWith('negative_synergy_')) {
    return lang === 'ar'
      ? 'بعض المكوّنات قد لا تتوافق جيداً معاً.'
      : lang === 'fr'
        ? 'Certains ingrédients peuvent être moins compatibles entre eux.'
        : 'Some ingredients may not work well together.';
  }
  if (code.startsWith('beneficial_')) {
    return lang === 'ar'
      ? 'توجد مكوّنات تدعم بعض احتياجاتك.'
      : lang === 'fr'
        ? 'Certains ingrédients répondent à vos besoins.'
        : copy.genericGood;
  }
  if (reason?.type === 'danger') return copy.genericDanger;
  if (reason?.type === 'warning') return copy.genericWarning;
  if (reason?.type === 'good' || reason?.type === 'info') return copy.genericGood;
  return copy.genericWarning;
};

const getStatusText = (status, copy) => {
  if (status === 'good') return copy.good;
  if (status === 'warning') return copy.warning;
  if (status === 'danger') return copy.danger;
  return copy.unknown;
};

function RevealText({ text }) {
  const words = String(text || '').split(/(\\s+)/);
  return <span className="shop-suitability-reveal" aria-label={String(text || '')}>
    {words.map((word,index) => /\\s+/.test(word) ? word :
      <span className="shop-suitability-reveal-word" style={{'--reveal-index':index}} key={index} aria-hidden="true">{word}</span>)}
  </span>;
}

function ChoiceButton({ active, children, onClick, dir, className = '' }) {
  return (
    <button
      type="button"
      className={'shop-suitability-choice' + (active ? ' is-selected' : '') + (className ? ' ' + className : '')}
      aria-pressed={active}
      onClick={onClick}
      dir={dir}
    >
      <span className="shop-suitability-choice-mark" aria-hidden="true">
        {active ? <Check size={15} strokeWidth={2.6} /> : null}
      </span>
      <span className="shop-suitability-choice-label">{children}</span>
    </button>
  );
}

export default function ShopSkinSuitability({
  open,
  onClose,
  mode = 'bulk',
  productId = '',
  productName = '',
  products = [],
  lang = 'ar',
  dir = 'rtl',
  onOpenProduct,
}) {
  const copy = COPY[lang] || COPY.ar;
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState('quiz');
  const [result, setResult] = useState(null);
  const [errorCode, setErrorCode] = useState('');
  const requestSequence = useRef(0);

  const conditionGroups = useMemo(() => ({
    skin: CONDITIONS.filter((item) => item.group === 'skin'),
    scalp: CONDITIONS.filter((item) => item.group === 'scalp'),
    other: CONDITIONS.filter((item) => item.group === 'other'),
  }), []);

  const liveProductById = useMemo(() => new Map(products.map((product) => [String(product.id), product])), [products]);

  const runEvaluation = useCallback(async (selectedProfile) => {
    const sequence = ++requestSequence.current;
    setPhase('loading');
    setErrorCode('');
    setResult(null);

    const endpoint = mode === 'single'
      ? API_BASE + '/api/evaluate'
      : API_BASE + '/api/skin-suitability';
    const payload = mode === 'single'
      ? { product_id: productId, user_profile: selectedProfile, selected_claims: [] }
      : { user_profile: selectedProfile, selected_claims: [] };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      let data = {};
      try { data = await response.json(); } catch { data = {}; }

      if (sequence !== requestSequence.current) return;
      if (!response.ok) {
        const code = data.code || data.error || 'EVALUATION_FAILED';
        setErrorCode(code);
        setPhase('error');
        return;
      }

      setResult(data);
      setPhase('results');
    } catch (error) {
      if (sequence !== requestSequence.current) return;
      console.warn('[Wathiq Shop] Suitability evaluation failed:', error);
      setErrorCode('NETWORK_ERROR');
      setPhase('error');
    }
  }, [mode, productId]);

  useLayoutEffect(() => {
    if (!open) {
      requestSequence.current += 1;
      return undefined;
    }

    const savedProfile = readSavedProfile();
    if (savedProfile) {
      setProfile(savedProfile);
      setStep(0);
      void runEvaluation(savedProfile);
    } else {
      setProfile(EMPTY_PROFILE);
      setStep(0);
      setResult(null);
      setErrorCode('');
      setPhase('quiz');
    }

    return () => {
      requestSequence.current += 1;
    };
  }, [open, mode, productId, runEvaluation]);

  const updateProfile = (field, value) => {
    setProfile((current) => ({ ...current, [field]: value }));
  };

  const toggleArrayValue = (field, value) => {
    setProfile((current) => {
      const currentValues = Array.isArray(current[field]) ? current[field] : [];
      return {
        ...current,
        [field]: currentValues.includes(value)
          ? currentValues.filter((item) => item !== value)
          : [...currentValues, value],
      };
    });
  };

  const submitQuiz = () => {
    if (!profile.skinType) {
      setErrorCode('SKIN_TYPE_REQUIRED');
      return;
    }
    const safeProfile = {
      skinType: profile.skinType,
      scalpType: profile.scalpType || null,
      allergies: [...new Set(profile.allergies || [])],
      conditions: [...new Set(profile.conditions || [])],
    };
    writeSavedProfile(safeProfile);
    setProfile(safeProfile);
    void runEvaluation(safeProfile);
  };

  const editAnswers = () => {
    setStep(0);
    setErrorCode('');
    setPhase('quiz');
    requestSequence.current += 1;
  };

  const resultRecommendations = useMemo(() => {
    const entries = Array.isArray(result?.recommendations) ? result.recommendations : [];
    return entries
      .map((entry) => ({ ...entry, shopProduct: liveProductById.get(String(entry.id)) || null }))
      .filter((entry) => entry.shopProduct && entry.shopProduct.inStock && entry.score !== null);
  }, [result, liveProductById]);

  const getErrorMessage = () => {
    if (errorCode === 'SHOP_PRODUCT_NOT_FOUND') return copy.productMissing;
    if (errorCode === 'SHOP_PRODUCT_INCI_MISSING_OR_INCOMPLETE') return copy.noInci;
    if (errorCode === 'SHOP_PRODUCT_TYPE_MISSING') return copy.invalidType;
    if (errorCode === 'SHOP_PRODUCT_TYPE_UNSUPPORTED') return copy.invalidType;
    if (errorCode === 'SKIN_TYPE_REQUIRED') return copy.skinRequired;
    return copy.networkError;
  };

  const renderConditionGroup = (items, title) => (
    <section className="shop-suitability-group">
      <h3>{title}</h3>
      <div className="shop-suitability-options">
        {items.map((item) => (
          <ChoiceButton
            key={item.id}
            active={profile.conditions.includes(item.id)}
            onClick={() => toggleArrayValue('conditions', item.id)}
            dir={dir}
          >
            {localLabel(item, lang)}
          </ChoiceButton>
        ))}
      </div>
    </section>
  );

  const renderQuiz = () => (
    <div className="shop-suitability-quiz" dir={dir}>
      <div className="shop-suitability-progress" aria-label={copy.progress + ' ' + (step + 1) + ' / 3'}>
        {[0, 1, 2].map((index) => (
          <span key={index} className={index <= step ? 'is-active' : ''} />
        ))}
      </div>

      {step === 0 ? (
        <div className="shop-suitability-step">
          <div className="shop-suitability-question">
            <h3><RevealText text={copy.stepSkin} /></h3>
            <p>{copy.skinHelp}</p>
          </div>
          <div className="shop-suitability-options shop-suitability-options--skin">
            {SKIN_TYPES.map((item) => (
              <ChoiceButton
                key={item.id}
                active={profile.skinType === item.id}
                onClick={() => {
                  updateProfile('skinType', item.id);
                  setErrorCode('');
                }}
                dir={dir}
              >
                {localLabel(item, lang)}
              </ChoiceButton>
            ))}
          </div>

          <div className="shop-suitability-question shop-suitability-question--sub">
            <h3>{copy.scalpLabel}</h3>
            <p>{copy.scalpHelp}</p>
          </div>
          <div className="shop-suitability-options">
            {SCALP_TYPES.map((item) => (
              <ChoiceButton
                key={item.id}
                active={profile.scalpType === item.id}
                onClick={() => updateProfile('scalpType', profile.scalpType === item.id ? null : item.id)}
                dir={dir}
              >
                {localLabel(item, lang)}
              </ChoiceButton>
            ))}
            <ChoiceButton active={!profile.scalpType} onClick={() => updateProfile('scalpType', null)} dir={dir}>
              {copy.noSelection}
            </ChoiceButton>
          </div>
          {!profile.skinType && errorCode === 'SKIN_TYPE_REQUIRED' ? (
            <p className="shop-suitability-inline-error">{copy.skinRequired}</p>
          ) : null}
        </div>
      ) : null}

      {step === 1 ? (
        <div className="shop-suitability-step">
          <div className="shop-suitability-question">
            <h3><RevealText text={copy.stepNeeds} /></h3>
            <p>{copy.optional}</p>
          </div>
          {renderConditionGroup(conditionGroups.skin, copy.concernsSkin)}
          {renderConditionGroup(conditionGroups.scalp, copy.concernsScalp)}
          {renderConditionGroup(conditionGroups.other, copy.concernsOther)}
        </div>
      ) : null}

      {step === 2 ? (
        <div className="shop-suitability-step">
          <div className="shop-suitability-question">
            <h3><RevealText text={copy.stepAllergies} /></h3>
            <p>{copy.allergyHelp}</p>
          </div>
          <div className="shop-suitability-options">
            {ALLERGIES.map((item) => (
              <ChoiceButton
                key={item.id}
                active={profile.allergies.includes(item.id)}
                onClick={() => toggleArrayValue('allergies', item.id)}
                dir={dir}
              >
                {localLabel(item, lang)}
              </ChoiceButton>
            ))}
          </div>
        </div>
      ) : null}

      <p className="shop-suitability-privacy">{copy.privacy}</p>
    </div>
  );

  const renderReasons = (reasons, fallbackStatus) => {
    const visible = (Array.isArray(reasons) ? reasons : []).slice(0, 3);
    if (!visible.length) {
      return (
        <p className="shop-suitability-reason-text">
          {fallbackStatus === 'danger' ? copy.genericDanger : fallbackStatus === 'good' ? copy.genericGood : copy.genericWarning}
        </p>
      );
    }

    return (
      <ul className="shop-suitability-reasons">
        {visible.map((reason, index) => (
          <li key={(reason.code || reason.type || 'reason') + '-' + index} className={'is-' + (reason.type || 'info')}>
            <span aria-hidden="true" />
            <p>{getReasonText(reason, lang, copy)}</p>
          </li>
        ))}
      </ul>
    );
  };

  const renderSingleResult = () => {
    if (!result) return null;
    const quality = result.analysis_quality || 'complete';
    const status = result.personalMatch?.status || 'unknown';
    const scoreAvailable = quality !== 'insufficient' && Number.isFinite(Number(result.oilGuardScore));
    const score = scoreAvailable ? Math.max(0, Math.min(100, Number(result.oilGuardScore))) : null;
    const reasons = result.personalMatch?.reasons || [];

    return (
      <div className="shop-suitability-result" dir={dir}>
        <div className={'shop-suitability-result-summary is-' + status}>
          <ShieldCheck size={24} strokeWidth={1.7} aria-hidden="true" />
          <div>
            <h3>{getStatusText(status, copy)}</h3>
            <p>{productName}</p>
          </div>
        </div>
        {scoreAvailable ? (
          <div className="shop-suitability-score">
            <div className="shop-suitability-score-heading">
              <span>{copy.score}</span>
              <strong>{score}<small>/100</small></strong>
            </div>
            <div className="shop-suitability-score-track"><span style={{ width: score + '%' }} /></div>
          </div>
        ) : (
          <p className="shop-suitability-caveat">{copy.insufficient}</p>
        )}
        <div className="shop-suitability-result-reasons">
          <h4>{copy.why}</h4>
          {renderReasons(reasons, status)}
        </div>
        {quality === 'partial' ? <p className="shop-suitability-caveat">{copy.partial}</p> : null}
        {Array.isArray(result.unknown_ingredients) && result.unknown_ingredients.length ? (
          <p className="shop-suitability-unknown">{result.unknown_ingredients.length} · {copy.partial}</p>
        ) : null}
        <p className="shop-suitability-disclaimer">{copy.recommendationNote}</p>
      </div>
    );
  };

  const renderBulkResults = () => {
    const hasCatalog = Number(result?.totalCatalogProducts || 0) > 0;
    return (
      <div className="shop-suitability-result" dir={dir}>
        {resultRecommendations.length ? (
          <>
            <div className="shop-suitability-result-heading">
              <Sparkles size={20} aria-hidden="true" />
              <div>
                <h3>{copy.resultBulk}</h3>
                <p>{resultRecommendations.length} {copy.count}</p>
              </div>
            </div>
            <div className="shop-suitability-ranking">
              {resultRecommendations.map((entry, index) => (
                <article className="shop-suitability-product" key={entry.id}>
                  <span className="shop-suitability-rank">{index + 1}</span>
                  {entry.shopProduct.imageUrl ? (
                    <img src={entry.shopProduct.imageUrl} alt="" loading="lazy" />
                  ) : (
                    <span className="shop-suitability-product-image" aria-hidden="true"><ShieldCheck size={22} /></span>
                  )}
                  <div className="shop-suitability-product-copy">
                    <h4>{entry.shopProduct.name}</h4>
                    {entry.shopProduct.brand ? <span>{entry.shopProduct.brand}</span> : null}
                    <div className="shop-suitability-product-score">
                      <strong>{entry.score}<small>/100</small></strong>
                      <span>{getStatusText(entry.status, copy)}</span>
                    </div>
                    {entry.reasons?.length ? renderReasons(entry.reasons.slice(0, 1), entry.status) : null}
                    {entry.analysisQuality === 'partial' ? <small className="shop-suitability-partial">{copy.partial}</small> : null}
                    <button type="button" onClick={() => onOpenProduct?.(entry.shopProduct)}>
                      {copy.openProduct}
                      {dir === 'rtl' ? <ArrowLeft size={15} /> : <ArrowRight size={15} />}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        ) : (
          <div className="shop-suitability-empty">
            <AlertCircle size={26} strokeWidth={1.5} aria-hidden="true" />
            <h3>{!hasCatalog
              ? copy.noCatalog
              : result?.fallback === 'CATALOG_PRODUCTS_NEED_COMPLETE_INCI'
                ? copy.catalogNeedsInci
                : result?.fallback === 'NO_SAFE_MATCHES'
                  ? copy.noSafeMatches
                  : copy.noResults}</h3>
            <p>{copy.recommendationNote}</p>
          </div>
        )}
        <p className="shop-suitability-disclaimer">{copy.recommendationNote}</p>
      </div>
    );
  };

  const drawerTitle = mode === 'single' ? copy.titleSingle : copy.titleBulk;
  const footer = phase === 'quiz' ? {
    dir,
    secondary: step > 0 ? (
      <button
        type="button"
        className="shop-drawer-secondary-action"
        onClick={() => setStep((value) => Math.max(0, value - 1))}
      >
        {dir === 'rtl' ? <ArrowRight size={17} /> : <ArrowLeft size={17} />}
        <span>{copy.back}</span>
      </button>
    ) : null,
    primary: (
      <ShopPrimaryButton
        type="button"
        className="shop-primary-button--wide"
        onClick={() => step < 2 ? setStep((value) => value + 1) : submitQuiz()}
        disabled={step === 0 && !profile.skinType}
      >
        <span>{step === 2 ? copy.evaluate : copy.next}</span>
        {dir === 'rtl' ? <ArrowLeft size={17} /> : <ArrowRight size={17} />}
      </ShopPrimaryButton>
    ),
  } : null;

  const drawerContent = phase === 'quiz'
    ? (
      <>
        <p className="shop-suitability-intro">{mode === 'single' && productName
          ? (lang === 'ar' ? `خلّينا نرى كيف يتوافق ${productName} مع احتياجاتك.` : lang === 'fr' ? `Voyons si ${productName} correspond à vos besoins.` : `Let’s see how ${productName} fits your needs.`)
          : copy.intro}</p>
        {renderQuiz()}
      </>
    )
    : phase === 'loading'
      ? (
        <div className="shop-suitability-loading" dir={dir} aria-live="polite">
          <LoaderCircle className="shop-suitability-spinner" size={34} strokeWidth={1.6} />
          <p>{mode === 'single' ? copy.loading : copy.loadingBulk}</p>
        </div>
      )
      : phase === 'error'
        ? (
          <div className="shop-suitability-empty" dir={dir} role="alert">
            <AlertCircle size={28} strokeWidth={1.5} aria-hidden="true" />
            <h3>{getErrorMessage()}</h3>
            <div className="shop-suitability-error-actions">
              <button type="button" onClick={() => profile.skinType ? runEvaluation(profile) : editAnswers()}>{copy.retry}</button>
              <button type="button" onClick={editAnswers}>{copy.edit}</button>
            </div>
          </div>
        )
        : (
          <>
            {mode === 'single' ? renderSingleResult() : renderBulkResults()}
            <div className="shop-suitability-result-actions">
              <button type="button" onClick={editAnswers}>{copy.edit}</button>
            </div>
          </>
        );

  return (
    <ShopDrawer
      open={open}
      onClose={onClose}
      title={phase === 'results' ? (mode === 'single' ? copy.resultSingle : copy.resultBulk) : drawerTitle}
      dir={dir}
      closeLabel={copy.close}
      contentKey={mode + ':' + phase + ':' + (phase === 'quiz' ? step : 'result')}
      footer={footer}
      compactHeader
      fullScreen
      prewarm
    >
      <div className="shop-suitability-drawer">
        {drawerContent}
      </div>
    </ShopDrawer>
  );
}
