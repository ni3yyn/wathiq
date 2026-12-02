import { memo, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, Check, ShieldCheck, Sparkles } from 'lucide-react';
import { createPortal } from 'react-dom';
import './ShopSuitabilityExperience.css';
import './ShopSuitabilityGlassButton.css';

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
    thankYou: 'شكراً لثقتك بنا',
    stepSkin: 'كيف تصفين بشرتك؟',
    stepScalp: 'وماذا عن فروة رأسك؟',
    stepSkinConcerns: 'ما اهتمامات بشرتك؟',
    stepScalpConcerns: 'هل لديكِ اهتمامات بفروة الرأس؟',
    stepOtherConcerns: 'هل توجد اعتبارات صحية إضافية؟',
    stepAllergies: 'هل توجد مكوّنات تفضّلين تجنّبها؟',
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
    thankYou: 'Thank you for trusting Wathiq',
    stepSkin: 'How would you describe your skin?',
    stepScalp: 'And what about your scalp?',
    stepSkinConcerns: 'Do you have any skin concerns?',
    stepScalpConcerns: 'Do you have any scalp concerns?',
    stepOtherConcerns: 'Are there any additional health considerations?',
    stepAllergies: 'Are there ingredients you avoid?',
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
    thankYou: 'Merci de faire confiance à Wathiq',
    stepSkin: 'Comment décririez-vous votre peau ?',
    stepScalp: 'Et votre cuir chevelu ?',
    stepSkinConcerns: 'Avez-vous des préoccupations concernant votre peau ?',
    stepScalpConcerns: 'Avez-vous des préoccupations concernant votre cuir chevelu ?',
    stepOtherConcerns: 'Y a-t-il d’autres considérations de santé ?',
    stepAllergies: 'Y a-t-il des ingrédients à éviter ?',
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

