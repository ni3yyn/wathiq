import { getShopProductType, resolveShopProductType } from './shopCatalog';

export const SHOP_COPY = {
  ar: {
    eyebrow: "اختيارات وثيق", title: "منتجات تستحق عنايتك",
    description: "تصفّحي مجموعة العناية واختاري ما يناسبك. تفاصيل كل منتج وسعره موضّحة قبل الطلب.",
    cart: "سلتك", search: "ابحثي عن منتج أو علامة تجارية", all: "الكل",
    filters: "تصفية المنتجات", filtersEyebrow: "اختاري ما يناسبك", filtersDescription: "رتّبي المجموعة حسب التصنيف والسعر والتوفر.",
    categories: "التصنيفات", priceRange: "نطاق السعر", minimumPrice: "أقل سعر", maximumPrice: "أعلى سعر",
    specialPicks: "خيارات إضافية", featuredOnly: "المنتجات المميزة", featuredDescription: "اختيارات وثيق المميزة",
    discountedOnly: "التخفيضات", discountedDescription: "منتجات بسعر مخفّض",
    inStockOnly: "المتوفر حالياً", inStockDescription: "المنتجات المتاحة للطلب",
    clearFilters: "مسح الفلاتر", filterShowResults: "عرض {count} منتج",
    details: "التفاصيل", detailEyebrow: "تفاصيل المنتج", backToShop: "العودة إلى المتجر",
    inciList: "قائمة المكوّنات (INCI)", tips: "نصائح الاستخدام",
    tipsRoutine: "ترتيب الاستخدام", tipsOrder: "اتبعي الخطوات بالترتيب", applicationTime: "وقت التطبيق",
    availability: "التوفر", available: "متوفر", productCode: "رمز المنتج", quantity: "الكمية",
    relatedProducts: "قد يعجبك أيضاً", productNotFound: "هذا المنتج غير متاح",
    productNotFoundDescription: "ربما تمت إزالته أو لم يعد معروضاً.",
    noDescription: "لا تتوفر تفاصيل إضافية لهذا المنتج حالياً.",
    add: "أضيفي للسلة", added: "أُضيف إلى السلة", buyNow: "اشتري الآن", unavailable: "غير متوفر حالياً",
    noProducts: "لا توجد منتجات معروضة حالياً", noProductsDescription: "نعمل على تحديث المجموعة. عودي قريباً لاكتشاف المنتجات الجديدة.",
    noResults: "لم نعثر على منتجات مطابقة", noResultsDescription: "جرّبي كلمة بحث أخرى أو اختاري تصنيفاً مختلفاً.",
    loading: "نحضّر المجموعة لكِ", loadError: "تعذّر تحميل المنتجات",
    loadErrorDescription: "تحققي من اتصالك بالإنترنت ثم حاولي مجدداً.", retry: "إعادة المحاولة",
    products: "منتج", cartEmpty: "سلتك فارغة", cartEmptyDescription: "اختاري منتجاً من المجموعة وسنحتفظ به هنا.",
    continueShopping: "متابعة التصفح", remove: "إزالة", decrease: "تقليل الكمية", increase: "زيادة الكمية",
    subtotal: "مجموع المنتجات", deliveryFee: "تكلفة التوصيل", deliveryNote: "تُؤكَّد تكلفة التوصيل وطريقته معك قبل تثبيت الطلب.",
    checkout: "متابعة إلى بيانات الطلب", checkoutTitle: "بيانات التوصيل",
    checkoutDescription: "أدخلي معلومات التواصل والعنوان حتى نتمكن من تأكيد طلبك.",
    fullName: "الاسم الكامل", phone: "رقم الهاتف", wilaya: "الولاية", commune: "البلدية",
    selectWilaya: "ابحثي عن الولاية", selectCommune: "ابحثي عن البلدية",
    selectWilayaFirst: "اختاري الولاية أولاً", loadingLocations: "جارٍ تحميل الولايات والبلديات…",
    noLocationResults: "لا توجد نتائج مطابقة", locationsLoadError: "تعذّر تحميل قائمة الولايات والبلديات.",
    address: "العنوان بالتفصيل", addressOptional: "العنوان بالتفصيل (اختياري للاستلام من المكتب)",
    homeDelivery: "توصيل إلى المنزل", officePickup: "استلام من مكتب التوصيل", homeDeliveryShort: "للمنزل", officePickupShort: "مكتب الاستلام", deliveryMethod: "طريقة الاستلام",
    deliveryUnavailable: "لا يوجد توصيل",
    notes: "ملاحظة إضافية (اختياري)", notesPlaceholder: "أي تفاصيل تساعدنا في تجهيز طلبك",
    placeOrder: "تأكيد إرسال الطلب", reviewFields: "راجعي البيانات", validationSummary: "تحققي من الحقول المحددة قبل إرسال طلبك.",
    backToCart: "العودة إلى السلة", required: "هذا الحقل مطلوب.",
    invalidPhone: "أدخلي رقم هاتف جزائري صحيحاً.", addressRequired: "أدخلي عنوان التوصيل.",
    sending: "جارٍ إرسال الطلب…", orderError: "لم نتمكن من إرسال الطلب. حاولي مجدداً.",
    successTitle: "وصلنا طلبك", successDescription: "شكراً لثقتك بوثيق. تم تسجيل طلبك وسنتواصل معك لتأكيد المنتجات والتوصيل.",
    orderNumber: "رقم الطلب", confirmationNote: "لم يتم تحصيل أي مبلغ الآن. سيتم تأكيد السعر النهائي وتكلفة التوصيل معك.",
    close: "العودة إلى المتجر", addedNotice: "تمت إضافة المنتج إلى سلتك.", removedNotice: "أزلنا المنتج من سلتك.",
    categoryFallback: "العناية", featured: "اختيار مميز", item: "منتج", items: "منتجات",
    stockLimit: "وصلتِ إلى الكمية المتاحة لهذا المنتج."
  },
  en: {
    eyebrow: "WATHIQ SELECTION", title: "Care worth choosing",
    description: "Explore the care collection and choose what suits you. Product details and prices are shown before you place an order.",
    cart: "Your bag", search: "Search products or brands", all: "All",
    filters: "Filter products", filtersEyebrow: "REFINE YOUR SELECTION", filtersDescription: "Narrow the collection by category, price and availability.",
    categories: "Categories", priceRange: "Price range", minimumPrice: "Minimum", maximumPrice: "Maximum",
    specialPicks: "More to explore", featuredOnly: "Featured picks", featuredDescription: "Selected by Wathiq",
    discountedOnly: "On sale", discountedDescription: "Products with a reduced price",
    inStockOnly: "In stock", inStockDescription: "Available to order now",
    clearFilters: "Clear filters", filterShowResults: "Show {count} results",
    details: "View details", detailEyebrow: "PRODUCT DETAILS", backToShop: "Back to shop",
    inciList: "INCI list", tips: "Usage tips",
    tipsRoutine: "Application order", tipsOrder: "Follow the steps in order", applicationTime: "When to apply",
    availability: "Availability", available: "Available", productCode: "Product code", quantity: "Quantity",
    relatedProducts: "You may also like", productNotFound: "This product is unavailable",
    productNotFoundDescription: "It may have been removed or is no longer listed.",
    noDescription: "There are no additional details for this product yet.",
    add: "Add to bag", added: "Added to bag", buyNow: "Buy now", unavailable: "Currently unavailable",
    noProducts: "No products are listed yet", noProductsDescription: "We’re refreshing the collection. Check back soon for new arrivals.",
    noResults: "No matching products", noResultsDescription: "Try another search or choose a different category.",
    loading: "Preparing the collection", loadError: "We couldn’t load the products",
    loadErrorDescription: "Check your connection and try again.", retry: "Try again",
    products: "products", cartEmpty: "Your bag is empty", cartEmptyDescription: "Choose something from the collection and it will appear here.",
    continueShopping: "Continue browsing", remove: "Remove", decrease: "Decrease quantity", increase: "Increase quantity",
    subtotal: "Items subtotal", deliveryFee: "Delivery fee", deliveryNote: "Delivery method and cost will be confirmed with you before the order is finalised.",
    checkout: "Continue to delivery details", checkoutTitle: "Delivery details",
    checkoutDescription: "Share your contact details and address so we can confirm your order.",
    fullName: "Full name", phone: "Phone number", wilaya: "Wilaya", commune: "Commune",
    selectWilaya: "Search wilayas", selectCommune: "Search communes",
    selectWilayaFirst: "Choose a wilaya first", loadingLocations: "Loading wilayas and communes…",
    noLocationResults: "No matching locations", locationsLoadError: "The location list could not be loaded.",
    address: "Full address", addressOptional: "Full address (optional for office pickup)",
    homeDelivery: "Home delivery", officePickup: "Delivery office pickup", homeDeliveryShort: "Home", officePickupShort: "Pickup point", deliveryMethod: "Delivery method",
    deliveryUnavailable: "No delivery is available for this wilaya.",
    notes: "Additional note (optional)", notesPlaceholder: "Anything that will help us prepare your order",
    placeOrder: "Send order request", reviewFields: "Review details", validationSummary: "Check the highlighted fields before sending your request.",
    backToCart: "Back to bag", required: "This field is required.",
    invalidPhone: "Enter a valid Algerian mobile number.", addressRequired: "Enter your delivery address.",
    sending: "Sending your request…", orderError: "We couldn’t send your request. Please try again.",
    successTitle: "Your request is with us", successDescription: "Thank you for choosing Wathiq. Your request is recorded; we’ll contact you to confirm the products and delivery.",
    orderNumber: "Order reference", confirmationNote: "No payment has been collected. We’ll confirm the final price and delivery cost with you.",
    close: "Back to the shop", addedNotice: "The product was added to your bag.", removedNotice: "The product was removed from your bag.",
    categoryFallback: "Care", featured: "Selected", item: "item", items: "items",
    stockLimit: "You’ve reached the available quantity for this product."
  },
  fr: {
    eyebrow: "SÉLECTION WATHIQ", title: "Des soins qui méritent votre attention",
    description: "Découvrez notre sélection de soins. Les détails et les prix de chaque produit sont affichés avant la commande.",
    cart: "Mon panier", search: "Rechercher un produit ou une marque", all: "Tout",
    filters: "Filtrer les produits", filtersEyebrow: "AFFINER VOTRE SÉLECTION", filtersDescription: "Affinez la sélection par catégorie, prix et disponibilité.",
    categories: "Catégories", priceRange: "Fourchette de prix", minimumPrice: "Minimum", maximumPrice: "Maximum",
    specialPicks: "Autres critères", featuredOnly: "Sélection Wathiq", featuredDescription: "Les choix mis en avant",
    discountedOnly: "Promotions", discountedDescription: "Produits à prix réduit",
    inStockOnly: "Disponibles", inStockDescription: "Produits disponibles à la commande",
    clearFilters: "Effacer les filtres", filterShowResults: "Afficher {count} résultats",
    details: "Voir les détails", detailEyebrow: "DÉTAILS DU PRODUIT", backToShop: "Retour à la boutique",
    inciList: "Liste INCI", tips: "Conseils d’utilisation",
    tipsRoutine: "Ordre d’application", tipsOrder: "Suivez les étapes dans l’ordre", applicationTime: "Moment d’application",
    availability: "Disponibilité", available: "Disponible", productCode: "Référence", quantity: "Quantité",
    relatedProducts: "Vous aimerez aussi", productNotFound: "Ce produit est indisponible",
    productNotFoundDescription: "Il a peut-être été retiré ou n'est plus proposé.",
    noDescription: "Aucun détail supplémentaire n'est disponible pour ce produit.",
    add: "Ajouter au panier", added: "Ajouté au panier", buyNow: "Acheter maintenant", unavailable: "Indisponible pour le moment",
    noProducts: "Aucun produit n’est disponible pour le moment", noProductsDescription: "Notre sélection est en cours de mise à jour. Revenez bientôt.",
    noResults: "Aucun produit correspondant", noResultsDescription: "Essayez une autre recherche ou une autre catégorie.",
    loading: "Préparation de la sélection", loadError: "Impossible de charger les produits",
    loadErrorDescription: "Vérifiez votre connexion puis réessayez.", retry: "Réessayer",
    products: "produits", cartEmpty: "Votre panier est vide", cartEmptyDescription: "Choisissez un produit dans la sélection pour le retrouver ici.",
    continueShopping: "Continuer la visite", remove: "Retirer", decrease: "Diminuer la quantité", increase: "Augmenter la quantité",
    subtotal: "Sous-total des produits", deliveryFee: "Frais de livraison", deliveryNote: "Le mode et le coût de livraison seront confirmés avec vous avant validation.",
    checkout: "Continuer vers la livraison", checkoutTitle: "Coordonnées de livraison",
    checkoutDescription: "Indiquez vos coordonnées et votre adresse afin de confirmer la commande.",
    fullName: "Nom complet", phone: "Numéro de téléphone", wilaya: "Wilaya", commune: "Commune",
    selectWilaya: "Rechercher une wilaya", selectCommune: "Rechercher une commune",
    selectWilayaFirst: "Choisissez d'abord une wilaya", loadingLocations: "Chargement des wilayas et communes…",
    noLocationResults: "Aucun lieu correspondant", locationsLoadError: "La liste des lieux n'a pas pu être chargée.",
    address: "Adresse complète", addressOptional: "Adresse complète (facultative pour un retrait au bureau)",
    homeDelivery: "Livraison à domicile", officePickup: "Retrait au bureau de livraison", homeDeliveryShort: "À domicile", officePickupShort: "Au bureau", deliveryMethod: "Mode de réception",
    deliveryUnavailable: "Aucune livraison n’est disponible pour cette wilaya.",
    notes: "Note supplémentaire (facultatif)", notesPlaceholder: "Toute précision utile à la préparation de votre commande",
    placeOrder: "Envoyer la demande", reviewFields: "Vérifier les champs", validationSummary: "Vérifiez les champs signalés avant d’envoyer votre demande.",
    backToCart: "Retour au panier", required: "Ce champ est obligatoire.",
    invalidPhone: "Saisissez un numéro mobile algérien valide.", addressRequired: "Saisissez votre adresse de livraison.",
    sending: "Envoi de votre demande…", orderError: "Votre demande n’a pas pu être envoyée. Réessayez.",
    successTitle: "Votre demande est enregistrée", successDescription: "Merci de faire confiance à Wathiq. Nous vous contacterons pour confirmer les produits et la livraison.",
    orderNumber: "Référence de commande", confirmationNote: "Aucun paiement n’a été effectué. Le prix final et les frais de livraison seront confirmés avec vous.",
    close: "Retour à la boutique", addedNotice: "Le produit a été ajouté à votre panier.", removedNotice: "Le produit a été retiré de votre panier.",
    categoryFallback: "Soin", featured: "Sélection", item: "article", items: "articles",
    stockLimit: "La quantité disponible pour ce produit est atteinte."
  }
};

