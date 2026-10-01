import React, { useState, useEffect, useMemo, useCallback, memo } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { 
    collection, query, where, orderBy, onSnapshot, doc, 
    updateDoc, writeBatch, getDoc, addDoc, serverTimestamp, Timestamp 
} from 'firebase/firestore';
import {
    FaCheck, FaTimes, FaSpinner, FaBoxOpen, FaImage, FaStar,
    FaClock, FaArrowRight, FaFilter, FaCheckDouble, FaHistory,
    FaFlask, FaMoneyBillWave, FaShieldAlt, FaExchangeAlt, FaRuler,
    FaUsers, FaEdit, FaSave, FaBell, FaBarcode, FaPaperPlane,
} from 'react-icons/fa';
import './ContributionsManager.css';

const CATALOG_URL = "https://cdn.jsdelivr.net/gh/ni3yyn/prdcts@main/finalcatalog506.json";

// ─── Image upload ───────────────────────────────────────────────────────────
// Replace the body of this function with your actual upload pipeline.
// Expected: takes a File object, returns a public URL string (or null on fail).
const CLOUDINARY_CLOUD_NAME = 'ddezg61vu';        // ← replace
const CLOUDINARY_UPLOAD_PRESET = 'community'; // ← replace

const uploadImage = async (file) => {
    if (!file) return null;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

    const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method: 'POST', body: formData }
    );
    if (!res.ok) throw new Error(`Upload failed: ${res.status}`);
    const data = await res.json();
    return data.secure_url || null;
};

// ─── Static config ──────────────────────────────────────────────────────────
const idCountryMap = {
    "Algeria": "DZ", "France": "FR", "Korea": "KR",
    "USA": "US", "Turkey": "TR", "Other": "OT"
};

const idCategoryMap = {
    "cleanser": "CLE", "lotion_cream": "LOT", "shampoo": "SHA",
    "body_wash": "BWA", "sunscreen": "SUN", "skin_serum": "SSE",
    "hair_serum": "HSE", "conditioner": "CON", "hair_mask": "HMA",
    "mask": "MSK", "eye_cream": "EYE", "oil_blend": "OIB",
    "oil_replacement": "ORE", "toner": "TON", "scrub": "SCR",
    "other": "OTH"
};

const CATEGORIES_MAP = {
    "cleanser": { label: "غسول وجه", icon: "soap" },
    "lotion_cream": { label: "مرطب", icon: "hand-holding-water" },
    "shampoo": { label: "شامبو", icon: "spa" },
    "body_wash": { label: "غسول للجسم", icon: "bath" },
    "sunscreen": { label: "واقي شمس", icon: "sun" },
    "skin_serum": { label: "سيروم للبشرة", icon: "flask" },
    "hair_serum": { label: "سيروم للشعر", icon: "spray-can" },
    "conditioner": { label: "بلسم/مرطب شعر", icon: "pump-soap" },
    "hair_mask": { label: "قناع للشعر", icon: "hand-sparkles" },
    "mask": { label: "قناع وجه", icon: "mask" },
    "eye_cream": { label: "كريم للعين", icon: "eye" },
    "oil_blend": { label: "زيت (شعر/بشرة)", icon: "leaf" },
    "oil_replacement": { label: "بديل الزيت", icon: "water" },
    "toner": { label: "تونر / ميست", icon: "tint" },
    "scrub": { label: "مقشر / سكراب", icon: "cookie" },
    "other": { label: "آخر", icon: "shopping-bag" }
};

const CATEGORY_ENTRIES = Object.entries(CATEGORIES_MAP);

const COUNTRIES_LIST = [
    { id: "Algeria", label: "الجزائر" },
    { id: "France", label: "فرنسا" },
    { id: "Korea", label: "كوريا" },
    { id: "USA", label: "أمريكا" },
    { id: "Turkey", label: "تركيا" },
    { id: "Other", label: "أخرى / مجهول" }
];

const TARGET_TYPES_LIST = [
    "بشرة جافة", "بشرة دهنية", "بشرة مختلطة", "بشرة عادية",
    "بشرة حساسة", "بشرة معرضة للحبوب", "شعر جاف", "شعر دهني",
    "شعر عادي", "شعر تالف", "شعر مجعد", "فروة حساسة"
];

const MARKETING_CLAIMS_LIST = [
    "مضاد لتساقط الشعر", "تعزيز النمو", "تكثيف الشعر", "فك التشابك", "مرطب للشعر", "تغذية الشعر",
    "ترطيب مكثف", "مضاد للقشرة", "مكافحة التجعد", "إصلاح الشعر المتضرر", "تقوية الشعر",
    "حماية من الحرارة", "تلميع ولمعان", "تنعيم الشعر", "حماية اللون", "تفتيح البشرة",
    "توحيد لون البشرة", "تفتيح البقع الداكنة", "تفتيح تحت العين", "مكافحة التجاعيد", "شد البشرة",
    "تحفيز الكولاجين", "مضاد للأكسدة", "مضاد لحب الشباب", "مضاد للرؤوس السوداء", "تنقية المسام",
    "قابض للمسام", "تنقية عميقة", "توازن الدهون والزيوت", "مرطب للبشرة", "مهدئ",
    "مضاد للالتهابات", "تهدئة البشرة", "تقشير لطيف", "تقشير", "تنظيف عميق", "تنظيف لطيف",
    "إزالة المكياج", "توازن الحموضة", "حماية من الشمس", "حماية واسعة الطيف", "مقاوم للماء",
    "إزالة السيلوليت", "شد الجسم"
];

const QUICK_REJECTION_REASONS = [
    "صورة المكونات (INCI) غير واضحة أو مقطوعة",
    "المنتج مكرر وموجود بالفعل في الكتالوج",
    "السعر المقترح غير دقيق أو غير واقعي",
    "البيانات المدخلة ناقصة أو تحتوي على أخطاء واضحة",
    "صورة واجهة المنتج منخفضة الجودة أو غير مناسبة"
];

