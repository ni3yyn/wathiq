import { localizedText } from '../shopUtils';

export const ORDER_STATUSES = [
  'awaiting_confirmation',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

const COPY = {
  ar: {
    dashboard: 'إدارة المتجر', eyebrow: 'وثيق / المتجر', welcome: 'مرحباً بعودتك',
    subtitle: 'إدارة المنتجات والطلبات من مكان واحد.', overview: 'نظرة عامة',
    products: 'المنتجات', orders: 'الطلبات', viewStore: 'عرض المتجر', signOut: 'تسجيل الخروج',
    newProduct: 'إضافة منتج', searchProducts: 'ابحث عن اسم أو علامة أو رمز المنتج',
    searchOrders: 'ابحث برقم الطلب أو اسم العميل أو الهاتف', all: 'الكل',
    active: 'منشور', hidden: 'مخفي', outOfStock: 'نفد المخزون',
    product: 'المنتج', brand: 'العلامة التجارية', category: 'التصنيف', price: 'السعر',
    stock: 'المخزون', status: 'الحالة', actions: 'الإجراءات', edit: 'تعديل',
    delete: 'حذف', publish: 'نشر', hide: 'إخفاء', featured: 'اختيار مميز',
    noProducts: 'لا توجد منتجات بعد', noProductsHint: 'أضف أول منتج ليظهر في واجهة المتجر.',
    noOrders: 'لا توجد طلبات بعد', noOrdersHint: 'ستظهر طلبات العملاء هنا فور وصولها.',
    loading: 'جارٍ تحميل بيانات المتجر…', loadError: 'تعذّر تحميل بيانات المتجر',
    reload: 'إعادة المحاولة', totalProducts: 'إجمالي المنتجات', liveProducts: 'منتجات منشورة',
    totalOrders: 'إجمالي الطلبات', pendingOrders: 'بانتظار التأكيد',
    recentOrders: 'أحدث الطلبات', recentProducts: 'أحدث المنتجات', viewAll: 'عرض الكل',
    orderNumber: 'رقم الطلب', customer: 'العميل', date: 'التاريخ', subtotal: 'مجموع المنتجات',
    delivery: 'التوصيل', total: 'الإجمالي', viewDetails: 'التفاصيل',
    customerDetails: 'بيانات العميل', phone: 'الهاتف', wilaya: 'الولاية',
    commune: 'البلدية', address: 'العنوان', deliveryMethod: 'طريقة الاستلام',
    home: 'توصيل للمنزل', office: 'مكتب التوصيل', notes: 'ملاحظات العميل',
    items: 'المنتجات المطلوبة', updateOrder: 'حفظ تحديث الطلب', save: 'حفظ التغييرات',
    cancel: 'إلغاء', close: 'إغلاق', create: 'إضافة المنتج', update: 'تحديث المنتج',
    name: 'اسم المنتج', description: 'الوصف', image: 'صورة المنتج', imageURL: 'رابط الصورة',
    inciList: 'قائمة المكوّنات (INCI)', tips: 'نصائح الاستخدام',
    uploadImage: 'رفع صورة', sku: 'رمز المنتج (SKU)', comparePrice: 'السعر قبل التخفيض',
    sortOrder: 'ترتيب العرض', inventory: 'إدارة المخزون', trackStock: 'تحديد كمية المخزون',
    inStock: 'متوفر للطلب', saveSuccess: 'تم حفظ التغييرات.', saveError: 'تعذّر حفظ التغييرات. تحقق من الصلاحيات والاتصال.',
    deleteConfirm: 'هل تريد حذف هذا المنتج نهائياً؟', deleteSuccess: 'تم حذف المنتج.',
    awaiting_confirmation: 'بانتظار التأكيد', confirmed: 'مؤكد', processing: 'قيد التجهيز',
    shipped: 'تم الشحن', delivered: 'تم التسليم', cancelled: 'ملغى',
    deliveryFee: 'تكلفة التوصيل (دج)', orderTotal: 'السعر النهائي للطلب (دج)', notTracked: 'غير محدد', unavailable: 'غير متوفر',
    available: 'متوفر', customerInfo: 'معلومات الطلب', orderDetails: 'تفاصيل الطلب',
    noDescription: 'لا يوجد وصف', totalItems: 'عدد القطع', search: 'بحث',
    filter: 'تصفية', searchEmpty: 'لا توجد نتائج مطابقة.', productName: 'اسم المنتج',
    stockQty: 'الكمية المتاحة', selectImageError: 'اختر صورة بصيغة مدعومة.',
    invalidImage: 'يجب ألا يتجاوز حجم الصورة 5 ميغابايت.', noImage: 'لم تُرفع صورة',
    skuHint: 'اختياري — يساعدك على تمييز المنتج.', noStock: 'المخزون غير متاح',
    adminNote: 'ملاحظة الإدارة (اختياري)', orderUpdated: 'تم تحديث الطلب.',
    orderSaveError: 'تعذّر تحديث الطلب.', language: 'لغة المحتوى', arabicLabel: 'العربية', frenchLabel: 'الفرنسية', englishLabel: 'الإنجليزية',
    brandHint: 'ابحث أو أدخل علامة محلية.', optional: 'اختياري',
    imageUploadHint: 'ارفع صورة JPG أو PNG أو WebP أو AVIF بحجم لا يتجاوز 5 ميغابايت. تُحفظ عبر Cloudinary.',
    imageUploadNotConfigured: 'خدمة رفع الصور عبر Cloudinary غير مهيأة. يلزم إعداد خدمة الصور قبل الرفع.',
    imageUploadAuthRequired: 'يجب تسجيل الدخول بحساب الإدارة لرفع الصور.',
    imageUploadFailed: 'تعذّر رفع الصورة. تحقق من إعداد Cloudinary واتصال الإنترنت.',
    priceRequired: 'أدخل سعراً صحيحاً.',
    nameRequired: 'أدخل اسم المنتج بالعربية على الأقل.', invalidImageUrl: 'رابط الصورة يجب أن يبدأ بـ https://',
    stockHint: 'اترك الكمية فارغة عند عدم تتبع المخزون.', featuredHint: 'إظهار المنتج ضمن الاختيارات المميزة.',
    productsDescription: 'تابع توفر المنتجات والنشر والمخزون من مكان واحد.',
    ordersDescription: 'راجع الطلبات الجديدة وحدّث حالتها والسعر النهائي للطلب.'
    refresh: 'تحديث', refreshing: 'جارٍ التحديث…', synced: 'متصل ومحدّث',
    syncing: 'جارٍ المزامنة', syncIssue: 'المزامنة متوقفة مؤقتاً', lastUpdated: 'آخر تحديث',
    openMenu: 'فتح القائمة', quickActions: 'إجراءات سريعة', quickAddProduct: 'إضافة منتج',
    reviewOrders: 'مراجعة الطلبات', inventoryOverview: 'حالة المخزون',
    lowStock: 'مخزون منخفض', lowStockHint: 'منتجات شارفت على النفاد.',
    stockHealthy: 'المخزون بحالة جيدة', orderPipeline: 'سير الطلبات',
    pipelineHint: 'توزيع الطلبات حسب حالتها الحالية.', orderSubtotal: 'مجموع المنتجات في الطلبات',
    notRevenue: 'قيمة المنتجات فقط، وليست مبالغ محصّلة.',
    productsCount: 'منتج', ordersFound: 'طلب', searchResults: 'نتائج',
    clear: 'مسح', resetFilters: 'مسح البحث والتصفية', sortBy: 'ترتيب حسب',
    newest: 'الأحدث', oldest: 'الأقدم', priceLow: 'السعر الأقل', priceHigh: 'السعر الأعلى',
    nameAZ: 'الاسم أ — ي', nameZA: 'الاسم ي — أ', selectedCount: 'محدد',
    publishSelected: 'نشر المحدد', hideSelected: 'إخفاء المحدد',
    bulkUpdated: 'تم تحديث {count} منتج.', bulkPartial: 'تعذّر تحديث بعض المنتجات.',
    noLowStock: 'لا توجد منتجات منخفضة المخزون.',
    allInventory: 'كل المخزون', createFirstProduct: 'أضف أول منتج',
    ordersCount: 'إجمالي الطلبات', awaiting: 'قيد الانتظار', attention: 'تحتاج إلى متابعة',
    showing: 'عرض', of: 'من', clearSelection: 'إلغاء التحديد',
  },
  en: {
    dashboard: 'Shop administration', eyebrow: 'WATHIQ / SHOP', welcome: 'Welcome back',
    subtitle: 'Manage products and customer orders in one place.', overview: 'Overview',
    products: 'Products', orders: 'Orders', viewStore: 'View storefront', signOut: 'Sign out',
    newProduct: 'Add product', searchProducts: 'Search by name, brand or SKU',
    searchOrders: 'Search order number, customer or phone', all: 'All',
    active: 'Published', hidden: 'Hidden', outOfStock: 'Out of stock',
    product: 'Product', brand: 'Brand', category: 'Category', price: 'Price',
    stock: 'Stock', status: 'Status', actions: 'Actions', edit: 'Edit',
    delete: 'Delete', publish: 'Publish', hide: 'Hide', featured: 'Featured',
    noProducts: 'No products yet', noProductsHint: 'Add your first product to publish it in the shop.',
    noOrders: 'No orders yet', noOrdersHint: 'Customer orders will appear here as they arrive.',
    loading: 'Loading shop data…', loadError: 'Could not load shop data',
    reload: 'Try again', totalProducts: 'Total products', liveProducts: 'Published products',
    totalOrders: 'Total orders', pendingOrders: 'Awaiting confirmation',
    recentOrders: 'Recent orders', recentProducts: 'Recent products', viewAll: 'View all',
    orderNumber: 'Order number', customer: 'Customer', date: 'Date', subtotal: 'Items subtotal',
    delivery: 'Delivery', total: 'Total', viewDetails: 'Details',
    customerDetails: 'Customer details', phone: 'Phone', wilaya: 'Wilaya',
    commune: 'Commune', address: 'Address', deliveryMethod: 'Delivery method',
    home: 'Home delivery', office: 'Delivery office', notes: 'Customer notes',
    items: 'Items ordered', updateOrder: 'Save order update', save: 'Save changes',
    cancel: 'Cancel', close: 'Close', create: 'Create product', update: 'Update product',
    name: 'Product name', description: 'Description', image: 'Product image', imageURL: 'Image URL',
    inciList: 'INCI list', tips: 'Usage tips',
    uploadImage: 'Upload image', sku: 'SKU', comparePrice: 'Compare-at price',
    sortOrder: 'Display order', inventory: 'Inventory', trackStock: 'Track stock quantity',
    inStock: 'Available for purchase', saveSuccess: 'Changes saved.', saveError: 'Could not save changes. Check access and connection.',
    deleteConfirm: 'Permanently delete this product?', deleteSuccess: 'Product deleted.',
    awaiting_confirmation: 'Awaiting confirmation', confirmed: 'Confirmed', processing: 'Processing',
    shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled',
    deliveryFee: 'Delivery fee (DZD)', orderTotal: 'Final order total (DZD)', notTracked: 'Not tracked', unavailable: 'Unavailable',
    available: 'Available', customerInfo: 'Order information', orderDetails: 'Order details',
    noDescription: 'No description', totalItems: 'Units', search: 'Search',
    filter: 'Filter', searchEmpty: 'No matching results.', productName: 'Product name',
    stockQty: 'Available quantity', selectImageError: 'Choose a supported image file.',
    invalidImage: 'Image must be 5 MB or smaller.', noImage: 'No image uploaded',
    skuHint: 'Optional — helps identify this product.', noStock: 'Stock unavailable',
    adminNote: 'Admin note (optional)', orderUpdated: 'Order updated.',
    orderSaveError: 'Could not update the order.', language: 'Content language', arabicLabel: 'Arabic', frenchLabel: 'French', englishLabel: 'English',
    brandHint: 'Search or enter a local brand.', optional: 'Optional',
    imageUploadHint: 'Upload a JPG, PNG, WebP or AVIF image up to 5 MB. Images are stored with Cloudinary.',
    imageUploadNotConfigured: 'Cloudinary uploads are not configured. The image service must be configured before uploading.',
    imageUploadAuthRequired: 'Sign in with the administrator account before uploading images.',
    imageUploadFailed: 'The image could not be uploaded. Check Cloudinary setup and your connection.',
    priceRequired: 'Enter a valid price.',
    nameRequired: 'Enter at least an Arabic product name.', invalidImageUrl: 'Image URL must start with https://',
    stockHint: 'Leave quantity empty when stock is not tracked.', featuredHint: 'Highlight this product in the storefront.',
    productsDescription: 'Keep product availability, publication and inventory under control.',
    ordersDescription: 'Review incoming orders and update their status and final order total.'
    refresh: 'Refresh', refreshing: 'Refreshing…', synced: 'Live and up to date',
    syncing: 'Syncing data', syncIssue: 'Sync temporarily interrupted', lastUpdated: 'Last updated',
    openMenu: 'Open navigation', quickActions: 'Quick actions', quickAddProduct: 'Add a product',
    reviewOrders: 'Review orders', inventoryOverview: 'Inventory health',
    lowStock: 'Low stock', lowStockHint: 'Products that are close to running out.',
    stockHealthy: 'Inventory is healthy', orderPipeline: 'Order pipeline',
    pipelineHint: 'Orders grouped by their current status.', orderSubtotal: 'Order item subtotal',
    notRevenue: 'Product subtotal only; this is not collected revenue.',
    productsCount: 'products', ordersFound: 'orders', searchResults: 'results',
    clear: 'Clear', resetFilters: 'Clear search and filters', sortBy: 'Sort by',
    newest: 'Newest first', oldest: 'Oldest first', priceLow: 'Lowest price', priceHigh: 'Highest price',
    nameAZ: 'Name A–Z', nameZA: 'Name Z–A', selectedCount: 'selected',
    publishSelected: 'Publish selected', hideSelected: 'Hide selected',
    bulkUpdated: '{count} products updated.', bulkPartial: 'Some products could not be updated.',
    noLowStock: 'No products are running low.',
    allInventory: 'All inventory', createFirstProduct: 'Add your first product',
    ordersCount: 'Total orders', awaiting: 'Awaiting', attention: 'Needs attention',
    showing: 'Showing', of: 'of', clearSelection: 'Clear selection',
  },
  fr: {
    dashboard: 'Administration de la boutique', eyebrow: 'WATHIQ / BOUTIQUE', welcome: 'Ravi de vous revoir',
    subtitle: 'Gérez les produits et les commandes au même endroit.', overview: 'Vue d’ensemble',
    products: 'Produits', orders: 'Commandes', viewStore: 'Voir la boutique', signOut: 'Déconnexion',
    newProduct: 'Ajouter un produit', searchProducts: 'Rechercher par nom, marque ou SKU',
    searchOrders: 'Rechercher par commande, client ou téléphone', all: 'Tout',
    active: 'Publié', hidden: 'Masqué', outOfStock: 'Épuisé',
    product: 'Produit', brand: 'Marque', category: 'Catégorie', price: 'Prix',
    stock: 'Stock', status: 'Statut', actions: 'Actions', edit: 'Modifier',
    delete: 'Supprimer', publish: 'Publier', hide: 'Masquer', featured: 'À la une',
    noProducts: 'Aucun produit pour le moment', noProductsHint: 'Ajoutez votre premier produit pour le publier.',
    noOrders: 'Aucune commande pour le moment', noOrdersHint: 'Les commandes clients apparaîtront ici.',
    loading: 'Chargement des données…', loadError: 'Impossible de charger les données',
    reload: 'Réessayer', totalProducts: 'Total des produits', liveProducts: 'Produits publiés',
    totalOrders: 'Total des commandes', pendingOrders: 'En attente de confirmation',
    recentOrders: 'Commandes récentes', recentProducts: 'Produits récents', viewAll: 'Tout voir',
    orderNumber: 'Commande', customer: 'Client', date: 'Date', subtotal: 'Sous-total produits',
    delivery: 'Livraison', total: 'Total', viewDetails: 'Détails',
    customerDetails: 'Coordonnées du client', phone: 'Téléphone', wilaya: 'Wilaya',
    commune: 'Commune', address: 'Adresse', deliveryMethod: 'Mode de livraison',
    home: 'À domicile', office: 'Bureau de livraison', notes: 'Notes du client',
    items: 'Articles commandés', updateOrder: 'Enregistrer la commande', save: 'Enregistrer',
    cancel: 'Annuler', close: 'Fermer', create: 'Créer le produit', update: 'Modifier le produit',
    name: 'Nom du produit', description: 'Description', image: 'Image du produit', imageURL: 'URL de l’image',
    inciList: 'Liste INCI', tips: 'Conseils d’utilisation',
    uploadImage: 'Importer une image', sku: 'SKU', comparePrice: 'Ancien prix',
    sortOrder: 'Ordre d’affichage', inventory: 'Stock', trackStock: 'Suivre la quantité',
    inStock: 'Disponible à la commande', saveSuccess: 'Modifications enregistrées.', saveError: 'Impossible d’enregistrer. Vérifiez les droits et la connexion.',
    deleteConfirm: 'Supprimer définitivement ce produit ?', deleteSuccess: 'Produit supprimé.',
    awaiting_confirmation: 'En attente', confirmed: 'Confirmée', processing: 'En préparation',
    shipped: 'Expédiée', delivered: 'Livrée', cancelled: 'Annulée',
    deliveryFee: 'Frais de livraison (DZD)', orderTotal: 'Total final de la commande (DZD)', notTracked: 'Non suivi', unavailable: 'Indisponible',
    available: 'Disponible', customerInfo: 'Informations de commande', orderDetails: 'Détails de la commande',
    noDescription: 'Aucune description', totalItems: 'Unités', search: 'Rechercher',
    filter: 'Filtrer', searchEmpty: 'Aucun résultat correspondant.', productName: 'Nom du produit',
    stockQty: 'Quantité disponible', selectImageError: 'Choisissez un format d’image valide.',
    invalidImage: 'L’image ne doit pas dépasser 5 Mo.', noImage: 'Aucune image importée',
    skuHint: 'Facultatif — pour identifier le produit.', noStock: 'Stock indisponible',
    adminNote: 'Note interne (facultatif)', orderUpdated: 'Commande mise à jour.',
    orderSaveError: 'Impossible de mettre à jour la commande.', language: 'Langue du contenu', arabicLabel: 'Arabe', frenchLabel: 'Français', englishLabel: 'Anglais',
    brandHint: 'Recherchez ou saisissez une marque locale.', optional: 'Facultatif',
    imageUploadHint: 'Images JPG, PNG, WebP ou AVIF jusqu’à 5 Mo. Stockage via Cloudinary.',
    imageUploadNotConfigured: 'Le téléversement Cloudinary n’est pas configuré. Le service d’images doit être configuré avant l’import.',
    imageUploadAuthRequired: 'Connectez-vous avec le compte administrateur pour importer des images.',
    imageUploadFailed: 'L’image n’a pas pu être importée. Vérifiez Cloudinary et votre connexion.',
    priceRequired: 'Saisissez un prix valide.',
    nameRequired: 'Saisissez au moins un nom de produit en arabe.', invalidImageUrl: 'L’URL doit commencer par https://',
    stockHint: 'Laissez vide si le stock n’est pas suivi.', featuredHint: 'Mettre en avant ce produit dans la boutique.',
    productsDescription: 'Suivez la disponibilité, la publication et le stock des produits.',
    ordersDescription: 'Consultez les commandes et modifiez leur statut et le total final.'
    refresh: 'Actualiser', refreshing: 'Actualisation…', synced: 'Synchronisé',
    syncing: 'Synchronisation', syncIssue: 'Synchronisation momentanément interrompue', lastUpdated: 'Dernière mise à jour',
    openMenu: 'Ouvrir le menu', quickActions: 'Actions rapides', quickAddProduct: 'Ajouter un produit',
    reviewOrders: 'Voir les commandes', inventoryOverview: 'État du stock',
    lowStock: 'Stock faible', lowStockHint: 'Produits bientôt épuisés.',
    stockHealthy: 'Stock en bon état', orderPipeline: 'Suivi des commandes',
    pipelineHint: 'Répartition selon le statut actuel.', orderSubtotal: 'Sous-total des produits commandés',
    notRevenue: 'Sous-total des produits, pas un montant encaissé.',
    productsCount: 'produits', ordersFound: 'commandes', searchResults: 'résultats',
    clear: 'Effacer', resetFilters: 'Effacer la recherche et les filtres', sortBy: 'Trier par',
    newest: 'Plus récentes', oldest: 'Plus anciennes', priceLow: 'Prix croissant', priceHigh: 'Prix décroissant',
    nameAZ: 'Nom A–Z', nameZA: 'Nom Z–A', selectedCount: 'sélectionnés',
    publishSelected: 'Publier la sélection', hideSelected: 'Masquer la sélection',
    bulkUpdated: '{count} produits mis à jour.', bulkPartial: 'Certains produits n’ont pas pu être mis à jour.',
    noLowStock: 'Aucun produit presque épuisé.',
    allInventory: 'Tout le stock', createFirstProduct: 'Ajouter votre premier produit',
    ordersCount: 'Total des commandes', awaiting: 'En attente', attention: 'À suivre',
    showing: 'Affichage', of: 'sur', clearSelection: 'Effacer la sélection',
  },
};

export const getShopAdminCopy = (lang = 'ar') => ({ ...COPY.ar, ...(COPY[lang] || {}) });

export const formatAdminMoney = (value, lang = 'ar') => {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return '—';
  const locale = lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-DZ' : 'en-DZ';
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(amount) + ' دج';
};

export const timestampToDate = (value) => {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value?.toDate === 'function') return value.toDate();
  if (typeof value === 'number') return new Date(value);
  if (typeof value === 'string') {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  if (typeof value?.seconds === 'number') return new Date(value.seconds * 1000);
  return null;
};

export const formatAdminDate = (value, lang = 'ar') => {
  const date = timestampToDate(value);
  if (!date) return '—';
  const locale = lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-DZ' : 'en-DZ';
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
};

export const productName = (product, lang = 'ar') =>
  localizedText(product?.name || product?.title, lang, product?.nameAr || product?.titleAr || '—');

export const getOrderStatus = (order) => ORDER_STATUSES.includes(order?.status)
  ? order.status
  : 'awaiting_confirmation';

export const orderSearchText = (order) => [
  order?.orderNumber, order?.id, order?.customer?.fullName, order?.customer?.phone,
  order?.customer?.wilaya, order?.customer?.commune,
].filter(Boolean).join(' ').toLocaleLowerCase();
