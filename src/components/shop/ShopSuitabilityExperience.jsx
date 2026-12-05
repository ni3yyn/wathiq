import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { createPortal, flushSync } from 'react-dom';
import ShopPrimaryButton from './components/ShopPrimaryButton';
import './ShopSuitabilityExperience.css';
import './ShopSuitabilityGlassButton.css';
import { SHOP_PRODUCT_TYPES } from './shopCatalog';

const STORAGE_KEY = 'wathiq-shop-skin-preferences:v1';
const API_BASE = String(import.meta.env.VITE_ANALYZE_API_URL || 'https://oilguard-backend.vercel.app').replace(/\/+$/, '');

const EMPTY_PROFILE = {
  skinType: '',
  scalpType: null,
  conditions: [],
  allergies: [],
  productTypes: [],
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
    thankYou: 'شكراً لثقتك بنا',
    completionTitle: 'أحسنتِ!',
    completionSubtitle: 'اكتملت اختياراتك، نجهّز لك النتيجة الآن.',
    stepSkin: 'كيف تصفين بشرتك؟',
    stepScalp: 'وماذا عن فروة رأسك؟',
    stepSkinConcerns: 'ما اهتمامات بشرتك؟',
    stepScalpConcerns: 'هل لديكِ اهتمامات بفروة الرأس؟',
    stepOtherConcerns: 'هل توجد اعتبارات صحية إضافية؟',
    stepAllergies: 'هل توجد مكوّنات تفضّلين تجنّبها؟',
    stepProductTypes: 'ما أنواع المنتجات التي تبحثين عنها؟',
    productTypesHelp: 'يمكنك اختيار أكثر من نوع، أو عرض كل الأنواع.',
    allProductTypes: 'كل الأنواع',
    showMatches: 'اعرضي المنتجات المناسبة',
    matchesReady: 'وجدنا منتجات تناسب اختياراتك',
    matchesReadyDescription: 'نرتّبها لك الآن من الأعلى ملاءمة إلى الأقل.',
    noMatchesTitle: 'لم نعثر على تطابق مناسب',
    skinHelp: 'اختاري الأقرب لطبيعة بشرتك.',
    scalpLabel: 'وماذا عن فروة رأسك؟ (اختياري)',
    scalpHelp: 'يفيد عند تقييم منتجات الشعر.',
    dontKnow: 'لا أعرف',
    none: 'لا شيء',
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
    restart: 'إعادة الاختبار',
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
  },
  en: {
    titleBulk: 'Find what suits your skin',
    titleSingle: 'Is this product suitable for you?',
    intro: 'Answer a few quick questions so we can compare formulas with your needs.',
    thankYou: 'Thank you for trusting Wathiq',
    completionTitle: 'You did it!',
    completionSubtitle: 'Your answers are in. We’re preparing your results now.',
    stepSkin: 'How would you describe your skin?',
    stepScalp: 'And what about your scalp?',
    stepSkinConcerns: 'Do you have any skin concerns?',
    stepScalpConcerns: 'Do you have any scalp concerns?',
    stepOtherConcerns: 'Are there any additional health considerations?',
    stepAllergies: 'Are there ingredients you avoid?',
    stepProductTypes: 'Which product types are you looking for?',
    productTypesHelp: 'Choose as many as you like, or include every type.',
    allProductTypes: 'All product types',
    showMatches: 'Show my matches',
    matchesReady: 'We found products that fit your choices',
    matchesReadyDescription: 'We’re sorting them from the closest match down.',
    noMatchesTitle: 'No suitable matches found',
    skinHelp: 'Choose the description closest to your skin.',
    scalpLabel: 'And what about your scalp? (optional)',
    scalpHelp: 'Useful when checking hair products.',
    dontKnow: "I don't know",
    none: 'None',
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
    restart: 'Start over',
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
  },
  fr: {
    titleBulk: 'Des soins adaptés à votre peau',
    titleSingle: 'Ce produit vous convient-il ?',
    intro: 'Répondez à quelques questions pour comparer les formules à vos besoins.',
    thankYou: 'Merci de faire confiance à Wathiq',
    completionTitle: 'Bravo !',
    completionSubtitle: 'Vos réponses sont prêtes. Nous préparons votre résultat.',
    stepSkin: 'Comment décririez-vous votre peau ?',
    stepScalp: 'Et votre cuir chevelu ?',
    stepSkinConcerns: 'Avez-vous des préoccupations concernant votre peau ?',
    stepScalpConcerns: 'Avez-vous des préoccupations concernant votre cuir chevelu ?',
    stepOtherConcerns: 'Y a-t-il d’autres considérations de santé ?',
    stepAllergies: 'Y a-t-il des ingrédients à éviter ?',
    stepProductTypes: 'Quels types de produits recherchez-vous ?',
    productTypesHelp: 'Choisissez plusieurs types ou affichez toute la sélection.',
    allProductTypes: 'Tous les types',
    showMatches: 'Voir mes résultats',
    matchesReady: 'Nous avons trouvé des produits adaptés à vos choix',
    matchesReadyDescription: 'Nous les classons du meilleur score au plus faible.',
    noMatchesTitle: 'Aucun produit adapté trouvé',
    skinHelp: 'Choisissez la description qui correspond le mieux à votre peau.',
    scalpLabel: 'Et votre cuir chevelu ? (facultatif)',
    scalpHelp: 'Utile pour évaluer les produits capillaires.',
    dontKnow: 'Je ne sais pas',
    none: 'Aucun',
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
    restart: 'Recommencer',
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
  },
};

const localLabel = (entry, lang) => entry[lang] || entry.en;

const getQuizOptionRowCount = (step) => {
  const optionCounts = [
    SKIN_TYPES.length + 1,
    SCALP_TYPES.length + 1,
    CONDITIONS.filter((item) => item.group === 'skin').length + 1,
    CONDITIONS.filter((item) => item.group === 'scalp').length + 1,
    CONDITIONS.filter((item) => item.group === 'other').length + 1,
    ALLERGIES.length + 1,
    SHOP_PRODUCT_TYPES.length + 1,
  ];
  return Math.ceil((optionCounts[step] || 1) / (step === 6 ? 3 : 2));
};