function OptionIllustration({ id, group }) {
  const reactId = useId().replace(/:/g, '');
  const uniqueGradient = 'suitability-art-' + reactId;
  const skinArt = {
    oily: (
      <g>
        <path d="M60 14C50 28 39 39 39 52a21 21 0 0 0 42 0c0-13-11-25-21-38Z" />
        <path d="M52 54c2-7 7-11 13-14" />
        <path d="m86 22 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" />
        <circle cx="31" cy="33" r="3" />
      </g>
    ),
    dry: (
      <g>
        <path d="M60 17C46 30 36 41 36 54a24 24 0 0 0 48 0c0-13-10-24-24-37Z" />
        <path d="m48 56 8-8 6 7 9-13" />
        <path d="M46 69c8 5 20 5 28 0" />
        <path d="m88 23 3 6 6 3-6 3-3 6-3-6-6-3 6-3Z" />
      </g>
    ),
    combo: (
      <g>
        <path d="M60 17C48 30 39 41 39 53a21 21 0 0 0 42 0c0-12-9-23-21-36Z" />
        <path d="M60 22v51" />
        <path d="M47 55c3-5 6-7 11-8M68 62c3-5 6-7 11-8" />
        <circle cx="30" cy="30" r="4" />
        <circle cx="91" cy="36" r="3" />
      </g>
    ),
    normal: (
      <g>
        <circle cx="60" cy="49" r="21" />
        <path d="M60 17v8M60 73v8M28 49h8M84 49h8M38 27l6 6M76 65l6 6M82 27l-6 6M44 65l-6 6" />
        <path d="M50 51c5 5 15 5 20 0" />
        <path d="M54 43h.1M66 43h.1" />
      </g>
    ),
  };
  const scalpArt = {
    oily: (
      <g>
        <path d="M32 70c7-35 17-51 28-51s21 16 28 51M44 73c5-22 10-34 16-34s11 12 16 34" />
        <path d="M60 14c-5 7-8 12-8 17a8 8 0 0 0 16 0c0-5-3-10-8-17Z" />
        <path d="m85 23 3 6 6 3-6 3-3 6-3-6-6-3 6-3Z" />
      </g>
    ),
    dry: (
      <g>
        <path d="M32 70c7-35 17-51 28-51s21 16 28 51M44 73c5-22 10-34 16-34s11 12 16 34" />
        <path d="m43 31 5-5M75 27l6 6M55 47l-5 5M72 51l5 5M60 14l-3 5 4 4-4 4" />
        <circle cx="89" cy="29" r="3" />
        <circle cx="29" cy="48" r="2.5" />
      </g>
    ),
    normal: (
      <g>
        <path d="M29 71c8-36 19-54 31-54s23 18 31 54M43 73c6-24 11-36 17-36s11 12 17 36" />
        <path d="M47 27c7-7 19-7 26 0M49 50c6 7 16 7 22 0" />
        <path d="m89 23 3 6 6 3-6 3-3 6-3-6-6-3 6-3Z" />
      </g>
    ),
  };
  const conditionArt = {
    acne_prone: (
      <g>
        <path d="M31 59c4-20 16-31 29-31s25 11 29 31" />
        <circle cx="47" cy="47" r="5" /><circle cx="69" cy="41" r="3.5" /><circle cx="76" cy="59" r="4" />
        <path d="M40 69c11 7 29 7 40 0" />
      </g>
    ),
    fungal_acne: (
      <g>
        <circle cx="60" cy="49" r="21" />
        <circle cx="49" cy="43" r="5" /><circle cx="68" cy="39" r="4" /><circle cx="70" cy="57" r="6" /><circle cx="47" cy="60" r="3" />
        <path d="M60 17v8M60 73v8M28 49h8M84 49h8" />
      </g>
    ),
    sensitive_skin: (
      <g>
        <path d="M60 16 83 25v18c0 17-10 27-23 35-13-8-23-18-23-35V25Z" />
        <path d="M60 34c-9 9-13 15-13 21a13 13 0 0 0 26 0c0-6-4-12-13-21Z" />
        <path d="M51 56c3 3 6 4 9 4" />
      </g>
    ),
    rosacea_prone: (
      <g>
        <path d="M36 42c7-10 17-15 24-15s17 5 24 15v20c-7 8-17 12-24 12S43 70 36 62Z" />
        <circle cx="46" cy="54" r="8" /><circle cx="74" cy="54" r="8" />
        <path d="M55 64c3 2 7 2 10 0M56 45h.1M64 45h.1" />
      </g>
    ),
    eczema_prone: (
      <g>
        <path d="M60 18c-15 13-23 25-23 38a23 23 0 0 0 46 0c0-13-8-25-23-38Z" />
        <path d="M46 58c8-9 17-12 28-10M48 66c9-4 17-4 25-1" />
        <path d="M60 19c0 12-5 20-15 25" />
      </g>
    ),
    sensitive_scalp: (
      <g>
        <path d="M31 72c8-37 18-55 29-55s21 18 29 55M44 74c5-24 10-37 16-37s11 13 16 37" />
        <path d="M60 22v16M52 30h16M54 24l12 12M66 24 54 36" />
      </g>
    ),
    dandruff: (
      <g>
        <path d="M31 72c8-37 18-55 29-55s21 18 29 55M44 74c5-24 10-37 16-37s11 13 16 37" />
        <path d="m43 30 5-5M76 29l5 5M52 46l-4 4M70 53l5 5" />
        <path d="m88 23 3 6 6 3-6 3-3 6-3-6-6-3 6-3Z" />
      </g>
    ),
    pregnancy_nursing: (
      <g>
        <path d="M71 23a25 25 0 1 0 25 37A23 23 0 0 1 71 23Z" />
        <path d="M43 65c9-16 21-24 36-25-1 18-12 31-36 25Z" />
        <path d="M46 63c10-6 19-13 29-21" />
      </g>
    ),
    high_blood_pressure: (
      <g>
        <path d="M23 51h18l8-17 13 32 10-23 7 8h18" />
        <circle cx="60" cy="51" r="32" />
        <path d="M60 12v7M60 83v7M21 51h7M92 51h7" />
      </g>
    ),
  };
  const allergyArt = {
    nuts: (
      <g>
        <path d="M60 20c-18 6-27 20-23 35 3 13 14 22 23 22s20-9 23-22c4-15-5-29-23-35Z" />
        <path d="M60 24c-1 17-9 31-20 40M60 24c1 17 9 31 20 40" />
        <path d="M60 20c-2-8-8-12-15-13M60 20c4-8 10-11 17-11" />
      </g>
    ),
    soy: (
      <g>
        <path d="M35 62c-4-18 9-36 29-39 12-2 23 4 26 13 4 12-4 28-21 37-14 7-30 3-34-11Z" />
        <path d="M44 60c12-12 25-21 42-24" />
        <circle cx="49" cy="51" r="5" /><circle cx="62" cy="43" r="5" /><circle cx="75" cy="37" r="5" />
      </g>
    ),
    fragrance: (
      <g>
        <path d="M49 30h22v8H49zM54 19h12v11H54zM44 38h32l5 37H39Z" />
        <path d="M50 52h20M56 61h8" />
        <path d="m87 24 3 6 6 3-6 3-3 6-3-6-6-3 6-3Z" />
      </g>
    ),
    salicylates: (
      <g>
        <path d="M60 72V28M60 47c-14-16-26-17-31-5 8 12 18 15 31 5ZM60 56c14-16 26-17 31-5-8 12-18 15-31 5Z" />
        <path d="M60 28c-4-10-11-14-19-12M60 28c4-10 11-14 19-12" />
      </g>
    ),
    gluten: (
      <g>
        <path d="M60 77V17M60 31 44 20M60 42 42 32M60 53 43 44M60 64 46 56M60 31l16-11M60 42l18-10M60 53l17-9M60 64l14-8" />
        <path d="M43 20c-1-7 2-11 8-12M42 32c-2-7 1-11 7-13M43 44c-2-6 1-10 7-12M46 56c-1-6 2-9 7-11M77 20c1-7-2-11-8-12M78 32c2-7-1-11-7-13M77 44c2-6-1-10-7-12M74 56c1-6-2-9-7-11" />
      </g>
    ),
    bees: (
      <g>
        <path d="m60 16 17 10v20L60 56 43 46V26Z" />
        <path d="m60 56 17 10v10M43 46 26 56v20l17 10 17-10V56" />
        <ellipse cx="82" cy="31" rx="8" ry="6" />
        <path d="M78 26l-4-7M86 26l5-7M78 31h8M82 25v12" />
      </g>
    ),
  };
  const otherArt = (
    <g>
      <path d="M60 18c-15 13-23 25-23 38a23 23 0 0 0 46 0c0-13-8-25-23-38Z" />
      <path d="M48 58c7-10 17-14 27-12" />
    </g>
  );
  const art = group === 'skin'
    ? skinArt[id] || otherArt
    : group === 'scalp'
      ? scalpArt[id] || otherArt
      : group === 'allergy'
        ? allergyArt[id] || otherArt
        : conditionArt[id] || otherArt;

  return (
    <svg className={'shop-suitability-option-illustration art-' + group} viewBox="0 0 120 94" aria-hidden="true">
      <defs>
        <linearGradient id={uniqueGradient} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity=".18" />
          <stop offset="100%" stopColor="currentColor" stopOpacity=".025" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="51" rx="42" ry="34" fill={'url(#' + uniqueGradient + ')'} />
      <g className="shop-suitability-art-lines" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {art}
      </g>
      <circle className="shop-suitability-art-orbit" cx="60" cy="49" r="39" fill="none" stroke="currentColor" strokeOpacity=".13" strokeWidth="1" strokeDasharray="2 5" />
    </svg>
  );
}