export const getShopCopy = (lang) => SHOP_COPY[lang] || SHOP_COPY.ar;

export const optimizeShopImageUrl = (value, width = 800) => {
  const url = String(value || '').trim();
  if (!url || !/^https:\/\//i.test(url)) return url;
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== 'res.cloudinary.com' || !parsed.pathname.includes('/image/upload/')) return url;
    if (/\/upload\/(?:[^/]*,|s--[^/]+--\/)/.test(parsed.pathname)) return url;
    parsed.pathname = parsed.pathname.replace('/image/upload/', '/image/upload/f_auto,q_auto,w_' + width + ',c_limit/');
    return parsed.toString();
  } catch {
    return url;
  }
};

const textValue = (value) => typeof value === 'string' ? value.trim() : '';

export const localizedText = (value, lang, fallback = '') => {
  if (typeof value === 'string') return value.trim();
  if (value && typeof value === 'object') {
    return textValue(value[lang]) || textValue(value.ar) || textValue(value.en) || textValue(value.fr) || fallback;
  }
  return fallback;
};

export const normalizeShopTipsSteps = (value) => {
  const source = Array.isArray(value)
    ? value
    : value && typeof value === 'object' && Array.isArray(value.steps)
      ? value.steps
      : null;

  if (source) {
    return source.slice(0, 20).map((entry) => {
      const step = typeof entry === 'string' ? { description: entry } : (entry || {});
      return {
        title: String(step.title || step.heading || '').trim(),
        description: String(step.description || step.instruction || step.text || '').trim(),
        applyTime: String(step.applyTime || step.timing || step.time || '').trim(),
      };
    }).filter((step) => step.title || step.description || step.applyTime);
  }

  const legacyText = String(value ?? '').trim();
  if (!legacyText) return [];

  // Legacy text is kept intact, but each non-empty line becomes a numbered step.
  return legacyText.split(/\r?\n+/).map((line) => line.trim()).filter(Boolean).slice(0, 20).map((line) => ({
    title: '',
    description: line.replace(/^\s*(?:[-*•‣▪◦]|\d+[.)、])\s*/u, ''),
    applyTime: '',
  })).filter((step) => step.description);
};

