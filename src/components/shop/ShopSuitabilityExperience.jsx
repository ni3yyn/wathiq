import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { createPortal } from 'react-dom';
import './ShopSuitabilityExperience.css';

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
    completionTitle: 'أحسنتِ!',
    completionSubtitle: 'اكتملت اختياراتك، نجهّز لك النتيجة الآن.',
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
  ];
  return Math.ceil((optionCounts[step] || 1) / 2);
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

const BrandIdentity = memo(function BrandIdentity({ scene, welcomeLogoRef, flightStartRef }) {
  const topbarLogoRef = useRef(null);
  const brandRef = useRef(null);
  const flightRef = useRef(null);

  const clearFlight = useCallback(() => {
    flightRef.current?.classList.remove('is-active');
    welcomeLogoRef.current?.parentElement?.classList.remove('is-logo-in-flight');
    brandRef.current?.classList.remove('is-hidden');
  }, [welcomeLogoRef]);

  const startFlight = useCallback(() => {
    const source = welcomeLogoRef.current;
    const target = topbarLogoRef.current;
    const flight = flightRef.current;
    if (!source || !target || !flight) {
      brandRef.current?.classList.remove('is-hidden');
      return;
    }

    const from = source.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    if (!from.width || !to.width) {
      brandRef.current?.classList.remove('is-hidden');
      return;
    }

    source.parentElement?.classList.add('is-logo-in-flight');
    brandRef.current?.classList.add('is-hidden');

    flight.style.top = from.top + 'px';
    flight.style.left = from.left + 'px';
    flight.style.width = from.width + 'px';
    flight.style.height = from.height + 'px';
    flight.style.setProperty('--brand-flight-x', ((to.left + to.width / 2) - (from.left + from.width / 2)) + 'px');
    flight.style.setProperty('--brand-flight-y', ((to.top + to.height / 2) - (from.top + from.height / 2)) + 'px');
    flight.style.setProperty('--brand-flight-scale', String(to.width / from.width));

    flight.classList.remove('is-active');
    void flight.offsetWidth;
    flight.classList.add('is-active');
  }, [welcomeLogoRef]);

  useEffect(() => {
    flightStartRef.current = startFlight;
    const flight = flightRef.current;
    const handleAnimationEnd = (event) => {
      if (event.target !== flight || event.animationName !== 'suitability-brand-logo-flight') return;
      clearFlight();
    };
    flight?.addEventListener('animationend', handleAnimationEnd);

    return () => {
      flight?.removeEventListener('animationend', handleAnimationEnd);
      if (flightStartRef.current === startFlight) flightStartRef.current = null;
      flight?.classList.remove('is-active');
      welcomeLogoRef.current?.parentElement?.classList.remove('is-logo-in-flight');
    };
  }, [clearFlight, flightStartRef, startFlight, welcomeLogoRef]);

  useEffect(() => {
    if (scene === 'expanding' || scene === 'welcome') {
      brandRef.current?.classList.add('is-hidden');
      return;
    }

    if (scene === 'thank-you' || scene === 'results' || scene === 'error' || scene === 'closing' || scene === 'closed') {
      clearFlight();
    }
    // "quiz" and "completing" leave the flight-controlled visibility untouched.
  }, [scene, clearFlight]);

  return (
    <>
      <div ref={brandRef} className="shop-suitability-experience-brand is-hidden" aria-label="وثيق">
        <img ref={topbarLogoRef} src="/wathiq-logo.png" alt="" />
        <span className="shop-suitability-experience-brand-word" dir="rtl">وثيق</span>
      </div>
      <div ref={flightRef} className="shop-suitability-brand-flight" aria-hidden="true">
        <img src="/wathiq-logo.png" alt="" />
      </div>
    </>
  );
});

// Keep the question header isolated from unrelated parent updates (such as the brand flight).
const QuestionRoll = memo(function QuestionRoll({ text, description, transition }) {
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
});