const MemoizedOptionIllustration = memo(OptionIllustration);

const ChoiceButton = memo(function ChoiceButton({ active, children, onClick, dir, item, group, index = 0 }) {
  return (
    <button
      type="button"
      className={'shop-suitability-choice glass-btn' + (active ? ' is-selected' : '')}
      aria-pressed={active}
      onClick={onClick}
      dir={dir}
      style={{ '--option-index': index }}
    >
      <span className="shop-suitability-choice-mark" aria-hidden="true">
        <Check size={13} strokeWidth={2.8} />
      </span>
      <span className="shop-suitability-choice-art">
        <MemoizedOptionIllustration id={item?.id || 'other'} group={group || 'other'} />
      </span>
      <span className="shop-suitability-choice-label">{children}</span>
    </button>
  );
}, (previous, next) => (
  previous.active === next.active
  && previous.children === next.children
  && previous.dir === next.dir
  && previous.group === next.group
  && previous.index === next.index
  && previous.item?.id === next.item?.id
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
  const [origin, setOrigin] = useState(null);
  const [questionTransition, setQuestionTransition] = useState('idle');
  const [questionMovement, setQuestionMovement] = useState('forward');
  const [scalpTouched, setScalpTouched] = useState(false);
  const [advanceDelay, setAdvanceDelay] = useState(0);
  const [advanceToken, setAdvanceToken] = useState(0);
  const transitionLockRef = useRef(false);
  const requestSequence = useRef(0);
  const isMountedRef = useRef(false);
  const closingRef = useRef(false);
  const closeTimerRef = useRef(0);
  const expansionTimerRef = useRef(0);
  const expansionFrameRefs = useRef([]);
  const advanceTimerRef = useRef(0);
  const transitionTimerRef = useRef(0);
  const thankYouEnteredAtRef = useRef(0);
  const triggerElementRef = useRef(triggerElement);
  const onCloseRef = useRef(onClose);
  const lenisRef = useRef(lenis);
  const shellRef = useRef(null);
  const experienceScrollRef = useRef(null);
  const restoreFocusOnCloseRef = useRef(false);

  triggerElementRef.current = triggerElement;
  onCloseRef.current = onClose;
  lenisRef.current = lenis;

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

  const transitionToStep = useCallback((nextStep) => {
    if (transitionLockRef.current || nextStep < 0 || nextStep > 5) return;
    transitionLockRef.current = true;
    clearAutoAdvance();
    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    setQuestionMovement(nextStep >= step ? 'forward' : 'backward');
    setAdvanceDelay(0);
    setQuestionTransition('exiting');
    transitionTimerRef.current = window.setTimeout(() => {
      setStep(nextStep);
      setQuestionTransition('entering');
      transitionTimerRef.current = window.setTimeout(() => {
        setQuestionTransition('idle');
        transitionLockRef.current = false;
        transitionTimerRef.current = 0;
      }, 240);
    }, 140);
  }, [clearAutoAdvance, step]);

  const submitQuiz = useCallback(() => {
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
    setErrorCode('');
    setAdvanceDelay(0);
    thankYouEnteredAtRef.current = Date.now();
    setScene('thank-you');
    void runEvaluation(safeProfile);
  }, [profile, runEvaluation]);

  useEffect(() => {
    if (!advanceToken || !advanceDelay || scene !== 'quiz' || questionTransition !== 'idle') return undefined;
    const timer = window.setTimeout(() => {
      if (step === 5) submitQuiz();
      else transitionToStep(step + 1);
    }, advanceDelay);
    return () => window.clearTimeout(timer);
  }, [advanceToken, advanceDelay, scene, questionTransition, step, submitQuiz, transitionToStep]);

  const editAnswers = useCallback(() => {
    clearAutoAdvance();
    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    setStep(0);
    transitionLockRef.current = false;
    setScalpTouched(false);
    setErrorCode('');
    setPhase('quiz');
    requestSequence.current += 1;
    setQuestionMovement('forward');
    setQuestionTransition('entering');
    setScene('quiz');
    transitionTimerRef.current = window.setTimeout(() => {
      setQuestionTransition('idle');
      transitionTimerRef.current = 0;
    }, 560);
  }, [clearAutoAdvance]);

  const closeExperience = useCallback((notifyParent = true) => {
    if (closingRef.current) return;
    if (!isMountedRef.current) {
      if (notifyParent) onCloseRef.current?.();
      return;
    }
    closingRef.current = true;
    requestSequence.current += 1;
    clearAutoAdvance();
    if (expansionTimerRef.current) {
      window.clearTimeout(expansionTimerRef.current);
      expansionTimerRef.current = 0;
    }
    expansionFrameRefs.current.forEach((frame) => window.cancelAnimationFrame(frame));
    expansionFrameRefs.current = [];
    if (transitionTimerRef.current) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = 0;
    }
    setAdvanceDelay(0);
    setIsExpanded(false);
    transitionLockRef.current = false;
    setScene('closing');
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      isMountedRef.current = false;
      setIsMounted(false);
      setScene('closed');
      closingRef.current = false;
      restoreFocusOnCloseRef.current = true;
      if (notifyParent) onCloseRef.current?.();
      closeTimerRef.current = 0;
    }, reducedMotion ? 0 : 900);
  }, [clearAutoAdvance]);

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
    isMountedRef.current = true;
    setIsMounted(true);
    setIsExpanded(false);
    setScene('expanding');
    setQuestionTransition('idle');
    setAdvanceDelay(0);
    setStep(0);
    setScalpTouched(false);

    const savedProfile = readSavedProfile();
    let landingScene = 'welcome';
    if (savedProfile) {
      setProfile(savedProfile);
      setPhase('loading');
      setResult(null);
      setErrorCode('');
      landingScene = 'thank-you';
      void runEvaluation(savedProfile);
    } else {
      setProfile(EMPTY_PROFILE);
      setResult(null);
      setErrorCode('');
      setPhase('quiz');
    }

    clearAutoAdvance();
    if (transitionTimerRef.current) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = 0;
    }
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const firstFrame = window.requestAnimationFrame(() => {
      const secondFrame = window.requestAnimationFrame(() => setIsExpanded(true));
      expansionFrameRefs.current.push(secondFrame);
    });
    expansionFrameRefs.current.push(firstFrame);
    expansionTimerRef.current = window.setTimeout(() => {
      setScene(landingScene);
      expansionTimerRef.current = 0;
    }, reducedMotion ? 0 : 860);

    return () => {
      requestSequence.current += 1;
      expansionFrameRefs.current.forEach((frame) => window.cancelAnimationFrame(frame));
      expansionFrameRefs.current = [];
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
  }, [open, mode, productId, runEvaluation, triggerElement, portalTarget, closeExperience, clearAutoAdvance]);

  useLayoutEffect(() => {
    if (!pageRoot) return;
    if (isMounted) {
      pageRoot.classList.add('is-suitability-active');
      document.body.classList.add('wathiq-suitability-active');
      return;
    }

    pageRoot.classList.remove('is-suitability-active');
    document.body.classList.remove('wathiq-suitability-active');
  }, [isMounted, pageRoot]);

  useLayoutEffect(() => {
    if (isMounted || !restoreFocusOnCloseRef.current) return;
    restoreFocusOnCloseRef.current = false;
    const trigger = triggerElementRef.current;
    if (trigger?.isConnected) trigger.focus({ preventScroll: true });
  }, [isMounted, pageRoot]);

  useEffect(() => {
    if (!isMounted) return undefined;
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
  }, [isMounted, closeExperience]);

  useLayoutEffect(() => {
    if (experienceScrollRef.current) experienceScrollRef.current.scrollTop = 0;
  }, [scene, step]);

  useEffect(() => {
    if (scene !== 'welcome') return undefined;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => setScene('quiz'), reducedMotion ? 950 : 2380);
    return () => window.clearTimeout(timer);
  }, [scene]);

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

  const getErrorMessage = () => {
    if (errorCode === 'SHOP_PRODUCT_NOT_FOUND') return copy.productMissing;
    if (errorCode === 'SHOP_PRODUCT_INCI_MISSING_OR_INCOMPLETE') return copy.noInci;
    if (errorCode === 'SHOP_PRODUCT_TYPE_MISSING' || errorCode === 'SHOP_PRODUCT_TYPE_UNSUPPORTED') {
      return copy.invalidType;
    }
    if (errorCode === 'SKIN_TYPE_REQUIRED') return copy.skinRequired;
    return copy.networkError;
  };

  const renderConditionGroup = (items, title, group) => (
    <section className="shop-suitability-group">
      <h3>{title}</h3>
      <div className="shop-suitability-options">
        {items.map((item, index) => (
          <ChoiceButton
            key={item.id}
            item={item}
            group={group}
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
          item={{ id: 'unknown_concerns_' + group }}
          group="other"
          index={items.length}
          active={false}
          onClick={() => {
            setProfile((current) => ({
              ...current,
              conditions: current.conditions.filter((id) => !items.some((item) => item.id === id)),
            }));
            scheduleAutoAdvance(320);
          }}
          dir={dir}
        >
          {copy.dontKnow}
        </ChoiceButton>
        <ChoiceButton
          item={{ id: 'no_concerns_' + group }}
          group="other"
          index={items.length + 1}
          active={false}
          onClick={() => {
            setProfile((current) => ({
              ...current,
              conditions: current.conditions.filter((id) => !items.some((item) => item.id === id)),
            }));
            scheduleAutoAdvance(320);
          }}
          dir={dir}
        >
          {copy.none}
        </ChoiceButton>
      </div>
    </section>
  );

  const renderQuiz = () => {
    const questionCount = 6;
    return (
      <div className="shop-suitability-quiz" dir={dir}>
        <div className="shop-suitability-progress" style={{ '--question-count': questionCount }} aria-label={copy.progress + ' ' + (step + 1) + ' / ' + questionCount}>
          {Array.from({ length: questionCount }, (_, index) => <span key={index} className={index <= step ? 'is-active' : ''} />)}
        </div>
        <div key={step} className={'shop-suitability-question-scene' + (questionTransition === 'exiting' ? ' is-exiting' : questionTransition === 'entering' ? ' is-entering' : '')}
          aria-hidden={questionTransition === 'exiting'}
          data-direction={dir} data-movement={questionMovement}>
          {step === 0 ? <div className="shop-suitability-step">
            <div className="shop-suitability-question"><h2><RevealText text={copy.stepSkin} /></h2><p>{copy.skinHelp}</p></div>
            <div
              className="shop-suitability-options shop-suitability-options--skin"
            >
              {SKIN_TYPES.map((item,index)=><ChoiceButton key={item.id} item={item} group="skin" index={index} active={profile.skinType===item.id}
                onClick={()=>{updateProfile('skinType',item.id);setErrorCode('');transitionToStep(1);}} dir={dir}>{localLabel(item,lang)}</ChoiceButton>)}
            </div>
          </div> : null}
          {step === 1 ? <div className="shop-suitability-step">
            <div className="shop-suitability-question"><h2><RevealText text={copy.stepScalp} /></h2><p>{copy.scalpHelp} · {copy.optional}</p></div>
            <div
              className="shop-suitability-options shop-suitability-options--scalp"
            >
              {SCALP_TYPES.map((item,index)=><ChoiceButton key={item.id} item={item} group="scalp" index={index} active={profile.scalpType===item.id}
                onClick={()=>{updateProfile('scalpType',item.id);transitionToStep(2);}} dir={dir}>{localLabel(item,lang)}</ChoiceButton>)}
              <ChoiceButton item={{id:'unknown_scalp'}} group="other" index={SCALP_TYPES.length}
                active={false}
                onClick={()=>{updateProfile('scalpType',null);transitionToStep(2);}} dir={dir}>{copy.dontKnow}</ChoiceButton>
              <ChoiceButton item={{id:'no_scalp'}} group="other" index={SCALP_TYPES.length+1}
                active={false}
                onClick={()=>{updateProfile('scalpType',null);transitionToStep(2);}} dir={dir}>{copy.none}</ChoiceButton>
            </div>
          </div> : null}
          {step === 2 ? <div className="shop-suitability-step">
            <div className="shop-suitability-question"><h2><RevealText text={copy.stepSkinConcerns} /></h2><p>{copy.optional}</p></div>
            {renderConditionGroup(conditionGroups.skin,copy.concernsSkin,'skin')}
          </div> : null}
          {step === 3 ? <div className="shop-suitability-step">
            <div className="shop-suitability-question"><h2><RevealText text={copy.stepScalpConcerns} /></h2><p>{copy.optional}</p></div>
            {renderConditionGroup(conditionGroups.scalp,copy.concernsScalp,'scalp')}
          </div> : null}
          {step === 4 ? <div className="shop-suitability-step">
            <div className="shop-suitability-question"><h2><RevealText text={copy.stepOtherConcerns} /></h2><p>{copy.optional}</p></div>
            {renderConditionGroup(conditionGroups.other,copy.concernsOther,'other')}
          </div> : null}
          {step === 5 ? <div className="shop-suitability-step">
            <div className="shop-suitability-question"><h2><RevealText text={copy.stepAllergies} /></h2><p>{copy.allergyHelp} · {copy.optional}</p></div>
            <div className="shop-suitability-options shop-suitability-options--allergies">
              {ALLERGIES.map((item,index)=><ChoiceButton key={item.id} item={item} group="allergy" index={index} active={profile.allergies.includes(item.id)}
                onClick={() => {
                  toggleArrayValue('allergies', item.id);
                  scheduleAutoAdvance();
                }} dir={dir}>{localLabel(item,lang)}</ChoiceButton>)}
              <ChoiceButton item={{ id: 'unknown_allergies' }} group="other" index={ALLERGIES.length}
                active={false}
                onClick={() => {
                  setProfile((current) => ({ ...current, allergies: [] }));
                  scheduleAutoAdvance(320);
                }} dir={dir}>{copy.dontKnow}</ChoiceButton>
              <ChoiceButton item={{ id: 'no_allergies' }} group="other" index={ALLERGIES.length + 1}
                active={false}
                onClick={() => {
                  setProfile((current) => ({ ...current, allergies: [] }));
                  scheduleAutoAdvance(320);
                }} dir={dir}>{copy.none}</ChoiceButton>
            </div>
          </div> : null}
        </div>
        <p className="shop-suitability-privacy">{copy.privacy}</p>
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
        <button type="button" onClick={editAnswers}>{copy.edit}</button>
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
      <div className="shop-suitability-result-actions">
        <button type="button" onClick={editAnswers}>{copy.edit}</button>
      </div>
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

  if (!isMounted || typeof document === 'undefined' || !portalTarget || !pageRoot) return null;

  const experience = (
    <div className="shop-suitability-experience-portal" dir={dir}>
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
            <div className="shop-suitability-experience-brand" aria-label="Wathiq">
              <img src="/wathiq-logo.png" alt="" />
              <span>WATHIQ</span>
            </div>
          </div>

          <div ref={experienceScrollRef} className="shop-suitability-experience-scroll" data-lenis-prevent>
            {(scene === 'welcome' || scene === 'quiz') ? (
              <div className="shop-suitability-scene-stack">
                <section
                  className={'shop-suitability-welcome' + (scene === 'welcome' ? ' is-active' : ' is-leaving')}
                  aria-hidden={scene !== 'welcome'}
                >
                  <div className="shop-suitability-welcome-symbol">
                    <img src="/wathiq-logo.png" alt="" />
                  </div>
                  <h1><RevealText text={introText} /></h1>
                </section>
                <section
                  className={'shop-suitability-question-panel' + (scene === 'quiz' ? ' is-active' : ' is-prepared')}
                  aria-hidden={scene !== 'quiz'}
                >
                  {renderQuiz()}
                </section>
              </div>
            ) : null}

            {scene === 'thank-you' ? (
              <section className="shop-suitability-thank-you" dir={dir} aria-live="polite">
                <h1><RevealText text={copy.thankYou} /></h1>
                <p>{mode === 'single' ? copy.loading : copy.loadingBulk}</p>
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
              </section>
            ) : null}

            {scene === 'results' ? renderResultScene() : null}
            {scene === 'error' ? renderError() : null}
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(experience, portalTarget);
}