export const localizedShopTips = (value, lang = 'ar') => {
  if (value && typeof value === 'object' && !Array.isArray(value) && !Array.isArray(value.steps)) {
    const candidates = [value[lang], value.ar, value.en, value.fr];
    const localized = candidates.find((candidate) => {
      if (Array.isArray(candidate)) return candidate.length > 0;
      if (candidate && typeof candidate === 'object' && Array.isArray(candidate.steps)) return candidate.steps.length > 0;
      return Boolean(String(candidate ?? '').trim());
    });
    return normalizeShopTipsSteps(localized ?? '');
  }
  return normalizeShopTipsSteps(value);
};

const numericValue = (value) => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim()) {
    const parsed = Number(value.replace(/[\s,٬]/g, ''));
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};

export const normalizeShopProduct = (id, raw = {}, lang = 'ar') => {
  const source = raw.category;
  const rawCategoryId = typeof source === 'string'
    ? source.trim().toLowerCase()
    : textValue(source?.slug || source?.id || source?.key).toLowerCase();
  const categoryId = resolveShopProductType(rawCategoryId || 'personal-care');
  const name = localizedText(raw.name || raw.title, lang,
    textValue(raw.nameAr || raw.titleAr || raw.nameEn || raw.titleEn));
  const price = numericValue(raw.price ?? raw.priceDzd ?? raw.price_da);
  const imageUrl = optimizeShopImageUrl(
    textValue(raw.imageUrl || raw.image || raw.thumbnailUrl || raw.photoUrl),
    800
  );
  const stock = numericValue(raw.stock ?? raw.quantityAvailable);
  // Product category labels always come from the fixed taxonomy.
  // Ignore legacy free-text labels so old products cannot create inconsistent storefront categories.
  const categoryLabel = getShopProductType(categoryId).label[lang]
    || getShopProductType(categoryId).label.ar;
  const description = localizedText(raw.description || raw.shortDescription, lang,
    textValue(raw.descriptionAr || raw.descriptionEn || raw.descriptionFr));

  // Only publish products with a real HTTPS image and a positive, usable price.
  // Supabase maps missing prices to 0, so zero must be treated as missing here.
  if (!id || !name || !/^https:\/\//i.test(imageUrl) || price === null || price <= 0) return null;

  return {
    id,
    name,
    description,
    inciList: localizedText(raw.inciList || raw.inci_list, lang),
    tips: localizedShopTips(raw.tips, lang),
    brand: textValue(raw.brand || raw.brandName),
    categoryId,
    categoryLabel: categoryLabel || 'Care',
    imageUrl,
    price,
    compareAtPrice: numericValue(raw.compareAtPrice ?? raw.originalPrice),
    currency: textValue(raw.currency) || 'DZD',
    sku: textValue(raw.sku),
    inStock: raw.inStock !== false && (stock === null || stock > 0),
    stock,
    featured: raw.featured === true,
    sortOrder: numericValue(raw.sortOrder) ?? 1000,
  };
};

export const formatShopPrice = (amount, lang = 'ar') => {
  const locale = lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-DZ' : 'en-DZ';
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 0, minimumFractionDigits: 0 }).format(Number(amount) || 0) + ' دج';
};

export const getProductSearchText = (product) => [
  product.name, product.brand, product.categoryLabel, product.description, product.sku,
].filter(Boolean).join(' ').toLocaleLowerCase();

export const normalizeAlgerianPhone = (value = '') => {
  const compact = String(value).replace(/[\s().-]/g, '');
  if (compact.startsWith('+213')) return '0' + compact.slice(4);
  if (compact.startsWith('213') && compact.length === 12) return '0' + compact.slice(3);
  return compact;
};

export const validateShopCheckout = (values, copy) => {
  const errors = {};
  if (!String(values.fullName || '').trim()) errors.fullName = copy.required;
  if (!String(values.phone || '').trim()) errors.phone = copy.required;
  else if (!/^0[567][0-9]{8}$/.test(normalizeAlgerianPhone(values.phone))) errors.phone = copy.invalidPhone;
  if (!String(values.wilaya || '').trim()) errors.wilaya = copy.required;
  if (!String(values.commune || '').trim()) errors.commune = copy.required;
  if (values.deliveryMethod === 'home' && !String(values.address || '').trim()) errors.address = copy.addressRequired;
  return errors;
};