const ChoiceButton = memo(function ChoiceButton({ active, children, onClick, dir, index = 0, multiple = false, fullRow = false }) {
  return (
    <div
      className={'shop-suitability-option-motion' + (fullRow ? ' is-full-row' : '')}
      style={{ '--option-row': Math.floor(index / 2), '--option-index': index }}
    >
      <button
        type="button"
        className={'shop-suitability-choice' + (active ? ' is-selected' : '') + (multiple ? ' is-multi-select' : '') + (fullRow ? ' is-full-row' : '')}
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
  && previous.onClick === next.onClick
  && previous.children === next.children
  && previous.dir === next.dir
  && previous.index === next.index
  && previous.multiple === next.multiple
  && previous.fullRow === next.fullRow
));

const QuizContent = memo(function QuizContent({
  copy,
  dir,
  lang,
  profile,
  step,
  questionTransition,
  questionMovement,
  scalpTouched,
  onUpdateProfile,
  onToggleArrayValue,
  onTransitionToStep,
  onScheduleAutoAdvance,
  onClearAutoAdvance,
  onSetScalpTouched,
  onSetErrorCode,
  onSetProfile,
  onSubmitQuiz,
}) {
  const questionTitles = [
    copy.stepSkin,
    copy.stepScalp,
    copy.stepSkinConcerns,
    copy.stepScalpConcerns,
    copy.stepOtherConcerns,
    copy.stepAllergies,
  ];
  const questionDescriptions = [
    copy.skinHelp,
    copy.scalpHelp + ' · ' + copy.optional,
    copy.optional,
    copy.optional,
    copy.optional,
    copy.allergyHelp + ' · ' + copy.optional,
  ];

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
      <div className="shop-suitability-result-actions">
        <button type="button" onClick={restartExperience}>{copy.restart}</button>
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
    <div className={'shop-suitability-experience-portal' + (isEntryWiping ? ' is-entry-wiping' : '')} dir={dir}>
      {isEntryWiping ? (
        <div
          className="shop-suitability-entry-wipe"
          aria-hidden="true"
          style={origin ? {
            '--wipe-origin-x': (origin.left + origin.width / 2) + 'px',
            '--wipe-origin-y': (origin.top + origin.height / 2) + 'px',
            '--wipe-duration': '1040ms',
          } : undefined}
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
            <BrandIdentity scene={scene} welcomeLogoRef={welcomeLogoRef} flightStartRef={brandFlightStartRef} />
          </div>

          <div ref={experienceScrollRef} className="shop-suitability-experience-scroll" data-lenis-prevent>
            {(scene === 'welcome' || scene === 'quiz' || scene === 'completing' || scene === 'thank-you') ? (
              <div className="shop-suitability-scene-stack">
                <section
                  className={'shop-suitability-welcome' + (scene === 'welcome' ? ' is-active' : ' is-leaving')}
                  aria-hidden={scene !== 'welcome'}
                >
                  <div className="shop-suitability-welcome-symbol">
                    <img ref={welcomeLogoRef} src="/wathiq-logo.png" alt="" />
                  </div>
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
                  <QuizContent
                    copy={copy}
                    dir={dir}
                    lang={lang}
                    profile={profile}
                    step={step}
                    questionTransition={questionTransition}
                    questionMovement={questionMovement}
                    scalpTouched={scalpTouched}
                    onUpdateProfile={updateProfile}
                    onToggleArrayValue={toggleArrayValue}
                    onTransitionToStep={transitionToStep}
                    onScheduleAutoAdvance={scheduleAutoAdvance}
                    onClearAutoAdvance={clearAutoAdvance}
                    onSetScalpTouched={setScalpTouched}
                    onSetErrorCode={setErrorCode}
                    onSetProfile={setProfile}
                    onSubmitQuiz={submitQuiz}
                  />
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
      </div>
    </div>
  );

  return createPortal(experience, portalTarget);
}