const readSavedProfile = () => {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    const value = JSON.parse(stored);
    const validSkinTypes = new Set(['oily', 'dry', 'combo', 'normal']);
    const hasKnownSkinType = validSkinTypes.has(value?.skinType);
    const hasUnknownSkinType = value?.skinType === null || value?.skinType === '';
    if (!value || (!hasKnownSkinType && !hasUnknownSkinType)) return null;

    const validAllergies = new Set(ALLERGIES.map((item) => item.id));
    const validConditions = new Set(CONDITIONS.map((item) => item.id));
    return {
      skinType: hasKnownSkinType ? value.skinType : null,
      scalpType: ['oily', 'dry', 'normal'].includes(value.scalpType) ? value.scalpType : null,
      allergies: Array.isArray(value.allergies) ? [...new Set(value.allergies.filter((id) => validAllergies.has(id)))] : [],
      conditions: Array.isArray(value.conditions) ? [...new Set(value.conditions.filter((id) => validConditions.has(id)))] : [],
      productTypes: Array.isArray(value.productTypes)
        ? [...new Set(value.productTypes.filter((id) => SHOP_PRODUCT_TYPES.some((type) => type.id === id)))]
        : [],
    };
  } catch {
    return null;
  }
};

export const hasSavedSuitabilityProfile = () => Boolean(readSavedProfile());


const writeSavedProfile = (profile) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
      version: 1,
      skinType: profile.skinType,
      scalpType: profile.scalpType || null,
      allergies: profile.allergies || [],
      conditions: profile.conditions || [],
      productTypes: profile.productTypes || [],
    }));
    return true;
  } catch (error) {
    console.warn('[Wathiq Shop] Suitability preferences could not be saved:', error);
    return false;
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
  const words = String(text || '').split(/(\s+)/);
  return (
    <span className="shop-suitability-reveal" aria-label={String(text || '')}>
      {words.map((word, index) => /\s+/.test(word) ? word : (
        <span className="shop-suitability-reveal-mask" key={index}>
          <span className="shop-suitability-reveal-word" style={{ '--reveal-index': index }} aria-hidden="true">
            {word}
          </span>
        </span>
      ))}
    </span>
  );
}

function QuestionRoll({ text, description, transition }) {
  const previousTextRef = useRef(text);
  const [previousText, setPreviousText] = useState(text);

  useLayoutEffect(() => {
    if (text !== previousTextRef.current) {
      setPreviousText(previousTextRef.current);
      previousTextRef.current = text;
    }
  }, [text]);

  const isInitialEntering = transition === 'initial-entering';
  const isEntering = (transition === 'entering' && previousText !== text) || isInitialEntering;
  const isExiting = transition === 'exiting';

  return (
    <header className="shop-suitability-question">
      <div className="shop-suitability-question-title-viewport" aria-live="polite" aria-atomic="true">
        {isEntering ? (
          <h2 className="shop-suitability-question-title is-rolled-out" aria-hidden="true">{previousText}</h2>
        ) : null}
        <h2 className={
          'shop-suitability-question-title' +
          (isExiting ? ' is-rolling-out' : isEntering ? ' is-rolling-in' : '')
        }>
          <RevealText key={text} text={text} />
        </h2>
      </div>
      {description ? <p>{description}</p> : null}
    </header>
  );
}

const ChoiceButton = memo(function ChoiceButton({ active, children, onClick, dir, index = 0, multiple = false, fullRow = false, columns = 2 }) {
  return (
    <div
      className={'shop-suitability-option-motion' + (fullRow ? ' is-full-row' : '')}
      style={{ '--option-row': Math.floor(index / columns), '--option-index': index }}
    >
      <button
        type="button"
        className={'shop-suitability-choice glass-btn' + (active ? ' is-selected' : '') + (multiple ? ' is-multi-select' : '') + (fullRow ? ' is-full-row' : '')}
        aria-pressed={active}
        onClick={onClick}
        dir={dir}
      >
        <span className="shop-suitability-choice-label">{children}</span>
      </button>
    </div>
  );
}, (previous, next) => (
  previous.active === next.active
  && previous.children === next.children
  && previous.dir === next.dir
  && previous.index === next.index
  && previous.multiple === next.multiple
  && previous.fullRow === next.fullRow
  && previous.columns === next.columns
));