// ─── Helpers ────────────────────────────────────────────────────────────────
const getUniqueBrandCode = (brand, allProducts, excludeId = null) => {
    if (!brand) return "XXX";
    let clean = brand.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    if (clean.length < 3) clean = clean.padEnd(3, 'X');
    let length = 3;
    let code = clean.substring(0, length);
    let conflict = true;
    let iteration = 0;
    while (conflict && iteration < 20) {
        conflict = false;
        for (const p of allProducts) {
            if (excludeId && p.id === excludeId) continue;
            const pCleanBrand = (p.brand || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
            const parts = p.id ? p.id.split('-') : [];
            const pBrandCode = parts.length >= 4 ? parts[2] : "";
            if (pBrandCode === code && pCleanBrand !== clean) {
                conflict = true;
                break;
            }
        }
        if (conflict) {
            if (length < clean.length) {
                length++;
                code = clean.substring(0, length);
            } else {
                code = code + 'X';
            }
        }
        iteration++;
    }
    return code;
};

const generateSmartId = (country, categoryId, brand, allProducts, currentId = null) => {
    const countryCode = idCountryMap[country] || "OT";
    const catCode = idCategoryMap[categoryId] || "XXX";
    const brandCode = getUniqueBrandCode(brand, allProducts, currentId);
    const prefix = `${countryCode}-${catCode}-${brandCode}-`;
    let maxNum = 0;

    for (const p of allProducts) {
        if (currentId && p.id === currentId) continue;
        if (p.id && p.id.startsWith(prefix)) {
            const num = parseInt(p.id.substring(prefix.length), 10);
            if (!isNaN(num) && num > maxNum) maxNum = num;
        }
    }

    const nextNum = (maxNum + 1).toString().padStart(3, '0');
    return prefix + nextNum;
};

const getUserLevel = (points = 0) => {
    if (points >= 1000) return { name: 'سفير وثيق', color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.15)', icon: '💎' };
    if (points >= 500)  return { name: 'خبير العناية', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.15)', icon: '🏆' };
    if (points >= 100)  return { name: 'مستكشف', color: '#94a3b8', bg: 'rgba(148, 163, 184, 0.15)', icon: '🥈' };
    return { name: 'مبتدئ', color: '#b45309', bg: 'rgba(180, 83, 9, 0.15)', icon: '🥉' };
};

const getFieldMeta = (field) => {
    switch (field) {
        case 'new_product':     return { icon: <FaBoxOpen />,       color: '#ec4899', label: '✨ منتج جديد',      bg: 'rgba(236, 72, 153, 0.1)' };
        case 'ingredients':     return { icon: <FaFlask />,         color: '#10b981', label: '🧪 مكونات',        bg: 'rgba(16, 185, 129, 0.1)' };
        case 'price':           return { icon: <FaMoneyBillWave />, color: '#f59e0b', label: '💰 سعر',           bg: 'rgba(245, 158, 11, 0.1)' };
        case 'marketingClaims': return { icon: <FaShieldAlt />,     color: '#8b5cf6', label: '🛡️ مميزات',        bg: 'rgba(139, 92, 246, 0.1)' };
        case 'targetTypes':     return { icon: <FaUsers />,         color: '#0ea5e9', label: '🎯 فئة مستهدفة',   bg: 'rgba(14, 165, 233, 0.1)' };
        case 'quantity':        return { icon: <FaRuler />,         color: '#f97316', label: '📦 حجم',           bg: 'rgba(249, 115, 22, 0.1)' };
        default:                return { icon: <FaBoxOpen />,       color: '#64748b', label: 'تحديث',            bg: 'rgba(100, 116, 139, 0.1)' };
    }
};

const formatValue = (val) => {
    if (!val) return '❓ غير متوفر';
    if (Array.isArray(val)) {
        if (val.length === 0) return '❌ لا يوجد';
        return val.map(v => `✨ ${v}`).join('، ');
    }
    if (typeof val === 'object') {
        if (val.min !== undefined || val.max !== undefined) {
            return `${val.min || '?'} - ${val.max || '?'} ${val.currency || 'DZD'}`;
        }
        if (val.label) return val.label;
        return JSON.stringify(val, null, 2);
    }
    return String(val);
};

// ─── Body scroll lock hook ──────────────────────────────────────────────────
const useBodyScrollLock = (locked) => {
    useEffect(() => {
        if (!locked) return;
        const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
        const body = document.body;
        const prev = {
            position: body.style.position,
            top: body.style.top,
            left: body.style.left,
            right: body.style.right,
            width: body.style.width,
            overflow: body.style.overflow,
        };

        body.style.position = 'fixed';
        body.style.top = `-${scrollY}px`;
        body.style.left = '0';
        body.style.right = '0';
        body.style.width = '100%';
        body.style.overflow = 'hidden';

        return () => {
            body.style.position = prev.position;
            body.style.top = prev.top;
            body.style.left = prev.left;
            body.style.right = prev.right;
            body.style.width = prev.width;
            body.style.overflow = prev.overflow;
            window.scrollTo(0, scrollY);
        };
    }, [locked]);
};

// ─── ESC key hook ───────────────────────────────────────────────────────────
const useEscapeKey = (active, onEscape) => {
    useEffect(() => {
        if (!active) return;
        const handler = (e) => { if (e.key === 'Escape') onEscape(); };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [active, onEscape]);
};

// ─── Modal shell (portal + backdrop + escape + scroll lock) ─────────────────
const Modal = ({ open, onClose, children, size = 'default', closeOnBackdrop = true }) => {
    useBodyScrollLock(open);
    useEscapeKey(open, onClose);

    if (!open) return null;

    const sizeClass = size === 'narrow' ? 'is-narrow' : size === 'wide' ? 'is-wide' : '';

    return createPortal(
        <div className="cm-modal-root" role="dialog" aria-modal="true">
            <div
                className="cm-modal-backdrop"
                onClick={closeOnBackdrop ? onClose : undefined}
            />
            <div className={`cm-modal-shell ${sizeClass}`}>
                {children}
            </div>
        </div>,
        document.body
    );
};

const ModalHeader = ({ icon, iconTone = 'primary', title, subtitle, onClose }) => (
    <div className="cm-modal-header">
        {icon && (
            <div className={`cm-modal-header-icon ${iconTone}`}>{icon}</div>
        )}
        <div className="cm-modal-header-text">
            <h3>{title}</h3>
            {subtitle && <p>{subtitle}</p>}
        </div>
        <button
            type="button"
            className="cm-modal-close"
            onClick={onClose}
            aria-label="إغلاق"
        >
            <FaTimes />
        </button>
    </div>
);

// ─── Diff / preview components ──────────────────────────────────────────────
const NewProductViewer = memo(({ productData, smartId, onImageClick, onRequestUpload }) => {
    if (!productData) return null;
    const isFastMode = productData.submissionType === 'photos_only' || productData.inciImage;

    const frontImg = productData.frontImage || productData.image;
    const inciImg = productData.inciImage;
    const hasAnyImage = Boolean(frontImg || inciImg);

    return (
        <div className="new-product-card-viewer">
            <div className="viewer-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FaBoxOpen /> {isFastMode ? "اقتراح منتج جديد (الوضع السريع)" : "منتج جديد مقترح"}
                </div>
                {smartId && (
                    <span className="cm-smart-id-pill" title="المعرف الذكي المحسوب تلقائياً">
                        <FaBarcode /> {smartId}
                    </span>
                )}
            </div>

            {hasAnyImage ? (
                <div className="viewer-images">
                    {frontImg && (
                        <div className="viewer-image-wrapper" onClick={() => onImageClick(frontImg)}>
                            <img src={frontImg} alt="Front" loading="lazy" />
                            <div className="viewer-image-badge">صورة الواجهة</div>
                        </div>
                    )}
                    {inciImg && (
                        <div className="viewer-image-wrapper" onClick={() => onImageClick(inciImg)}>
                            <img src={inciImg} alt="INCI" loading="lazy" />
                            <div className="viewer-image-badge">صورة المكونات</div>
                        </div>
                    )}
                </div>
            ) : (
                <div className="viewer-empty-images">
                    <div className="viewer-empty-icon"><FaImage /></div>
                    <div className="viewer-empty-text">لا توجد صورة لهذا المنتج</div>
                    {onRequestUpload && (
                        <button
                            type="button"
                            className="viewer-empty-upload-btn"
                            onClick={onRequestUpload}
                        >
                            <FaImage /> رفع صورة
                        </button>
                    )}
                </div>
            )}

            <div className="viewer-grid">
                <div className="viewer-field"><span className="viewer-label">🏷️ الماركة</span><span className="viewer-value">{productData.brand || '❌ غير محدد'}</span></div>
                <div className="viewer-field"><span className="viewer-label">📝 الاسم</span><span className="viewer-value">{productData.name || '❌ غير محدد'}</span></div>
                <div className="viewer-field"><span className="viewer-label">📂 الفئة</span><span className="viewer-value">{productData.category?.label || (CATEGORIES_MAP[productData.category]?.label) || '❌ غير محدد'}</span></div>
                <div className="viewer-field">
                    <span className="viewer-label">💰 السعر المقترح</span>
                    <span className="viewer-value highlight">
                        {typeof productData.price === 'object' && productData.price !== null
                            ? `${productData.price.min ?? '?'}${productData.price.max ? ` - ${productData.price.max}` : ''} ${productData.price.currency || 'DZD'}`
                            : (productData.price ? `${productData.price} DZD` : 'غير محدد')}
                    </span>
                </div>
            </div>

            {productData.quantity && (
                <div className="viewer-field" style={{ marginBottom: '10px' }}>
                    <span className="viewer-label">📦 الحجم / الكمية</span>
                    <span className="viewer-value">{productData.quantity}</span>
                </div>
            )}

            {productData.ingredients && (
                <div className="viewer-long-field">
                    <span className="viewer-label">🧪 المكونات (INCI)</span>
                    <div className="viewer-text-content">
                        {productData.ingredients.length > 150 ? `${productData.ingredients.substring(0, 150)}...` : productData.ingredients}
                    </div>
                </div>
            )}

            {(productData.targetTypes?.length > 0 || productData.marketingClaims?.length > 0) && (
                <div className="viewer-tags">
                    {productData.targetTypes?.map(t => <span key={t} className="tag tag-blue">🎯 {t}</span>)}
                    {productData.marketingClaims?.map(c => <span key={c} className="tag tag-purple">🛡️ {c}</span>)}
                </div>
            )}
        </div>
    );
});
NewProductViewer.displayName = 'NewProductViewer';

const DiffViewer = memo(({ oldValue, newValue, field, productData, smartId, onImageClick, onRequestUpload }) => {
    if (field === 'new_product') {
        return (
            <NewProductViewer
                productData={productData}
                smartId={smartId}
                onImageClick={onImageClick}
                onRequestUpload={onRequestUpload}
            />
        );
    }

    const oldStr = formatValue(oldValue);
    const newStr = formatValue(newValue);

    if (!oldValue || oldStr === '❓ غير متوفر' || oldStr === '') {
        return (
            <div className="diff-add">
                <div className="diff-title"><FaCheck /> إضافة بيانات جديدة:</div>
                <div className="diff-content">{newStr}</div>
            </div>
        );
    }

    return (
        <div className="diff-compare">
            <div className="diff-remove">
                <div className="diff-title"><FaTimes /> القيمة الحالية (ستُحذف):</div>
                <div className="diff-content strike">{oldStr}</div>
            </div>
            <div className="diff-icon"><FaExchangeAlt /></div>
            <div className="diff-add">
                <div className="diff-title"><FaCheck /> القيمة المقترحة (ستُعتمد):</div>
                <div className="diff-content">{newStr}</div>
            </div>
        </div>
    );
});
DiffViewer.displayName = 'DiffViewer';

// ─── Card ───────────────────────────────────────────────────────────────────
const ContributionCard = memo(({ 
    item, product, user, isProcessing, 
    onApprove, onEdit, onRefuse, onImageClick, onRequestUpload, onNotify 
}) => {
    const meta = getFieldMeta(item.field);
    const userName = user?.settings?.name || 'مستخدم مجهول';
    const userPoints = user?.points || 0;
    const levelData = getUserLevel(userPoints);
    const hasToken = Boolean(user?.fcmToken || user?.expoPushToken);

    return (
        <div className="cm-card fade-in" style={{ borderColor: `${meta.color}40` }}>
            {isProcessing && (
                <div className="cm-card-overlay">
                    <FaSpinner className="spinning" size={30} />
                    <span>جاري التنفيذ...</span>
                </div>
            )}

            <div className="cm-card-header" style={{ background: meta.bg, borderBottomColor: `${meta.color}30` }}>
                <div className="cm-card-title" style={{ color: meta.color }}>
                    {meta.icon} {meta.label}
                </div>
                <div className="cm-card-time">
                    <FaClock /> {item.createdAt?.toDate ? item.createdAt.toDate().toLocaleString('ar-DZ', { hour: '2-digit', minute: '2-digit' }) : 'الآن'}
                </div>
            </div>

            <div className="cm-card-body">
                {item.field !== 'new_product' && (
                    <div className="cm-product-context">
                        <div className="img-box">
                            {product?.image ? <img src={product.image} alt="" loading="lazy" /> : <FaImage />}
                        </div>
                        <div className="info">
                            <div className="brand">{product?.brand || 'علامة غير معروفة'}</div>
                            <div className="name">{product?.name || 'منتج غير معروف'}</div>
                            <div className="pid">ID: {item.productId}</div>
                        </div>
                    </div>
                )}

                <div className="cm-diff-section">
                    <div className="cm-diff-title"><FaExchangeAlt /> مراجعة البيانات:</div>
                    <DiffViewer
                        oldValue={product ? product[item.field] : null}
                        newValue={item.proposedValue}
                        field={item.field}
                        productData={item.field === 'new_product' ? item.proposedValue : null}
                        smartId={null}
                        onImageClick={onImageClick}
                        onRequestUpload={() => onRequestUpload(item)}
                    />
                </div>
            </div>

            <div className="cm-card-footer">
                <div className="cm-user-info">
                    <div className="cm-user-avatar">{userName.charAt(0).toUpperCase()}</div>
                    <div className="cm-user-details">
                        <div className="name">{userName}</div>
                        <div className="badges">
                            <span className="points"><FaStar /> {userPoints} نقطة</span>
                            <span className="level" style={{ background: levelData.bg, color: levelData.color }}>
                                {levelData.icon} {levelData.name}
                            </span>
                        </div>
                    </div>
                    <button
                        type="button"
                        className={`cm-notify-btn ${hasToken ? '' : 'is-disabled'}`}
                        onClick={() => onNotify(item)}
                        disabled={!hasToken}
                        title={hasToken ? 'إرسال إشعار فوري للمساهم' : 'لا يوجد رمز إشعار لهذا المستخدم'}
                    >
                        <FaPaperPlane size={12} />
                    </button>
                </div>

                <div className="cm-actions">
                    <button className="cm-action-btn decline" onClick={() => onRefuse(item)}><FaTimes /> رفض</button>
                    <button className="cm-action-btn edit" onClick={() => onEdit(item)}><FaEdit /> تعديل</button>
                    <button className="cm-action-btn approve" onClick={() => onApprove(item)}><FaCheck /> اعتماد</button>
                </div>
            </div>
        </div>
    );
});
ContributionCard.displayName = 'ContributionCard';

// ─── Main component ─────────────────────────────────────────────────────────
const ContributionsManager = () => {
    const navigate = useNavigate();

    const [contributions, setContributions] = useState([]);
    const [catalog, setCatalog] = useState({});
    const [usersData, setUsersData] = useState({});
    const [loadingFirebase, setLoadingFirebase] = useState(true);
    const [loadingCatalog, setLoadingCatalog] = useState(true);
    const [processingIds, setProcessingIds] = useState(() => new Set());

    // Edit modal
    const [editingItem, setEditingItem] = useState(null);
    const [editedValue, setEditedValue] = useState(null);
    const [qtyVal, setQtyVal] = useState('');
    const [qtyUnit, setQtyUnit] = useState('ml');
    const [priceMinVal, setPriceMinVal] = useState('');
    const [priceMaxVal, setPriceMaxVal] = useState('');
    const [editError, setEditError] = useState('');
    const [isSmartParsing, setIsSmartParsing] = useState(false);
    const [isUploadingImage, setIsUploadingImage] = useState(false);
const [imageUploadError, setImageUploadError] = useState('');

    // Refuse modal
    const [refusingItem, setRefusingItem] = useState(null);
    const [refuseReason, setRefuseReason] = useState('');
    const [refuseError, setRefuseError] = useState('');

    // Instant notification modal
const [notifyingItem, setNotifyingItem] = useState(null);
const [notifData, setNotifData] = useState({ title: '', body: '' });
const [sendingNotif, setSendingNotif] = useState(false);
const [notifError, setNotifError] = useState('');

    // Lightbox
    const [viewerImage, setViewerImage] = useState(null);

    // Filters
    const [filterField, setFilterField] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    const catalogArray = useMemo(() => Object.values(catalog), [catalog]);

    // Merge AI-returned claims that aren't in the standard list so they
// render as toggleable pills. Unknown ones get flagged.
const mergedClaimsList = useMemo(() => {
    if (!editedValue) return MARKETING_CLAIMS_LIST.map(c => ({ value: c, known: true }));
    const known = new Set(MARKETING_CLAIMS_LIST);
    const extras = (editedValue.marketingClaims || []).filter(
        c => typeof c === 'string' && c.trim() && !known.has(c)
    );
    const uniqueExtras = Array.from(new Set(extras));
    return [
        ...uniqueExtras.map(v => ({ value: v, known: false })),
        ...MARKETING_CLAIMS_LIST.map(v => ({ value: v, known: true })),
    ];
}, [editedValue?.marketingClaims]);

const mergedTargetsList = useMemo(() => {
    if (!editedValue) return TARGET_TYPES_LIST.map(t => ({ value: t, known: true }));
    const known = new Set(TARGET_TYPES_LIST);
    const extras = (editedValue.targetTypes || []).filter(
        t => typeof t === 'string' && t.trim() && !known.has(t)
    );
    const uniqueExtras = Array.from(new Set(extras));
    return [
        ...uniqueExtras.map(v => ({ value: v, known: false })),
        ...TARGET_TYPES_LIST.map(v => ({ value: v, known: true })),
    ];
}, [editedValue?.targetTypes]);

    // 1. Fetch catalog
    useEffect(() => {
        let cancelled = false;
        const fetchCatalog = async () => {
            try {
                const response = await fetch(`${CATALOG_URL}?t=${Date.now()}`);
                const data = await response.json();
                if (cancelled) return;
                const catalogMap = {};
                data.forEach(product => { catalogMap[product.id] = product; });
                setCatalog(catalogMap);
            } catch (error) {
                console.error("❌ فشل جلب الكتالوج:", error);
            } finally {
                if (!cancelled) setLoadingCatalog(false);
            }
        };
        fetchCatalog();
        return () => { cancelled = true; };
    }, []);

    // 2. Contributions listener
    useEffect(() => {
        const q = query(
            collection(db, 'contributions'),
            where('status', '==', 'pending'),
            orderBy('createdAt', 'desc')
        );
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setContributions(data);
            setLoadingFirebase(false);
        });
        return () => unsubscribe();
    }, []);

    // 3. Users — keyed on stable user-id string
    const userIdsKey = useMemo(() => {
        const ids = new Set();
        for (const c of contributions) if (c.userId) ids.add(c.userId);
        return Array.from(ids).sort().join(',');
    }, [contributions]);

    useEffect(() => {
        if (!userIdsKey) return;
        const uniqueUserIds = userIdsKey.split(',');
        const missingIds = uniqueUserIds.filter(uid => !usersData[uid]);
        if (missingIds.length === 0) return;

        let cancelled = false;
        const fetchMissingUsers = async () => {
            try {
                const fetchedDocs = await Promise.all(
                    missingIds.map(uid => getDoc(doc(db, 'profiles', uid)))
                );
                if (cancelled) return;
                const newUsers = {};
                fetchedDocs.forEach(snap => {
                    newUsers[snap.id] = snap.exists()
                        ? snap.data()
                        : { settings: { name: 'مستخدم محذوف/مجهول' }, points: 0 };
                });
                setUsersData(prev => ({ ...prev, ...newUsers }));
            } catch (error) {
                console.error("خطأ في جلب بيانات المستخدمين:", error);
            }
        };
        fetchMissingUsers();
        return () => { cancelled = true; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userIdsKey]);

    const stats = useMemo(() => {
        let newProducts = 0, ingredients = 0, prices = 0;
        for (const c of contributions) {
            if (c.field === 'new_product') newProducts++;
            else if (c.field === 'ingredients') ingredients++;
            else if (c.field === 'price') prices++;
        }
        return { total: contributions.length, newProducts, ingredients, prices };
    }, [contributions]);

    const filteredContributions = useMemo(() => {
        const term = searchTerm.trim().toLowerCase();
        return contributions.filter(c => {
            if (filterField !== 'all' && c.field !== filterField) return false;
            if (!term) return true;
            const product = catalog[c.productId] || {};
            const user = usersData[c.userId] || {};
            const userName = user.settings?.name || '';
            return (
                (c.productId && c.productId.toLowerCase().includes(term)) ||
                (userName && userName.toLowerCase().includes(term)) ||
                (product.name && product.name.toLowerCase().includes(term)) ||
                (product.brand && product.brand.toLowerCase().includes(term)) ||
                (c.proposedValue?.name && c.proposedValue.name.toLowerCase().includes(term)) ||
                (c.proposedValue?.brand && c.proposedValue.brand.toLowerCase().includes(term))
            );
        });
    }, [contributions, catalog, usersData, filterField, searchTerm]);

    // ─── Handlers ───────────────────────────────────────────────────────────
    const handleApprove = useCallback(async (item) => {
        setProcessingIds(prev => new Set(prev).add(item.id));
        try {
            if (item.field === 'new_product') {
                const pVal = item.proposedValue || {};
                const catId = pVal.category?.id || (typeof pVal.category === 'string' ? pVal.category : 'cleanser');
                const catMeta = CATEGORIES_MAP[catId] || { label: 'غير معروف', icon: 'box' };
                const finalSmartId = pVal.id || generateSmartId(
                    pVal.country || 'Algeria', catId, pVal.brand || '', catalogArray
                );

                const finalPayload = {
                    ...pVal,
                    id: finalSmartId,
                    brand: (pVal.brand || '').trim(),
                    name: (pVal.name || '').trim(),
                    country: pVal.country || 'Algeria',
                    category: { id: catId, label: catMeta.label, icon: catMeta.icon },
                    quantity: pVal.quantity || null,
                    ingredients: pVal.ingredients ? pVal.ingredients.trim() : null,
                    image: pVal.image || pVal.frontImage || null,
                    marketingClaims: (pVal.marketingClaims || []).slice(0, 4),
                    targetTypes: pVal.targetTypes || [],
                    price: pVal.price || null
                };

                await updateDoc(doc(db, 'contributions', item.id), {
                    status: 'approved',
                    proposedValue: finalPayload,
                    reviewedAt: new Date()
                });
            } else {
                await updateDoc(doc(db, 'contributions', item.id), {
                    status: 'approved',
                    reviewedAt: new Date()
                });
            }
        } catch (error) {
            alert('خطأ أثناء الاعتماد: ' + error.message);
        } finally {
            setProcessingIds(prev => {
                const s = new Set(prev);
                s.delete(item.id);
                return s;
            });
        }
    }, [catalogArray]);

    const openNotifyModal = useCallback((item) => {
    setNotifyingItem(item);
    setNotifData({ title: '', body: '' });
    setNotifError('');
}, []);

const closeNotifyModal = useCallback(() => {
    setNotifyingItem(null);
    setNotifData({ title: '', body: '' });
    setNotifError('');
}, []);

const handleSendInstantNotification = useCallback(async () => {
    if (!notifyingItem) return;

    const title = notifData.title.trim();
    const body = notifData.body.trim();

    if (!title || !body) {
        setNotifError('يرجى كتابة العنوان والرسالة.');
        return;
    }

    const user = usersData[notifyingItem.userId];
    if (!user) {
        setNotifError('تعذر العثور على بيانات المستخدم.');
        return;
    }

    const fcmToken = user.fcmToken;
    const expoPushToken = user.expoPushToken;

    if (!fcmToken && !expoPushToken) {
        setNotifError('لا يوجد رمز إشعار صالح لهذا المستخدم.');
        return;
    }

    setSendingNotif(true);
    setNotifError('');
    try {
        // Push to the same pipeline your WathiqAdmin uses.
        // `mail_queue` → picked up by the notifier worker.
        // Include BOTH tokens so whichever pipeline consumes it
        // (FCM or Expo) can use the right one.
        const payload = {
            notification: { title, body },
            status: 'pending',
            createdAt: Timestamp.now(),
            type: 'SINGLE',
            source: 'contributions_manager',
            to: fcmToken || null,
            expoPushToken: expoPushToken || null,
            toUid: notifyingItem.userId,
            contributionId: notifyingItem.id,
            field: notifyingItem.field,
            productId: notifyingItem.productId || 'new_product',
        };

        await addDoc(collection(db, 'mail_queue'), payload);

        // Also mirror the notification into the user's in-app inbox
        // so it shows up even if push delivery fails.
        await addDoc(collection(db, 'notifications'), {
            userId: notifyingItem.userId,
            type: 'admin_message',
            title,
            message: body,
            contributionId: notifyingItem.id,
            createdAt: serverTimestamp(),
            read: false,
        });

        closeNotifyModal();
        alert('✅ تم إرسال الإشعار فوراً.');
    } catch (err) {
        setNotifError('فشل الإرسال: ' + err.message);
    } finally {
        setSendingNotif(false);
    }
}, [notifyingItem, notifData, usersData, closeNotifyModal]);

    const openEditModal = useCallback((item) => {
        setEditingItem(item);
        setEditError('');
        setIsUploadingImage(false);
setImageUploadError('');
        if (typeof item.proposedValue === 'object' && item.proposedValue !== null) {
            const copy = JSON.parse(JSON.stringify(item.proposedValue));

            if (copy.quantity && typeof copy.quantity === 'string') {
                const parts = copy.quantity.trim().split(' ');
                setQtyVal(parts[0] || '');
                setQtyUnit(parts[1] || 'ml');
            } else {
                setQtyVal('');
                setQtyUnit('ml');
            }

            if (copy.price && typeof copy.price === 'object') {
                setPriceMinVal(copy.price.min || '');
                setPriceMaxVal(copy.price.max || '');
            } else if (typeof copy.price === 'number') {
                setPriceMinVal(copy.price);
                setPriceMaxVal('');
            } else {
                setPriceMinVal('');
                setPriceMaxVal('');
            }

            if (item.field === 'new_product') {
                const catId = copy.category?.id || (typeof copy.category === 'string' ? copy.category : 'cleanser');
                copy.category = { id: catId, ...(CATEGORIES_MAP[catId] || CATEGORIES_MAP.cleanser) };
                copy.country = copy.country && idCountryMap[copy.country] ? copy.country : 'Algeria';
            }

            setEditedValue(copy);
        } else {
            setEditedValue(item.proposedValue);
        }
    }, []);

    const closeEditModal = useCallback(() => {
        setEditingItem(null);
        setEditedValue(null);
        setEditError('');
    }, []);

    const openRefuseModal = useCallback((item) => {
        setRefusingItem(item);
        setRefuseReason('');
        setRefuseError('');
        setIsUploadingImage(false);
setImageUploadError('');
    }, []);

    const closeRefuseModal = useCallback(() => {
        setRefusingItem(null);
        setRefuseReason('');
        setRefuseError('');
    }, []);

    const handleConfirmRefuse = useCallback(async () => {
        if (!refuseReason.trim()) {
            setRefuseError('يرجى كتابة أو تحديد سبب الرفض لتوضيحه للمستخدم.');
            return;
        }

        const item = refusingItem;
        setProcessingIds(prev => new Set(prev).add(item.id));
        try {
            await updateDoc(doc(db, 'contributions', item.id), {
                status: 'declined',
                rejectionReason: refuseReason.trim(),
                reviewedAt: new Date()
            });

            if (item.userId) {
                const productTitle = item.proposedValue?.name || item.productId || 'المنتج';
                await addDoc(collection(db, 'notifications'), {
                    userId: item.userId,
                    type: 'contribution_declined',
                    title: 'تحديث بشأن مساهمتك',
                    message: `تم رفض مساهمتك بخصوص (${productTitle}). السبب: ${refuseReason.trim()}`,
                    contributionId: item.id,
                    rejectionReason: refuseReason.trim(),
                    createdAt: serverTimestamp(),
                    read: false
                });
            }

            closeRefuseModal();
        } catch (error) {
            setRefuseError('حدث خطأ أثناء رفض المساهمة: ' + error.message);
        } finally {
            setProcessingIds(prev => {
                const s = new Set(prev);
                s.delete(item.id);
                return s;
            });
        }
    }, [refusingItem, refuseReason, closeRefuseModal]);

    const currentModalSmartId = useMemo(() => {
        if (!editingItem || editingItem.field !== 'new_product' || !editedValue) return '';
        const catId = editedValue.category?.id || 'cleanser';
        return generateSmartId(
            editedValue.country || 'Algeria',
            catId,
            editedValue.brand || '',
            catalogArray,
            editedValue.id || null
        );
    }, [editingItem, editedValue, catalogArray]);

    const handleSmartParse = async () => {
        if (!editedValue.frontImage && !editedValue.image && !editedValue.inciImage) {
            alert("لا توجد صور كافية للتحليل.");
            return;
        }

        setIsSmartParsing(true);
        try {
            const apiUrl = 'https://wathiqai-m2w9.onrender.com/api/parse-contribution';
            
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    frontImage: editedValue.frontImage || editedValue.image,
                    inciImage: editedValue.inciImage,
                    brand: editedValue.brand,
                    name: editedValue.name
                })
            });

            const resData = await response.json();

            // If server returned an error (400 or 500), display the actual detail!
            if (!response.ok) {
                throw new Error(resData.details || resData.error || "فشل التحليل من الخادم.");
            }

            const aiData = resData;
            
            let qVal = qtyVal, qUnit = qtyUnit;
            if (aiData.quantity) {
                const parts = aiData.quantity.trim().split(' ');
                if (parts[0]) qVal = parts[0];
                if (parts[1]) qUnit = parts[1];
            }

            setQtyVal(qVal);
            setQtyUnit(qUnit);
            setEditedValue({
                ...editedValue,
                brand: aiData.brand || editedValue.brand,
                name: aiData.name || editedValue.name,
                category: { id: aiData.category, ...CATEGORIES_MAP[aiData.category] },
                ingredients: aiData.ingredients || editedValue.ingredients,
                targetTypes: aiData.targetTypes || editedValue.targetTypes,
                marketingClaims: aiData.marketingClaims || editedValue.marketingClaims
            });

        } catch (error) {
            alert("تنبيه: " + error.message);
        } finally {
            setIsSmartParsing(false);
        }
    };

    const handleImageFileChange = useCallback(async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageUploadError('');
    setIsUploadingImage(true);
    try {
        const url = await uploadImage(file);
        if (!url) throw new Error('لم يتم استلام رابط الصورة');
        setEditedValue(prev => ({
            ...prev,
            image: url,
            frontImage: url,
        }));
    } catch (err) {
        setImageUploadError('فشل رفع الصورة: ' + err.message);
    } finally {
        setIsUploadingImage(false);
        // Reset the input so picking the same file again re-triggers onChange
        e.target.value = '';
    }
}, []);

    const saveEdit = useCallback(async () => {
        try {
            let finalProposed = editedValue;

            if (editingItem.field === 'new_product') {
                const combinedQty = qtyVal.trim() ? `${qtyVal.trim()} ${qtyUnit}` : null;

                let finalPrice = null;
                if (priceMinVal || priceMaxVal) {
                    finalPrice = {
                        min: priceMinVal ? parseFloat(priceMinVal) : null,
                        max: priceMaxVal ? parseFloat(priceMaxVal) : null,
                        currency: 'DZD'
                    };
                }

                const catId = editedValue.category?.id || 'cleanser';
                const catMeta = CATEGORIES_MAP[catId] || CATEGORIES_MAP.cleanser;

                finalProposed = {
                    ...editedValue,
                    id: currentModalSmartId,
                    country: editedValue.country || 'Algeria',
                    category: { id: catId, label: catMeta.label, icon: catMeta.icon },
                    quantity: combinedQty,
                    price: finalPrice,
                    marketingClaims: (editedValue.marketingClaims || []).slice(0, 4)
                };
            }

            await updateDoc(doc(db, 'contributions', editingItem.id), {
                proposedValue: finalProposed
            });
            closeEditModal();
        } catch (e) {
            setEditError('حدث خطأ أثناء الحفظ: ' + e.message);
        }
    }, [editedValue, editingItem, qtyVal, qtyUnit, priceMinVal, priceMaxVal, currentModalSmartId, closeEditModal]);

    const toggleTarget = useCallback((target) => {
        setEditedValue(prev => {
            const current = prev.targetTypes || [];
            if (current.includes(target)) {
                return { ...prev, targetTypes: current.filter(t => t !== target) };
            }
            return { ...prev, targetTypes: [...current, target] };
        });
    }, []);

    const toggleClaim = useCallback((claim) => {
        setEditedValue(prev => {
            const current = prev.marketingClaims || [];
            if (current.includes(claim)) {
                setEditError('');
                return { ...prev, marketingClaims: current.filter(c => c !== claim) };
            }
            if (current.length >= 4) {
                setEditError('تنبيه الكتالوج: الحد الأقصى المسموح به هو 4 ادعاءات فقط.');
                return prev;
            }
            setEditError('');
            return { ...prev, marketingClaims: [...current, claim] };
        });
    }, []);

    const handleBulkApprove = useCallback(async () => {
        if (filteredContributions.length === 0) return;
        if (!window.confirm(`هل أنت متأكد من قبول ${filteredContributions.length} مساهمة فوراً؟`)) return;

        const batch = writeBatch(db);
        const idsToProcess = filteredContributions.map(c => c.id);
        setProcessingIds(prev => new Set([...prev, ...idsToProcess]));

        filteredContributions.forEach(item => {
            if (item.field === 'new_product') {
                const pVal = item.proposedValue || {};
                const catId = pVal.category?.id || (typeof pVal.category === 'string' ? pVal.category : 'cleanser');
                const catMeta = CATEGORIES_MAP[catId] || { label: 'غير معروف', icon: 'box' };
                const finalSmartId = pVal.id || generateSmartId(pVal.country || 'Algeria', catId, pVal.brand || '', catalogArray);

                const finalPayload = {
                    ...pVal,
                    id: finalSmartId,
                    brand: (pVal.brand || '').trim(),
                    name: (pVal.name || '').trim(),
                    country: pVal.country || 'Algeria',
                    category: { id: catId, label: catMeta.label, icon: catMeta.icon },
                    quantity: pVal.quantity || null,
                    ingredients: pVal.ingredients ? pVal.ingredients.trim() : null,
                    image: pVal.image || pVal.frontImage || null,
                    marketingClaims: (pVal.marketingClaims || []).slice(0, 4),
                    targetTypes: pVal.targetTypes || [],
                    price: pVal.price || null
                };

                batch.update(doc(db, 'contributions', item.id), {
                    status: 'approved',
                    proposedValue: finalPayload,
                    reviewedAt: new Date()
                });
            } else {
                batch.update(doc(db, 'contributions', item.id), {
                    status: 'approved',
                    reviewedAt: new Date()
                });
            }
        });

        await batch.commit();
        setProcessingIds(new Set());
    }, [filteredContributions, catalogArray]);

    const handleImageClick = useCallback((src) => setViewerImage(src), []);
    const closeViewer = useCallback(() => setViewerImage(null), []);

    // ─── Render ─────────────────────────────────────────────────────────────
    if (loadingFirebase || loadingCatalog) {
        return (
            <div className="cm-loading-screen">
                <FaSpinner className="spinning" size={50} color="#34d399" />
                <span>تهيئة محرك المراجعة المتطابق مع الكتالوج...</span>
            </div>
        );
    }

    return (
        <div className="cm-container">
            <header className="cm-header">
                <div className="cm-header-left">
                    <button className="cm-btn cm-btn-back" onClick={() => navigate('/wathiq-admin')}>
                        <FaArrowRight /> رجوع
                    </button>
                    <div>
                        <h1>معمل مراجعة البيانات</h1>
                        <p>نظام التوليد الذكي للمعرفات والمطابقة مع معايير الكتالوج الرسمي.</p>
                    </div>
                </div>
            </header>

            <div className="cm-stats-grid">
                <div className="cm-stat-card">
                    <div className="cm-stat-icon blue"><FaHistory /></div>
                    <div className="cm-stat-info"><strong>{stats.total}</strong><span>إجمالي المعلق</span></div>
                </div>
                <div className="cm-stat-card">
                    <div className="cm-stat-icon pink"><FaBoxOpen /></div>
                    <div className="cm-stat-info"><strong>{stats.newProducts}</strong><span>منتجات جديدة</span></div>
                </div>
                <div className="cm-stat-card">
                    <div className="cm-stat-icon green"><FaFlask /></div>
                    <div className="cm-stat-info"><strong>{stats.ingredients}</strong><span>مكونات</span></div>
                </div>
                <div className="cm-stat-card">
                    <div className="cm-stat-icon orange"><FaMoneyBillWave /></div>
                    <div className="cm-stat-info"><strong>{stats.prices}</strong><span>أسعار</span></div>
                </div>
            </div>

            <div className="cm-toolbar">
                <div className="cm-search-box">
                    <FaFilter className="icon" />
                    <input
                        placeholder="ابحث باسم المنتج، الماركة، المعرف الذكي..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="cm-filters">
                    <select value={filterField} onChange={e => setFilterField(e.target.value)}>
                        <option value="all">🌐 عرض كل الحقول</option>
                        <option value="new_product">✨ منتجات جديدة</option>
                        <option value="ingredients">🧪 المكونات</option>
                        <option value="price">💰 الأسعار</option>
                        <option value="marketingClaims">🛡️ المميزات</option>
                        <option value="targetTypes">🎯 الفئة المستهدفة</option>
                    </select>
                    <button
                        className="cm-btn cm-btn-approve-all"
                        onClick={handleBulkApprove}
                        disabled={filteredContributions.length === 0}
                    >
                        <FaCheckDouble /> قبول الكل ({filteredContributions.length})
                    </button>
                </div>
            </div>

            {filteredContributions.length === 0 ? (
                <div className="cm-empty-state">
                    <FaBoxOpen size={60} />
                    <h3>صندوق الوارد فارغ</h3>
                    <p>لا توجد مساهمات تتطابق مع شروط البحث الحالية.</p>
                </div>
            ) : (
                <div className="cm-grid">
                    {filteredContributions.map(item => (
                        <ContributionCard
                            key={item.id}
                            item={item}
                            product={catalog[item.productId]}
                            user={usersData[item.userId]}
                            isProcessing={processingIds.has(item.id)}
                            onApprove={handleApprove}
                            onEdit={openEditModal}
                            onRefuse={openRefuseModal}
                            onImageClick={handleImageClick}
                            onNotify={openNotifyModal}
                            onRequestUpload={openEditModal}
                        />
                    ))}
                </div>
            )}

            {/* ─── Instant Notification Modal ─────────────────────────────── */}
<Modal open={Boolean(notifyingItem)} onClose={closeNotifyModal} size="narrow">
    {notifyingItem && (
        <>
            <ModalHeader
                icon={<FaBell />}
                iconTone="primary"
                title="إرسال إشعار فوري للمساهم"
                subtitle="يُرسل مباشرة عبر البريد/الإشعار دون انتظار مزامنة الكتالوج."
                onClose={closeNotifyModal}
            />

            <div className="cm-modal-body">
                {(() => {
                    const u = usersData[notifyingItem.userId];
                    const name = u?.settings?.name || 'مستخدم مجهول';
                    return (
                        <div className="cm-notify-recipient">
                            <div className="cm-notify-recipient-avatar">
                                {name.charAt(0).toUpperCase()}
                            </div>
                            <div className="cm-notify-recipient-info">
                                <div className="name">{name}</div>
                                <div className="sub">
                                    {u?.email || 'لا يوجد بريد'}
                                </div>
                            </div>
                        </div>
                    );
                })()}

                <div className="form-group" style={{ marginTop: '16px' }}>
                    <label>عنوان الإشعار</label>
                    <input
                        className="cm-input"
                        placeholder="مثال: مساهمتك تحتاج تعديلاً بسيطاً"
                        value={notifData.title}
                        onChange={e => setNotifData(prev => ({ ...prev, title: e.target.value }))}
                        maxLength={80}
                    />
                </div>

                <div className="form-group" style={{ marginTop: '12px' }}>
                    <label>نص الرسالة</label>
                    <textarea
                        className="cm-textarea"
                        rows="4"
                        placeholder="اكتب رسالتك بوضوح للمستخدم..."
                        value={notifData.body}
                        onChange={e => setNotifData(prev => ({ ...prev, body: e.target.value }))}
                        maxLength={400}
                    />
                    <div className="cm-notify-counter">
                        {notifData.body.length} / 400
                    </div>
                </div>

                {notifError && <div className="cm-error-msg">{notifError}</div>}
            </div>

            <div className="cm-modal-footer">
                <button type="button" className="cm-btn cm-btn-ghost" onClick={closeNotifyModal}>
                    إلغاء
                </button>
                <button
                    type="button"
                    className="cm-btn cm-btn-primary"
                    onClick={handleSendInstantNotification}
                    disabled={sendingNotif || !notifData.title.trim() || !notifData.body.trim()}
                >
                    {sendingNotif ? (
                        <><FaSpinner className="spinning" /> جاري الإرسال...</>
                    ) : (
                        <><FaPaperPlane /> إرسال الآن</>
                    )}
                </button>
            </div>
        </>
    )}
</Modal>

            {/* ─── Edit Modal ─────────────────────────────────────────────── */}
            <Modal open={Boolean(editingItem)} onClose={closeEditModal} size="wide">
                {editingItem && (
                    <>
                        <ModalHeader
                            icon={<FaEdit />}
                            iconTone="primary"
                            title="مراجعة وتعديل المساهمة"
                            subtitle="يتم التحقق من الحقول ومطابقتها التامة مع متطلبات الكتالوج."
                            onClose={closeEditModal}
                        />

                        <div className="cm-modal-body">
                            {editingItem.field === 'new_product' ? (
                                <div className="new-product-editor">
                                    <div className="cm-smart-id-banner">
                                        <div className="id-title"><FaBarcode /> المعرف الذكي المقترح (توليد مباشر):</div>
                                        <div className="id-value">{currentModalSmartId}</div>
                                        <div className="id-hint">يتحدث هذا المعرف آلياً مع تعديل الدولة، الفئة، أو العلامة التجارية.</div>
                                    </div>

                                    <button
                                        type="button"
                                        className="cm-btn cm-btn-ai"
                                        onClick={handleSmartParse}
                                        disabled={isSmartParsing}
                                    >
                                        {isSmartParsing ? (
                                            <><FaSpinner className="spinning" /> جاري تحليل الصور واستخراج البيانات مع وثيق...</>
                                        ) : (
                                            <><FaFlask /> ✨ فحص وتعبئة البيانات ذكياً (Wathiq AI)</>
                                        )}
                                    </button>

                                    <div className="editor-images-row">
                                        {(editedValue.frontImage || editedValue.image) && (
                                            <div className="edit-image-box" onClick={() => setViewerImage(editedValue.frontImage || editedValue.image)}>
                                                <img src={editedValue.frontImage || editedValue.image} alt="Front" />
                                                <span>صورة الواجهة</span>
                                            </div>
                                        )}
                                        {editedValue.inciImage && (
                                            <div className="edit-image-box" onClick={() => setViewerImage(editedValue.inciImage)}>
                                                <img src={editedValue.inciImage} alt="INCI" />
                                                <span>صورة المكونات (INCI)</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="form-group" style={{ marginTop: '4px' }}>
    <label>صورة المنتج</label>
    <div className="image-upload-row">
        <label className={`image-upload-btn ${isUploadingImage ? 'is-loading' : ''}`}>
            {isUploadingImage ? (
                <><FaSpinner className="spinning" /> جاري الرفع...</>
            ) : (
                <><FaImage /> {(editedValue.image || editedValue.frontImage) ? 'استبدال الصورة' : 'رفع صورة'}</>
            )}
            <input
                type="file"
                accept="image/*"
                onChange={handleImageFileChange}
                disabled={isUploadingImage}
                style={{ display: 'none' }}
            />
        </label>
        {(editedValue.image || editedValue.frontImage) && (
            <button
                type="button"
                className="image-remove-btn"
                onClick={() => setEditedValue(prev => ({ ...prev, image: null, frontImage: null }))}
                disabled={isUploadingImage}
            >
                <FaTimes /> إزالة
            </button>
        )}
    </div>
    {imageUploadError && <div className="cm-error-msg" style={{ marginTop: '10px' }}>{imageUploadError}</div>}
</div>

                                    <div className="form-grid">
                                        <div className="form-group">
                                            <label>الماركة التجارية *</label>
                                            <input
                                                className="cm-input"
                                                value={editedValue.brand || ''}
                                                onChange={e => setEditedValue(prev => ({ ...prev, brand: e.target.value }))}
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label>اسم المنتج *</label>
                                            <input
                                                className="cm-input"
                                                value={editedValue.name || ''}
                                                onChange={e => setEditedValue(prev => ({ ...prev, name: e.target.value }))}
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label>بلد المنشأ</label>
                                            <select
                                                className="cm-select"
                                                value={editedValue.country || 'Algeria'}
                                                onChange={e => setEditedValue(prev => ({ ...prev, country: e.target.value }))}
                                            >
                                                {COUNTRIES_LIST.map(c => (
                                                    <option key={c.id} value={c.id}>{c.label}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="form-group">
                                            <label>الفئة الرسمية (16 فئة معتمدة)</label>
                                            <select
                                                className="cm-select"
                                                value={editedValue.category?.id || 'cleanser'}
                                                onChange={e => {
                                                    const catId = e.target.value;
                                                    const meta = CATEGORIES_MAP[catId] || CATEGORIES_MAP.cleanser;
                                                    setEditedValue(prev => ({
                                                        ...prev,
                                                        category: { id: catId, label: meta.label, icon: meta.icon }
                                                    }));
                                                }}
                                            >
                                                {CATEGORY_ENTRIES.map(([id, meta]) => (
                                                    <option key={id} value={id}>{meta.label} ({id})</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="form-group">
                                            <label>الكمية والحجم</label>
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <input
                                                    className="cm-input"
                                                    type="number"
                                                    placeholder="مثال: 60"
                                                    value={qtyVal}
                                                    onChange={e => setQtyVal(e.target.value)}
                                                />
                                                <select
                                                    className="cm-select"
                                                    style={{ width: '90px' }}
                                                    value={qtyUnit}
                                                    onChange={e => setQtyUnit(e.target.value)}
                                                >
                                                    <option value="ml">ml</option>
                                                    <option value="g">g</option>
                                                    <option value="L">L</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="form-group">
                                            <label>السعر بالدينار (DZD)</label>
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <input
                                                    className="cm-input"
                                                    type="number"
                                                    placeholder="الأدنى"
                                                    value={priceMinVal}
                                                    onChange={e => setPriceMinVal(e.target.value)}
                                                />
                                                <input
                                                    className="cm-input"
                                                    type="number"
                                                    placeholder="الأقصى"
                                                    value={priceMaxVal}
                                                    onChange={e => setPriceMaxVal(e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label>المكونات (INCI List)</label>
                                        <textarea
                                            className="cm-textarea"
                                            rows="4"
                                            placeholder="Aqua, Glycerin, Niacinamide..."
                                            value={editedValue.ingredients || ''}
                                            onChange={e => setEditedValue(prev => ({ ...prev, ingredients: e.target.value }))}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>الفئة المستهدفة (Target Types)</label>
                                        <div className="tags-selector">
    {mergedTargetsList.map(({ value: t, known }) => {
        const isSelected = (editedValue.targetTypes || []).includes(t);
        return (
            <div
                key={t}
                className={`selector-tag ${isSelected ? 'active target' : ''} ${!known ? 'is-unknown' : ''}`}
                onClick={() => toggleTarget(t)}
                title={!known ? 'قيمة غير معيارية (من التحليل الذكي)' : undefined}
            >
                {!known && <span className="selector-tag-warn">⚠</span>}
                {t}
            </div>
        );
    })}
</div>
                                    </div>

                                    <div className="form-group">
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                            <label style={{ margin: 0 }}>الادعاءات التسويقية (Marketing Claims)</label>
                                            <span style={{ fontSize: '0.75rem', color: (editedValue.marketingClaims || []).length >= 4 ? 'var(--warning)' : 'var(--text-muted)' }}>
                                                المختار: {(editedValue.marketingClaims || []).length} من 4
                                            </span>
                                        </div>
                                        <div className="tags-selector">
    {mergedClaimsList.map(({ value: c, known }) => {
        const isSelected = (editedValue.marketingClaims || []).includes(c);
        return (
            <div
                key={c}
                className={`selector-tag ${isSelected ? 'active claim' : ''} ${!known ? 'is-unknown' : ''}`}
                onClick={() => toggleClaim(c)}
                title={!known ? 'قيمة غير معيارية (من التحليل الذكي)' : undefined}
            >
                {!known && <span className="selector-tag-warn">⚠</span>}
                {c}
            </div>
        );
    })}
</div>
                                    </div>
                                </div>
                            ) : (
                                <div className="form-group">
                                    <label>{editingItem.field}</label>
                                    {typeof editedValue === 'object' ? (
                                        <textarea
                                            className="cm-textarea"
                                            rows="5"
                                            value={JSON.stringify(editedValue, null, 2)}
                                            onChange={e => {
                                                try {
                                                    setEditedValue(JSON.parse(e.target.value));
                                                    setEditError('');
                                                } catch {
                                                    setEditError('صيغة JSON غير صحيحة');
                                                }
                                            }}
                                        />
                                    ) : (
                                        <textarea
                                            className="cm-textarea"
                                            rows="4"
                                            value={editedValue}
                                            onChange={e => setEditedValue(e.target.value)}
                                        />
                                    )}
                                </div>
                            )}

                            {editError && <div className="cm-error-msg">{editError}</div>}
                        </div>

                        <div className="cm-modal-footer">
                            <button type="button" className="cm-btn cm-btn-ghost" onClick={closeEditModal}>إلغاء</button>
                            <button type="button" className="cm-btn cm-btn-primary" onClick={saveEdit}>
                                <FaSave /> حفظ التعديل
                            </button>
                        </div>
                    </>
                )}
            </Modal>

            {/* ─── Refuse Modal ───────────────────────────────────────────── */}
            <Modal open={Boolean(refusingItem)} onClose={closeRefuseModal} size="narrow">
                <ModalHeader
                    icon={<FaTimes />}
                    iconTone="danger"
                    title="رفض المساهمة وإرسال إشعار"
                    subtitle="حدد سبب الرفض ليتم تسجيله في الوثيقة وإرساله في إشعار للمساهم."
                    onClose={closeRefuseModal}
                />

                <div className="cm-modal-body">
                    <div className="form-group">
                        <label>أسباب شائعة للاختيار السريع:</label>
                        <div className="quick-reasons-list">
                            {QUICK_REJECTION_REASONS.map((reason, idx) => (
                                <div
                                    key={idx}
                                    className={`quick-reason-item ${refuseReason === reason ? 'selected' : ''}`}
                                    onClick={() => setRefuseReason(reason)}
                                >
                                    {reason}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="form-group" style={{ marginTop: '15px' }}>
                        <label>نص التوضيح المرسل للمستخدم:</label>
                        <textarea
                            className="cm-textarea"
                            rows="3"
                            placeholder="اكتب التوضيح بدقة..."
                            value={refuseReason}
                            onChange={e => setRefuseReason(e.target.value)}
                        />
                    </div>

                    {refuseError && <div className="cm-error-msg">{refuseError}</div>}
                </div>

                <div className="cm-modal-footer">
                    <button type="button" className="cm-btn cm-btn-ghost" onClick={closeRefuseModal}>إلغاء</button>
                    <button type="button" className="cm-btn cm-btn-danger" onClick={handleConfirmRefuse}>
                        <FaBell /> تأكيد الرفض والإشعار
                    </button>
                </div>
            </Modal>

            {/* ─── Lightbox ───────────────────────────────────────────────── */}
            {viewerImage && createPortal(
                <div className="cm-lightbox" onClick={closeViewer}>
                    <button
                        type="button"
                        className="cm-lightbox-close"
                        onClick={(e) => { e.stopPropagation(); closeViewer(); }}
                        aria-label="إغلاق"
                    >
                        <FaTimes />
                    </button>
                    <img src={viewerImage} alt="Full Screen Preview" onClick={e => e.stopPropagation()} />
                </div>,
                document.body
            )}
        </div>
    );
};

export default ContributionsManager;