export default function ShopSuitabilityExperience({
  open,
  onClose,
  mode = 'bulk',
  productId = '',
  productName = '',
  products = [],
  lang = 'ar',
  dir = 'rtl',
  onOpenProduct,
  portalTarget,
  pageRoot,
  triggerElement,
  lenis,
  onProfileStatusChange,
  onResultsReady,
  startFresh = false,
}) {
  const copy = COPY[lang] || COPY.ar;
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState('quiz');
  const [result, setResult] = useState(null);
  const [errorCode, setErrorCode] = useState('');
  const [scene, setScene] = useState('closed');
  const [isMounted, setIsMounted] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEntryWiping, setIsEntryWiping] = useState(false);
  const [isExitWiping, setIsExitWiping] = useState(false);
  const [origin, setOrigin] = useState(null);
  const [questionTransition, setQuestionTransition] = useState('idle');
  const [questionMovement, setQuestionMovement] = useState('forward');
  const [scalpTouched, setScalpTouched] = useState(false);
  const [advanceDelay, setAdvanceDelay] = useState(0);
  const [advanceToken, setAdvanceToken] = useState(0);
  const stepRef = useRef(step);
  const transitionLockRef = useRef(false);
  const requestSequence = useRef(0);
  const isMountedRef = useRef(false);
  const closingRef = useRef(false);
  const closeTimerRef = useRef(0);
  const expansionTimerRef = useRef(0);
  const advanceTimerRef = useRef(0);
  const transitionTimerRef = useRef(0);
  const historyDepthRef = useRef(0);
  const thankYouEnteredAtRef = useRef(0);
  const triggerElementRef = useRef(triggerElement);
  const onCloseRef = useRef(onClose);
  const lenisRef = useRef(lenis);
  const shellRef = useRef(null);
  const welcomeLogoRef = useRef(null);
  const topbarLogoRef = useRef(null);
  const [brandFlight, setBrandFlight] = useState(null);
  const experienceScrollRef = useRef(null);
  const restoreFocusOnCloseRef = useRef(false);

  triggerElementRef.current = triggerElement;
  onCloseRef.current = onClose;
  lenisRef.current = lenis;

  const availableProductTypes = useMemo(() => {
    const available = new Set(products.map((product) => product.categoryId).filter(Boolean));
    return SHOP_PRODUCT_TYPES.filter((type) => available.has(type.id));
  }, [products]);

  const conditionGroups = useMemo(() => ({
    skin: CONDITIONS.filter((item) => item.group === 'skin'),
    scalp: CONDITIONS.filter((item) => item.group === 'scalp'),
    other: CONDITIONS.filter((item) => item.group === 'other'),
  }), []);

  const liveProductById = useMemo(
    () => new Map(products.map((product) => [String(product.id), product])),
    [products]
  );

  const clearAutoAdvance = useCallback(() => {
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = 0;
    }
    setAdvanceDelay(0);
  }, []);

  const scheduleAutoAdvance = useCallback((delay = 1150) => {
    setAdvanceDelay(delay);
    setAdvanceToken((current) => current + 1);
  }, []);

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
      : {
        user_profile: selectedProfile,
        selected_claims: [],
        product_types: Array.isArray(selectedProfile.productTypes) ? selectedProfile.productTypes : [],
      };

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

  const transitionToStep = useCallback((nextStep, { fromHistory = false } = {}) => {
    const currentStep = stepRef.current;
    if (transitionLockRef.current || nextStep < 0 || nextStep > 6 || nextStep === currentStep) return;
    transitionLockRef.current = true;
    clearAutoAdvance();
    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);

    // Every forward answer is a browser-history entry, so device/browser Back
    // naturally walks through the quiz without adding any visible controls.
    if (!fromHistory && isMountedRef.current && window.location.hash.startsWith('#wathiq-suitability-')) {
      const nextUrl = new URL(window.location.href);
      nextUrl.hash = 'wathiq-suitability-' + nextStep;
      window.history.pushState({
        ...(window.history.state || {}),
        wathiqSuitability: true,
        wathiqSuitabilityStep: nextStep,
      }, '', nextUrl.href);
      historyDepthRef.current += 1;
    }

    setQuestionMovement(nextStep >= currentStep ? 'forward' : 'backward');
    stepRef.current = nextStep;
    setAdvanceDelay(0);
    setQuestionTransition('exiting');
    const outgoingRows = getQuizOptionRowCount(currentStep);
    const incomingRows = getQuizOptionRowCount(nextStep);
    const exitDuration = 360;
    const exitRowStagger = 36;
    const enterDuration = 760;
    const enterRowStagger = 76;
    const exitWait = exitDuration + (outgoingRows - 1) * exitRowStagger + 16;
    const enterWait = enterDuration + (incomingRows - 1) * enterRowStagger + 56;
    transitionTimerRef.current = window.setTimeout(() => {
      stepRef.current = nextStep;
      setStep(nextStep);
      setQuestionTransition('entering');
      transitionTimerRef.current = window.setTimeout(() => {
        setQuestionTransition('idle');
        transitionLockRef.current = false;
        transitionTimerRef.current = 0;
      }, enterWait);
    }, exitWait);
  }, [clearAutoAdvance]);

  const submitQuiz = useCallback((profileToSubmit = profile) => {
    const safeProfile = {
      skinType: profileToSubmit.skinType || null,
      scalpType: profileToSubmit.scalpType || null,
      allergies: [...new Set(profileToSubmit.allergies || [])],
      conditions: [...new Set(profileToSubmit.conditions || [])],
      productTypes: [...new Set(profileToSubmit.productTypes || [])],
    };
    const profileSaved = writeSavedProfile(safeProfile);
    if (profileSaved) onProfileStatusChange?.(true);
    setProfile(safeProfile);
    setErrorCode('');
    setAdvanceDelay(0);
    setQuestionTransition('exiting');
    setScene('completing');
    thankYouEnteredAtRef.current = Date.now();
    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    transitionTimerRef.current = window.setTimeout(() => {
      setScene('thank-you');
      transitionTimerRef.current = 0;
    }, 1040);
    void runEvaluation(safeProfile);
  }, [profile, runEvaluation, onProfileStatusChange]);

  useEffect(() => {
    if (!advanceToken || !advanceDelay || scene !== 'quiz' || questionTransition !== 'idle') return undefined;
    const timer = window.setTimeout(() => {
      if (step === 5) transitionToStep(6);
      else if (step === 6) submitQuiz();
      else transitionToStep(step + 1);
    }, advanceDelay);
    return () => window.clearTimeout(timer);
  }, [advanceToken, advanceDelay, scene, questionTransition, step, submitQuiz, transitionToStep]);

  const closeExperience = useCallback((notifyParent = true) => {
    if (closingRef.current) return;
    if (!isMountedRef.current) {
      if (notifyParent) onCloseRef.current?.();
      return;
    }
    closingRef.current = true;
    setBrandFlight(null);
    requestSequence.current += 1;
    clearAutoAdvance();
    if (expansionTimerRef.current) {
      window.clearTimeout(expansionTimerRef.current);
      expansionTimerRef.current = 0;
    }
    if (transitionTimerRef.current) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = 0;
    }
    setAdvanceDelay(0);

    // If the experience is closed by anything other than a history Back event,
    // discard its step entries so they cannot re-open a stale quiz on Forward.
    if (historyDepthRef.current > 0) {
      const entriesToDiscard = historyDepthRef.current;
      historyDepthRef.current = 0;
      window.history.go(-entriesToDiscard);
    }

    setIsEntryWiping(false);
    setIsExitWiping(true);
    setIsExpanded(true);
    transitionLockRef.current = false;
    // Keep the current scene mounted underneath the shrinking circular clip.
    // The wipe itself reveals the shop; content is cleared only when it completes.
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    const exitDuration = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 24 : 940;
    closeTimerRef.current = window.setTimeout(() => {
      isMountedRef.current = false;
      setIsMounted(false);
      setIsEntryWiping(false);
      setIsExitWiping(false);
      setScene('closed');
      closingRef.current = false;
      restoreFocusOnCloseRef.current = true;
      if (notifyParent) onCloseRef.current?.();
      closeTimerRef.current = 0;
    }, exitDuration);
  }, [clearAutoAdvance]);

  const restartExperience = useCallback(() => {
    clearAutoAdvance();
    if (transitionTimerRef.current) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = 0;
    }

    requestSequence.current += 1;
    transitionLockRef.current = false;
    setProfile(EMPTY_PROFILE);
    stepRef.current = 0;
    setStep(0);
    setScalpTouched(false);
    setAdvanceDelay(0);
    setErrorCode('');
    setResult(null);
    setPhase('quiz');

    let profileCleared = false;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      profileCleared = true;
    } catch (error) {
      console.warn('[Wathiq Shop] Saved suitability preferences could not be cleared:', error);
    }
    if (profileCleared) onProfileStatusChange?.(false);

    closeExperience(true);
  }, [clearAutoAdvance, closeExperience, onProfileStatusChange]);

  useLayoutEffect(() => {
    if (!open) {
      if (isMountedRef.current && !closingRef.current) closeExperience(false);
      return undefined;
    }

    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = 0;
    }
    closingRef.current = false;
    const trigger = triggerElement?.isConnected
      ? triggerElement
      : (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    const rect = trigger?.getBoundingClientRect?.();
    const computedStyle = trigger ? window.getComputedStyle(trigger) : null;
    const anchorStyle = {
      radius: computedStyle?.borderRadius || '28px',
      background: computedStyle?.backgroundColor && computedStyle.backgroundColor !== 'rgba(0, 0, 0, 0)'
        ? computedStyle.backgroundColor
        : 'rgba(29,103,79,.96)',
      border: computedStyle?.borderColor || 'rgba(255,255,255,.25)',
      shadow: computedStyle?.boxShadow && computedStyle.boxShadow !== 'none'
        ? computedStyle.boxShadow
        : '0 12px 32px -17px rgba(12,45,33,.48)',
      color: computedStyle?.color || '#fff',
      label: trigger?.textContent?.replace(/\s+/g, ' ').trim() || '',
    };
    setOrigin(rect && rect.width > 0 && rect.height > 0 ? {
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
      ...anchorStyle,
    } : {
      top: Math.max(12, window.innerHeight - 84),
      left: Math.max(12, (window.innerWidth - 220) / 2),
      width: Math.min(220, window.innerWidth - 24),
      height: 58,
      ...anchorStyle,
    });
    // Put a non-visual history marker above the shop entry. Each quiz step adds
    // another marker, allowing Android and browser Back to move through answers.
    if (!isMountedRef.current) {
      historyDepthRef.current = 0;
      const quizUrl = new URL(window.location.href);
      quizUrl.hash = 'wathiq-suitability-0';
      window.history.pushState({
        ...(window.history.state || {}),
        wathiqSuitability: true,
        wathiqSuitabilityStep: 0,
      }, '', quizUrl.href);
      historyDepthRef.current = 1;
    }

    // Reveal the full-screen experience from the trigger without resizing the shell.
    isMountedRef.current = true;
    setBrandFlight(null);
    setIsMounted(true);
    setIsEntryWiping(true);
    setIsExitWiping(false);
    setIsExpanded(true);
    setQuestionTransition('idle');
    setAdvanceDelay(0);
    stepRef.current = 0;
    setStep(0);
    setScalpTouched(false);

    const savedProfile = readSavedProfile();
    let landingScene = 'welcome';
    if (savedProfile) {
      setProfile(savedProfile);
      setResult(null);
      setErrorCode('');
      if (startFresh) {
        setPhase('quiz');
      } else {
        setPhase('loading');
        landingScene = 'thank-you';
        void runEvaluation(savedProfile);
      }
    } else {
      setProfile(EMPTY_PROFILE);
      setResult(null);
      setErrorCode('');
      setPhase('quiz');
    }
    setScene(landingScene);
    clearAutoAdvance();
    if (transitionTimerRef.current) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = 0;
    }

    // Fallback only; animationend normally hands off at the exact final frame.
    expansionTimerRef.current = window.setTimeout(() => {
      setIsEntryWiping(false);
      expansionTimerRef.current = 0;
    }, 2100);

    return () => {
      requestSequence.current += 1;
      if (expansionTimerRef.current) {
        window.clearTimeout(expansionTimerRef.current);
        expansionTimerRef.current = 0;
      }
      clearAutoAdvance();
      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current);
        transitionTimerRef.current = 0;
      }
    };
  }, [open, mode, productId, runEvaluation, triggerElement, portalTarget, closeExperience, clearAutoAdvance, startFresh]);

  useLayoutEffect(() => {
    if (!pageRoot) return;
    if (isMounted) {
      if (isExitWiping) {
        // Restore the shop immediately while the quiz remains visually clipped above it.
        pageRoot.classList.remove('is-suitability-active');
        document.body.classList.remove('wathiq-suitability-active');
        pageRoot.classList.add('is-suitability-wiping');
        document.body.classList.add('wathiq-suitability-wiping');
      } else {
        pageRoot.classList.add('is-suitability-active');
        document.body.classList.add('wathiq-suitability-active');
        if (isEntryWiping) {
          pageRoot.classList.add('is-suitability-wiping');
          document.body.classList.add('wathiq-suitability-wiping');
        } else {
          pageRoot.classList.remove('is-suitability-wiping');
          document.body.classList.remove('wathiq-suitability-wiping');
        }
      }
      return;
    }

    pageRoot.classList.remove('is-suitability-active', 'is-suitability-wiping');
    document.body.classList.remove('wathiq-suitability-active', 'wathiq-suitability-wiping');
  }, [isMounted, isEntryWiping, isExitWiping, pageRoot]);

  useLayoutEffect(() => {
    if (!isMounted) return undefined;

    const handleQuizHistoryBack = (event) => {
      if (closingRef.current) return;
      const nextUrl = new URL(event.newURL || window.location.href);
      const match = nextUrl.hash.match(/^#wathiq-suitability-(\d+)$/);

      if (!match) {
        historyDepthRef.current = 0;
        // Commit the reverse-wipe state inside the Back event so the clip
        // starts on its very next paint, without waiting for deferred batching.
        flushSync(() => closeExperience(true));
        return;
      }

      const nextStep = Number(match[1]);
      const currentStep = stepRef.current;
      if (nextStep > currentStep) historyDepthRef.current += 1;
      else if (nextStep < currentStep) historyDepthRef.current = Math.max(1, historyDepthRef.current - 1);

      if (scene !== 'quiz') {
        requestSequence.current += 1;
        setPhase('quiz');
        setScene('quiz');
      }

      if (transitionLockRef.current) {
        // A Back press during the staggered question handoff cancels that handoff
        // cleanly instead of allowing its old timer to jump forward afterward.
        if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
        transitionTimerRef.current = 0;
        clearAutoAdvance();
        transitionLockRef.current = false;
        stepRef.current = nextStep;
        setStep(nextStep);
        setQuestionTransition('idle');
      } else if (nextStep !== currentStep) {
        transitionToStep(nextStep, { fromHistory: true });
      }
    };

    // Register before paint and handle pushState traversal synchronously so
    // Android/browser Back starts the reverse wipe without an extra React frame.
    window.addEventListener('popstate', handleQuizHistoryBack);
    return () => window.removeEventListener('popstate', handleQuizHistoryBack);
  }, [isMounted, scene, closeExperience, transitionToStep, clearAutoAdvance]);

  useLayoutEffect(() => {
    if (isMounted || !restoreFocusOnCloseRef.current) return;
    restoreFocusOnCloseRef.current = false;
    const trigger = triggerElementRef.current;
    if (trigger?.isConnected) trigger.focus({ preventScroll: true });
  }, [isMounted, pageRoot]);

  useEffect(() => {
    if (!isMounted || isExitWiping) return undefined;
    const previousBodyOverflow = document.body.style.overflow;
    const previousDocumentOverflow = document.documentElement.style.overflow;
    const activeLenis = lenisRef.current;
    const lenisWasStopped = Boolean(activeLenis?.isStopped);

    if (activeLenis && !lenisWasStopped) activeLenis.stop?.();
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeExperience(true);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousDocumentOverflow;
      if (activeLenis && !lenisWasStopped) activeLenis.start?.();
    };
  }, [isMounted, isExitWiping, closeExperience]);

  useLayoutEffect(() => {
    if (experienceScrollRef.current) experienceScrollRef.current.scrollTop = 0;
  }, [scene, step]);

  useEffect(() => {
    // The welcome scene is revealed by the circular wipe. Begin the logo
    // handoff and question transition together on the wipe's final frame.
    if (scene !== 'welcome' || isEntryWiping || brandFlight || closingRef.current) return undefined;

    const source = welcomeLogoRef.current;
    const target = topbarLogoRef.current;
    if (source && target) {
      const from = source.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      const sourceImage = source.querySelector('img');
      const sourceImageWidth = sourceImage?.getBoundingClientRect().width || from.width * 0.66;
      if (from.width && to.width && sourceImageWidth) {
        setBrandFlight({
          top: from.top,
          left: from.left,
          size: from.width,
          dx: (to.left + to.width / 2) - (from.left + from.width / 2),
          dy: (to.top + to.height / 2) - (from.top + from.height / 2),
          scale: to.width / sourceImageWidth,
        });
      }
    }

    transitionLockRef.current = true;
    setQuestionTransition('initial-entering');
    setScene('quiz');
    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    const firstGridEnterWait = 760 + (getQuizOptionRowCount(0) - 1) * 76 + 56;
    transitionTimerRef.current = window.setTimeout(() => {
      setQuestionTransition('idle');
      transitionLockRef.current = false;
      transitionTimerRef.current = 0;
    }, firstGridEnterWait);

    return undefined;
  }, [scene, isEntryWiping, brandFlight]);

  useEffect(() => {
    if (scene === 'thank-you') thankYouEnteredAtRef.current = Date.now();
  }, [scene]);

  useEffect(() => {
    if (scene !== 'thank-you' || (phase !== 'results' && phase !== 'error')) return undefined;
    const minimumSceneDuration = 1260;
    const elapsed = Date.now() - thankYouEnteredAtRef.current;
    const timer = window.setTimeout(
      () => setScene(phase === 'results' ? 'results' : 'error'),
      Math.max(0, minimumSceneDuration - elapsed)
    );
    return () => window.clearTimeout(timer);
  }, [scene, phase]);

  // Keep profile updates local until the user requests an evaluation.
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

  const resultRecommendations = useMemo(() => {
    const entries = Array.isArray(result?.recommendations) ? result.recommendations : [];
    return entries
      .map((entry) => ({
        ...entry,
        shopProduct: liveProductById.get(String(entry.id)) || null,
      }))
      .filter((entry) => (
        entry.shopProduct
        && entry.shopProduct.inStock
        && String(entry.status || '').trim().toLowerCase() === 'good'
        && entry.score !== null
        && entry.score !== undefined
        && entry.score !== ''
        && Number.isFinite(Number(entry.score))
      ))
      .map((entry) => ({
        ...entry,
        score: Math.max(0, Math.min(100, Number(entry.score))),
      }));
  }, [result, liveProductById]);

  useEffect(() => {
    if (!isMounted || mode !== 'bulk' || phase !== 'results' || scene !== 'results') return undefined;
    onResultsReady?.({
      recommendations: resultRecommendations.map((entry) => ({
        id: entry.id,
        score: entry.score,
        status: entry.status,
        analysisQuality: entry.analysisQuality,
      })),
      selectedProductTypes: Array.isArray(profile.productTypes) ? profile.productTypes : [],
      totalCatalogProducts: Number(result?.totalCatalogProducts) || 0,
      approvedCount: resultRecommendations.length,
      excludedCount: Math.max(
        0,
        (Number(result?.totalCatalogProducts) || 0) - resultRecommendations.length
      ),
      activeCatalogProducts: Number(result?.activeCatalogProducts) || 0,
      evaluatedCount: Number(result?.evaluatedCount) || 0,
      fallback: result?.fallback || null,
    });
    const timer = window.setTimeout(() => closeExperience(true), 720);
    return () => window.clearTimeout(timer);
  }, [isMounted, mode, phase, scene, onResultsReady, resultRecommendations, profile.productTypes, result, closeExperience]);

  const getErrorMessage = () => {
    if (errorCode === 'SHOP_PRODUCT_NOT_FOUND') return copy.productMissing;
    if (errorCode === 'SHOP_PRODUCT_INCI_MISSING_OR_INCOMPLETE') return copy.noInci;
    if (errorCode === 'SHOP_PRODUCT_TYPE_MISSING' || errorCode === 'SHOP_PRODUCT_TYPE_UNSUPPORTED') {
      return copy.invalidType;
    }
    if (errorCode === 'SKIN_TYPE_REQUIRED') return copy.skinRequired;
    return copy.networkError;
  };

  const renderConditionGroup = (items) => (
    <section className="shop-suitability-group">
      <div
        className="shop-suitability-options"
        style={{ '--option-row-count': Math.ceil((items.length + 1) / 2) }}
      >
        {items.map((item, index) => (
          <ChoiceButton
            key={item.id}
            multiple
            index={index}
            active={profile.conditions.includes(item.id)}
            onClick={() => {
              toggleArrayValue('conditions', item.id);
              scheduleAutoAdvance();
            }}
            dir={dir}
          >
            {localLabel(item, lang)}
          </ChoiceButton>
        ))}
        <ChoiceButton
          index={items.length}
          fullRow={(items.length + 1) % 2 === 1}
          active={false}
          onClick={() => {
            setProfile((current) => ({
              ...current,
              conditions: current.conditions.filter((id) => !items.some((item) => item.id === id)),
            }));
            transitionToStep(step + 1);
          }}
          dir={dir}
        >
          {copy.none}
        </ChoiceButton>
      </div>
    </section>
  );

  const renderQuiz = () => {
    const questionTitles = [
      copy.stepSkin,
      copy.stepScalp,
      copy.stepSkinConcerns,
      copy.stepScalpConcerns,
      copy.stepOtherConcerns,
      copy.stepAllergies,
      copy.stepProductTypes,
    ];
    const questionDescriptions = [
      copy.skinHelp,
      copy.scalpHelp + ' · ' + copy.optional,
      copy.optional,
      copy.optional,
      copy.optional,
      copy.allergyHelp + ' · ' + copy.optional,
      copy.productTypesHelp,
    ];

    return (
      <div className="shop-suitability-quiz" dir={dir}>
        <QuestionRoll
          text={questionTitles[step]}
          description={questionDescriptions[step]}
          transition={questionTransition}
        />
        <div key={step} className={'shop-suitability-question-scene' + (questionTransition === 'exiting' ? ' is-exiting' : questionTransition === 'entering' || questionTransition === 'initial-entering' ? ' is-entering' : '')}
          aria-hidden={questionTransition === 'exiting'}
          data-direction={dir} data-movement={questionMovement}>
          {step === 0 ? <div className="shop-suitability-step">
            <div
              className="shop-suitability-options shop-suitability-options--skin"
              style={{ '--option-row-count': Math.ceil((SKIN_TYPES.length + 1) / 2) }}
            >
              {SKIN_TYPES.map((item,index)=><ChoiceButton key={item.id} index={index} active={profile.skinType===item.id}
                onClick={()=>{updateProfile('skinType',item.id);setErrorCode('');transitionToStep(1);}} dir={dir}>{localLabel(item,lang)}</ChoiceButton>)}
              <ChoiceButton index={SKIN_TYPES.length}
                fullRow={(SKIN_TYPES.length + 1) % 2 === 1}
                active={profile.skinType === null}
                onClick={()=>{updateProfile('skinType',null);setErrorCode('');transitionToStep(1);}} dir={dir}>{copy.dontKnow}</ChoiceButton>
            </div>
          </div> : null}
          {step === 1 ? <div className="shop-suitability-step">
            <div
              className="shop-suitability-options shop-suitability-options--scalp"
              style={{ '--option-row-count': Math.ceil((SCALP_TYPES.length + 1) / 2) }}
            >
              {SCALP_TYPES.map((item,index)=><ChoiceButton key={item.id} index={index} active={profile.scalpType===item.id}
                onClick={()=>{updateProfile('scalpType',item.id);setScalpTouched(true);transitionToStep(2);}} dir={dir}>{localLabel(item,lang)}</ChoiceButton>)}
              <ChoiceButton index={SCALP_TYPES.length}
                active={profile.scalpType === null && scalpTouched}
                onClick={()=>{updateProfile('scalpType',null);setScalpTouched(true);transitionToStep(2);}} dir={dir}>{copy.dontKnow}</ChoiceButton>
            </div>
          </div> : null}
          {step === 2 ? <div className="shop-suitability-step">
            {renderConditionGroup(conditionGroups.skin)}
          </div> : null}
          {step === 3 ? <div className="shop-suitability-step">
            {renderConditionGroup(conditionGroups.scalp)}
          </div> : null}
          {step === 4 ? <div className="shop-suitability-step">
            {renderConditionGroup(conditionGroups.other)}
          </div> : null}
          {step === 5 ? <div className="shop-suitability-step">
            <div
              className="shop-suitability-options shop-suitability-options--allergies"
              style={{ '--option-row-count': Math.ceil((ALLERGIES.length + 1) / 2) }}
            >
              {ALLERGIES.map((item,index)=><ChoiceButton key={item.id} index={index} multiple active={profile.allergies.includes(item.id)}
                onClick={() => {
                  toggleArrayValue('allergies', item.id);
                  scheduleAutoAdvance();
                }} dir={dir}>{localLabel(item,lang)}</ChoiceButton>)}
              <ChoiceButton index={ALLERGIES.length}
                fullRow={(ALLERGIES.length + 1) % 2 === 1}
                active={false}
                onClick={() => {
                  clearAutoAdvance();
                  const clearedProfile = { ...profile, allergies: [] };
                  setProfile(clearedProfile);
                  transitionToStep(6);
                }} dir={dir}>{copy.none}</ChoiceButton>
            </div>
          </div> : null}
          {step === 6 ? <div className="shop-suitability-step">
            <div
              className="shop-suitability-options shop-suitability-options--product-types"
              style={{ '--option-row-count': Math.ceil((availableProductTypes.length + 1) / 3) }}
            >
              {availableProductTypes.map((item, index) => (
                <ChoiceButton
                  key={item.id}
                  index={index}
                  columns={3}
                  multiple
                  active={profile.productTypes.includes(item.id)}
                  onClick={() => toggleArrayValue('productTypes', item.id)}
                  dir={dir}
                >
                  {localLabel(item.label, lang)}
                </ChoiceButton>
              ))}
              <ChoiceButton
                index={availableProductTypes.length}
                columns={3}
                multiple
                active={profile.productTypes.length === 0}
                onClick={() => setProfile((current) => ({ ...current, productTypes: [] }))}
                dir={dir}
              >
                {copy.allProductTypes}
              </ChoiceButton>
            </div>
          </div> : null}
        </div>
        <footer className="shop-suitability-privacy" role="contentinfo">{copy.privacy}</footer>
      </div>
    );
  };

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
    const hasScore = result.oilGuardScore !== null
      && result.oilGuardScore !== undefined
      && result.oilGuardScore !== '';
    const scoreAvailable = quality !== 'insufficient' && hasScore && Number.isFinite(Number(result.oilGuardScore));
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

  const renderBulkResults = () => (
    <div className="shop-suitability-result" dir={dir}>
      {resultRecommendations.length ? (
        <div className="shop-suitability-result-summary is-good">
          <Sparkles size={24} strokeWidth={1.7} aria-hidden="true" />
          <div>
            <h3>{copy.matchesReady}</h3>
            <p>{resultRecommendations.length} {copy.count} · {copy.matchesReadyDescription}</p>
          </div>
        </div>
      ) : (
        <div className="shop-suitability-empty">
          <AlertCircle size={26} strokeWidth={1.5} aria-hidden="true" />
          <h3>{result?.fallback === 'NO_SAFE_MATCHES' ? copy.noSafeMatches : copy.noMatchesTitle}</h3>
          <p>{copy.recommendationNote}</p>
        </div>
      )}
      <p className="shop-suitability-disclaimer">{copy.recommendationNote}</p>
    </div>
  );

  const introText = mode === 'single' && productName
    ? (lang === 'ar'
      ? 'خلّينا نرى كيف يتوافق ' + productName + ' مع احتياجاتك.'
      : lang === 'fr'
        ? 'Voyons si ' + productName + ' correspond à vos besoins.'
        : 'Let’s see how ' + productName + ' fits your needs.')
    : copy.intro;

  const renderError = () => (
    <div className="shop-suitability-error-scene" dir={dir} role="alert">
      <span className="shop-suitability-error-emblem"><AlertCircle size={28} strokeWidth={1.6} /></span>
      <h1><RevealText text={getErrorMessage()} /></h1>
      <div className="shop-suitability-error-actions">
        <button type="button" onClick={() => {
          thankYouEnteredAtRef.current = Date.now();
          setScene('thank-you');
          void runEvaluation(profile);
        }}>
          {copy.retry}
        </button>
        <button type="button" onClick={restartExperience}>{copy.restart}</button>
      </div>
    </div>
  );

  const renderResultScene = () => (
    <div className="shop-suitability-result-screen" dir={dir}>
      <div className="shop-suitability-result-intro">
        <span className="shop-suitability-result-kicker">WATHIQ · {mode === 'single' ? 'PERSONAL MATCH' : 'YOUR SELECTION'}</span>
        <h1><RevealText text={mode === 'single' ? copy.resultSingle : copy.resultBulk} /></h1>
      </div>
      {mode === 'single' ? renderSingleResult() : renderBulkResults()}
      {mode === 'single' ? (
        <div className="shop-suitability-result-actions">
          <button type="button" onClick={restartExperience}>{copy.restart}</button>
        </div>
      ) : null}
    </div>
  );

  const shellStyle = origin ? {
    '--anchor-top': origin.top + 'px',
    '--anchor-left': origin.left + 'px',
    '--anchor-width': origin.width + 'px',
    '--anchor-height': origin.height + 'px',
    '--anchor-radius': origin.radius,
    '--anchor-background': origin.background,
    '--anchor-border': origin.border,
    '--anchor-shadow': origin.shadow,
    '--anchor-color': origin.color,
  } : undefined;

  const entryWipeStyle = origin ? (() => {
    const x = origin.left + origin.width / 2;
    const y = origin.top + origin.height / 2;
    const width = document.documentElement.clientWidth || window.innerWidth;
    const height = document.documentElement.clientHeight || window.innerHeight;
    // Start the reverse wipe just beyond the farthest viewport corner.
    // A 160vmax circle spends a large part of its animation shrinking offscreen.
    const coverRadius = Math.ceil(Math.max(
      Math.hypot(x, y),
      Math.hypot(width - x, y),
      Math.hypot(x, height - y),
      Math.hypot(width - x, height - y)
    )) + 2;
    return {
      '--wipe-origin-x': x + 'px',
      '--wipe-origin-y': y + 'px',
      '--wipe-cover-radius': coverRadius + 'px',
      '--wipe-duration': '1500ms',
      '--wipe-exit-duration': window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? '1ms' : '700ms',
    };
  })() : undefined;

  if (!isMounted || typeof document === 'undefined' || !portalTarget || !pageRoot) return null;

  const experience = (
    <div
      className={
        'shop-suitability-experience-portal' +
        (isEntryWiping ? ' is-entry-wiping' : '') +
        (isExitWiping ? ' is-exit-wiping' : '')
      }
      dir={dir}
      style={isEntryWiping || isExitWiping ? entryWipeStyle : undefined}
    >
      {isEntryWiping ? (
        <div
          className="shop-suitability-entry-backdrop"
          aria-hidden="true"
          onAnimationEnd={(event) => {
            if (event.animationName !== 'suitability-entry-backdrop-reveal') return;
            if (expansionTimerRef.current) {
              window.clearTimeout(expansionTimerRef.current);
              expansionTimerRef.current = 0;
            }
            setIsEntryWiping(false);
          }}
        />
      ) : null}
      <div
        ref={shellRef}
        className={'shop-suitability-experience-shell' + (isExpanded ? ' is-expanded' : '')}
        style={shellStyle}
        onKeyDown={(event) => {
          if (event.key !== 'Tab') return;
          const focusable = Array.from(shellRef.current?.querySelectorAll(
            'button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex="-1"])'
          ) || []).filter((element) => (
            element.getClientRects().length > 0
            && !element.closest('[aria-hidden="true"]')
          ));
          if (!focusable.length) {
            event.preventDefault();
            return;
          }
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (event.shiftKey && (document.activeElement === first || !shellRef.current?.contains(document.activeElement))) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && (document.activeElement === last || !shellRef.current?.contains(document.activeElement))) {
            event.preventDefault();
            first.focus();
          }
        }}
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'single' ? copy.titleSingle : copy.titleBulk}
        data-scene={scene}
        data-direction={dir}
      >
        <span className="shop-suitability-expansion-label" aria-hidden="true">
          {mode === 'single' ? <ShieldCheck size={18} strokeWidth={1.9} /> : <Sparkles size={18} strokeWidth={1.9} />}
          <span>{origin?.label || (mode === 'single' ? copy.titleSingle : copy.titleBulk)}</span>
        </span>
        <div className="shop-suitability-experience-canvas">
          <div className="shop-suitability-experience-topbar">
            <div className={'shop-suitability-experience-brand' + (scene === 'expanding' || scene === 'welcome' || Boolean(brandFlight) ? ' is-hidden' : '')} aria-label="وثيق">
              <img ref={topbarLogoRef} src="/wathiq-logo.png" alt="" />
              <span className="shop-suitability-experience-brand-word" dir="rtl">وثيق</span>
            </div>
          </div>
          <div ref={experienceScrollRef} className={"shop-suitability-experience-scroll" + (scene === "quiz" && step === 6 ? " has-product-types-submit" : "")} data-lenis-prevent>
            {(scene === 'welcome' || scene === 'quiz' || scene === 'completing' || scene === 'thank-you') ? (
              <div className="shop-suitability-scene-stack">
                <section
                  className={'shop-suitability-welcome' + (scene === 'welcome' ? ' is-active' : ' is-leaving')}
                  aria-hidden={scene !== 'welcome'}
                >
                  {scene === 'welcome' && !brandFlight ? (
                    <div
                      ref={welcomeLogoRef}
                      className="shop-suitability-welcome-symbol is-rolling-in"
                    >
                      <img src="/wathiq-logo.png" alt="" />
                    </div>
                  ) : (
                    <div className="shop-suitability-welcome-symbol is-flight-placeholder" aria-hidden="true" />
                  )}
                  <div className="shop-suitability-question-title-viewport shop-suitability-welcome-title-viewport">
                    <h1 className={'shop-suitability-question-title' + (scene === 'welcome' ? ' is-rolling-in' : ' is-rolling-out')}>
                      <RevealText key={scene === 'welcome' ? 'welcome-intro' : 'welcome-intro-exit'} text={introText} />
                    </h1>
                  </div>
                </section>
                <section
                  className={
                    'shop-suitability-question-panel' +
                    (scene === 'quiz' || scene === 'completing' ? ' is-active' : ' is-prepared') +
                    (questionTransition === 'initial-entering' ? ' is-initial-entering' : '') +
                    (scene === 'completing' ? ' is-completing' : '')
                  }
                  aria-hidden={scene !== 'quiz' && scene !== 'completing'}
                >
                  {renderQuiz()}
                </section>
                {(scene === 'completing' || scene === 'thank-you') ? (
                  <section
                    className={'shop-suitability-completion' + (scene === 'thank-you' ? ' is-leaving' : '')}
                    dir={dir}
                    aria-hidden={scene === 'thank-you'}
                  >
                    <div className="shop-suitability-completion-mark" aria-hidden="true">
                      <svg viewBox="0 0 88 88" focusable="false" aria-hidden="true">
                        <path d="M23 45.5 37.5 60 65 30" />
                      </svg>
                      <span className="shop-suitability-completion-spark shop-suitability-completion-spark--one" />
                      <span className="shop-suitability-completion-spark shop-suitability-completion-spark--two" />
                      <span className="shop-suitability-completion-spark shop-suitability-completion-spark--three" />
                      <span className="shop-suitability-completion-spark shop-suitability-completion-spark--four" />
                    </div>
                    <div className="shop-suitability-completion-copy">
                      <h2>{copy.completionTitle}</h2>
                      <p>{copy.completionSubtitle}</p>
                    </div>
                  </section>
                ) : null}
                {scene === 'thank-you' ? (
                  <section className="shop-suitability-thank-you" dir={dir} aria-live="polite">
                    <div className="shop-suitability-processing-title-viewport">
                      <h1 className="shop-suitability-question-title is-rolling-in">
                        <RevealText text={copy.thankYou} />
                      </h1>
                    </div>
                    <div className="shop-suitability-processing-row shop-suitability-processing-row--copy">
                      <p>{mode === 'single' ? copy.loading : copy.loadingBulk}</p>
                    </div>
                    <div className="shop-suitability-processing-row shop-suitability-processing-row--loader">
                      <div className="shop-suitability-branded-loader" role="status" aria-label={copy.loading}>
                        <svg viewBox="0 0 120 120" aria-hidden="true">
                          <circle className="loader-orbit loader-orbit--outer" cx="60" cy="60" r="47" />
                          <circle className="loader-orbit loader-orbit--inner" cx="60" cy="60" r="35" />
                          <path className="loader-arc loader-arc--one" d="M60 13a47 47 0 0 1 42 26" />
                          <path className="loader-arc loader-arc--two" d="M60 107a47 47 0 0 1-42-26" />
                          <circle className="loader-orbit-dot" cx="60" cy="13" r="3.3" />
                          <circle className="loader-orbit-dot loader-orbit-dot--two" cx="60" cy="25" r="2.2" />
                        </svg>
                        <span className="shop-suitability-loader-logo">
                          <img src="/wathiq-logo.png" alt="" />
                        </span>
                      </div>
                    </div>
                  </section>
                ) : null}
              </div>
            ) : null}

            {scene === 'results' ? renderResultScene() : null}
            {scene === 'error' ? renderError() : null}
          </div>
        </div>
        {scene === 'quiz' && step === 6 ? (
          <div className="shop-suitability-product-types-fixed-submit" dir={dir}>
            <div className="shop-suitability-advance-row">
              <ShopPrimaryButton
                type="button"
                className="shop-primary-button--wide shop-suitability-submit-button"
                onClick={() => submitQuiz(profile)}
              >
                <Sparkles size={18} strokeWidth={1.9} aria-hidden="true" />
                {copy.showMatches}
              </ShopPrimaryButton>
            </div>
          </div>
        ) : null}
      </div>
      {brandFlight ? (
        <div
          className="shop-suitability-welcome-symbol shop-suitability-brand-flight"
          aria-hidden="true"
          onAnimationEnd={() => setBrandFlight(null)}
          style={{
            top: brandFlight.top + 'px',
            left: brandFlight.left + 'px',
            width: brandFlight.size + 'px',
            height: brandFlight.size + 'px',
            '--brand-flight-x': brandFlight.dx + 'px',
            '--brand-flight-y': brandFlight.dy + 'px',
            '--brand-flight-scale': brandFlight.scale,
          }}
        >
          <img src="/wathiq-logo.png" alt="" />
        </div>
      ) : null}
    </div>
  );

  return createPortal(experience, portalTarget);
}
