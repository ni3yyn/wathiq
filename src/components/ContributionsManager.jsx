// src/pages/ContributionsManager.jsx

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { 
    collection, query, where, orderBy, onSnapshot, doc, 
    updateDoc, writeBatch, getDoc 
} from 'firebase/firestore';
import { 
    FaCheck, FaTimes, FaSpinner, FaBoxOpen, FaClock, FaArrowRight, 
    FaFilter, FaCheckDouble, FaHistory, FaFlask, FaMoneyBillWave, 
    FaShieldAlt, FaExclamationTriangle, FaExchangeAlt, FaImage, FaStar, 
    FaRuler, FaUsers, FaEdit, FaSave, FaSearchPlus, FaBolt, FaCopy, FaMagic, FaCheckCircle
} from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

const CATALOG_URL = "https://cdn.jsdelivr.net/gh/ni3yyn/prdcts@main/finalcatalog506.json";

// ── 1. EXACT MAPPINGS FROM product add.html ──────────────────────────────────
const idCountryMap = {
    "Algeria": "DZ",
    "France": "FR",
    "Korea": "KR",
    "USA": "US",
    "Turkey": "TR",
    "Other": "OT"
};

const idCategoryMap = {
    "cleanser": "CLE",
    "lotion_cream": "LOT",
    "shampoo": "SHA",
    "body_wash": "BWA",
    "sunscreen": "SUN",
    "skin_serum": "SSE",
    "hair_serum": "HSE",
    "conditioner": "CON",
    "hair_mask": "HMA",
    "mask": "MSK",
    "eye_cream": "EYE",
    "oil_blend": "OIB",
    "oil_replacement": "ORE",
    "toner": "TON",
    "scrub": "SCR",
    "other": "OTH"
};

const categoryMap = {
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

const countryBrands = {
    "Algeria": ["Venus", "Swalis", "Eleis", "Bivéa", "Abusaad", "Casbah", "Pharmalliance", "Calliderm"],
    "France": ["ACM Laboratoire", "Yves Rocher", "Vichy", "La Roche-Posay", "Bioderma", "L'Oréal", "Garnier", "Uriage", "Avène", "Ducray", "Aroma-Zone"],
    "USA": ["CeraVe", "Neutrogena", "Paula's Choice", "Kiehl's", "The Ordinary"],
    "Korea": ["COSRX", "Beauty of Joseon", "Laneige", "Some By Mi"],
    "Turkey": ["Farmasi", "Hobby", "Flormar"],
    "Other": ["Nivea"]
};

const skinTargetValues = [
    "بشرة جافة", "بشرة دهنية", "بشرة مختلطة", "بشرة عادية", "بشرة حساسة", "بشرة معرضة للحبوب"
];
const hairTargetValues = [
    "شعر جاف", "شعر دهني", "شعر عادي", "شعر تالف", "شعر مجعد", "فروة حساسة"
];

const claimsGroups = {
    skin1: {
        title: "✨ تفتيح وتجاعيد",
        items: ["تفتيح البشرة", "توحيد لون البشرة", "تفتيح البقع الداكنة", "مكافحة التجاعيد", "شد البشرة", "تحفيز الكولاجين", "تفتيح تحت العين", "مضاد للأكسدة"]
    },
    skin2: {
        title: "💧 حب شباب وتوازن",
        items: ["مضاد لحب الشباب", "مضاد للرؤوس السوداء", "تنقية المسام", "توازن الدهون والزيوت", "مرطب للبشرة", "مهدئ", "مضاد للالتهابات", "تهدئة البشرة", "قابض للمسام"]
    },
    cleansing: {
        title: "🧼 تنظيف وتقشير",
        items: ["تقشير لطيف", "تنظيف عميق", "تنظيف لطيف", "إزالة المكياج", "توازن الحموضة", "تقشير", "تنقية عميقة"]
    },
    body: {
        title: "🛡️ حماية وجسم",
        items: ["حماية من الشمس", "حماية واسعة الطيف", "مقاوم للماء", "إزالة السيلوليت", "شد الجسم"]
    },
    hair: {
        title: "💆‍♀️ شعر",
        items: ["مضاد لتساقط الشعر", "تعزيز النمو", "تكثيف الشعر", "مرطب للشعر", "مضاد للقشرة", "مكافحة التجعد", "إصلاح الشعر المتضرر", "حماية من الحرارة", "تغذية الشعر", "تلميع ولمعان", "حماية اللون"]
    }
};

// ── 2. SMART ID GENERATOR ───────────────────────────────────────────────────
function getUniqueBrandCode(brand, allProducts = []) {
    if (!brand) return "XXX";
    let clean = brand.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    if (clean.length < 3) clean = clean.padEnd(3, 'X');
    let length = 3;
    let code = clean.substring(0, length);
    let conflict = true;
    let iteration = 0;
    while (conflict && iteration < 20) {
        conflict = false;
        for (let p of allProducts) {
            let pCleanBrand = (p.brand || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
            let parts = p.id ? p.id.split('-') : [];
            let pBrandCode = parts.length >= 4 ? parts[2] : ""; 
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
}

function generateSmartId(country = 'Algeria', categoryId = 'cleanser', brand = '', allProducts = []) {
    let countryCode = idCountryMap[country] || "OT";
    let catCode = idCategoryMap[categoryId] || "XXX";
    let brandCode = getUniqueBrandCode(brand, allProducts);
    let prefix = `${countryCode}-${catCode}-${brandCode}-`;
    let maxNum = 0;
    
    allProducts.forEach((p) => {
        if (p.id && p.id.startsWith(prefix)) {
            let numPart = p.id.substring(prefix.length);
            let num = parseInt(numPart, 10);
            if (!isNaN(num) && num > maxNum) { maxNum = num; }
        }
    });
    
    let nextNum = (maxNum + 1).toString().padStart(3, '0');
    return prefix + nextNum;
}

const getUserLevel = (points = 0) => {
    if (points >= 1000) return { name: 'سفير وثيق', color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.15)', icon: '💎' };
    if (points >= 500)  return { name: 'خبير العناية', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.15)', icon: '🏆' };
    if (points >= 100)  return { name: 'مستكشف', color: '#94a3b8', bg: 'rgba(148, 163, 184, 0.15)', icon: '🥈' };
    return { name: 'مبتدئ', color: '#b45309', bg: 'rgba(180, 83, 9, 0.15)', icon: '🥉' };
};

const ContributionsManager = () => {
    const navigate = useNavigate();
    
    // States
    const [contributions, setContributions] = useState([]);
    const [catalogList, setCatalogList] = useState([]); 
    const [catalog, setCatalog] = useState({}); 
    const [usersData, setUsersData] = useState({});
    const [loadingFirebase, setLoadingFirebase] = useState(true);
    const [loadingCatalog, setLoadingCatalog] = useState(true);
    const [processingIds, setProcessingIds] = useState(new Set()); 

    // 1. Simple Edit Modal State (For old & simple contributions)
    const [editingItem, setEditingItem] = useState(null);
    const [editedValue, setEditedValue] = useState("");
    const [editError, setEditError] = useState("");

    // 2. Data Processing Studio State (For new products & photos mode)
    const [studioItem, setStudioItem] = useState(null);
    const [studioProduct, setStudioProduct] = useState(null);
    const [activeStudioImage, setActiveStudioImage] = useState(null);
    const [activeClaimTab, setActiveClaimTab] = useState('skin1');
    const [copySuccess, setCopySuccess] = useState(false);

    // Lightbox / Image Zoom State
    const [previewImage, setPreviewImage] = useState(null);
    
    // Filters
    const [filterField, setFilterField] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    const fetchedUserIds = useRef(new Set());

    // Fetch Catalog
    useEffect(() => {
        const fetchCatalog = async () => {
            try {
                const response = await fetch(`${CATALOG_URL}?t=${Date.now()}`);
                const data = await response.json();
                setCatalogList(data);
                const catalogMap = {};
                data.forEach(product => { catalogMap[product.id] = product; });
                setCatalog(catalogMap);
            } catch (error) {
                console.error("❌ فشل جلب الكتالوج:", error);
            } finally {
                setLoadingCatalog(false);
            }
        };
        fetchCatalog();
    }, []);

    // Fetch Contributions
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

    // Fetch User Profiles
    useEffect(() => {
        const fetchMissingUsers = async () => {
            if (contributions.length === 0) return;
            const uniqueUserIds = [...new Set(contributions.map(c => c.userId).filter(Boolean))];
            const missingIds = uniqueUserIds.filter(uid => !fetchedUserIds.current.has(uid));
            if (missingIds.length === 0) return;

            missingIds.forEach(uid => fetchedUserIds.current.add(uid));

            try {
                const fetchedDocs = await Promise.all(
                    missingIds.map(uid => getDoc(doc(db, 'profiles', uid)))
                );

                const newUsers = {};
                fetchedDocs.forEach(snap => {
                    if (snap.exists()) {
                        newUsers[snap.id] = snap.data();
                    } else {
                        newUsers[snap.id] = { settings: { name: 'مستخدم مسجل' }, points: 0 };
                    }
                });

                setUsersData(prev => ({ ...prev, ...newUsers }));
            } catch (error) {
                console.error("خطأ في جلب بيانات المستخدمين:", error);
            }
        };

        fetchMissingUsers();
    }, [contributions]);

    // Metrics
    const stats = useMemo(() => {
        const newProducts = contributions.filter(c => c.field === 'new_product' || c.submissionType === 'photos_only').length;
        const ingredients = contributions.filter(c => c.field === 'ingredients').length;
        const prices = contributions.filter(c => c.field === 'price').length;
        const claims = contributions.filter(c => c.field === 'marketingClaims').length;
        const targetTypes = contributions.filter(c => c.field === 'targetTypes').length;
        const quantity = contributions.filter(c => c.field === 'quantity').length;
        
        return {
            total: contributions.length,
            newProducts,
            ingredients,
            prices,
            claims,
            targetTypes,
            quantity
        };
    }, [contributions]);

    // Approve / Decline Action
    const handleAction = async (id, newStatus, customPayload = null) => {
        setProcessingIds(prev => new Set(prev).add(id));
        try {
            const updateData = { 
                status: newStatus,
                reviewedAt: new Date()
            };
            if (customPayload) {
                updateData.proposedValue = customPayload;
            }
            await updateDoc(doc(db, 'contributions', id), updateData);
        } catch (error) {
            alert("خطأ: " + error.message);
        }
        setProcessingIds(prev => {
            const newSet = new Set(prev);
            newSet.delete(id);
            return newSet;
        });
    };

    // ── 3. STUDIO PROCESSING OPENER ──────────────────────────────────────────
    const openStudioModal = (item) => {
        setStudioItem(item);
        const p = item.proposedValue || {};
        const brand = p.brand || '';
        const country = p.country && p.country !== 'Unknown' ? p.country : 'Algeria';
        
        let catId = p.category?.id || 'cleanser';
        if (!categoryMap[catId]) catId = 'cleanser';
        const catObj = {
            id: catId,
            label: categoryMap[catId].label,
            icon: categoryMap[catId].icon
        };

        let rawQty = p.quantity || "null";
        let parsedQtyVal = '';
        let parsedQtyUnit = 'ml';
        let parsedIsNull = false;

        if (rawQty === "null" || !rawQty) {
            parsedIsNull = true;
        } else {
            const parts = String(rawQty).split(' ');
            parsedQtyVal = parts[0] || '';
            parsedQtyUnit = parts[1] || 'ml';
        }

        const smartId = p.id || generateSmartId(country, catId, brand, catalogList);
        const priceVal = typeof p.price === 'object' ? (p.price.min || '') : (p.price || '');

        setStudioProduct({
            id: smartId,
            brand: brand,
            name: p.name || '',
            country: country,
            category: catObj,
            qtyVal: parsedQtyVal,
            qtyUnit: parsedQtyUnit,
            isQtyNull: parsedIsNull,
            ingredients: p.ingredients || "",
            image: p.frontImage || p.image || "",
            inciImage: p.inciImage || null,
            marketingClaims: Array.isArray(p.marketingClaims) ? p.marketingClaims.slice(0, 4) : [],
            price: {
                min: priceVal,
                max: p.price?.max || priceVal,
                currency: "DZD"
            },
            targetTypes: Array.isArray(p.targetTypes) ? p.targetTypes : []
        });

        setActiveStudioImage(p.inciImage || p.frontImage || p.image);
    };

    // Helper to build pristine catalog JSON
    const buildStudioPayload = () => {
        if (!studioProduct) return null;
        const qty = studioProduct.isQtyNull ? "null" : (studioProduct.qtyVal ? `${studioProduct.qtyVal} ${studioProduct.qtyUnit}` : "null");
        return {
            id: studioProduct.id,
            brand: (studioProduct.brand || '').trim(),
            name: (studioProduct.name || '').trim(),
            country: studioProduct.country,
            category: studioProduct.category,
            quantity: qty,
            ingredients: (studioProduct.ingredients || '').trim(),
            image: studioProduct.image || null,
            marketingClaims: studioProduct.marketingClaims || [],
            price: {
                min: Number(studioProduct.price?.min) || null,
                max: Number(studioProduct.price?.max) || Number(studioProduct.price?.min) || null,
                currency: "DZD"
            },
            targetTypes: studioProduct.targetTypes || []
        };
    };

    const handleCopyStudioJson = () => {
        const payload = buildStudioPayload();
        if (!payload) return;
        navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
    };

    const handleSaveStudio = async () => {
        const payload = buildStudioPayload();
        if (!payload) return;
        await handleAction(studioItem.id, 'pending', payload);
        setStudioItem(null);
    };

    const handleApproveStudio = async () => {
        const payload = buildStudioPayload();
        if (!payload) return;
        await handleAction(studioItem.id, 'approved', payload);
        setStudioItem(null);
    };

    // ── 4. SIMPLE EDIT MODAL (For simple field updates) ──────────────────────
    const openSimpleEditModal = (item) => {
        setEditingItem(item);
        if (typeof item.proposedValue === 'object' && item.proposedValue !== null) {
            setEditedValue(JSON.parse(JSON.stringify(item.proposedValue)));
        } else {
            setEditedValue(item.proposedValue);
        }
        setEditError("");
    };

    const saveSimpleEdit = async () => {
        try {
            await updateDoc(doc(db, 'contributions', editingItem.id), {
                proposedValue: editedValue
            });
            setEditingItem(null);
        } catch (e) {
            setEditError("حدث خطأ أثناء الحفظ: " + e.message);
        }
    };

    // Bulk Approve
    const handleBulkApprove = async () => {
        if (filteredContributions.length === 0) return;
        if (!window.confirm(`هل أنت متأكد من قبول ${filteredContributions.length} مساهمة فوراً؟`)) return;

        const batch = writeBatch(db);
        const idsToProcess = filteredContributions.map(c => c.id);
        setProcessingIds(new Set([...processingIds, ...idsToProcess]));

        filteredContributions.forEach(c => {
            batch.update(doc(db, 'contributions', c.id), { status: 'approved', reviewedAt: new Date() });
        });

        await batch.commit();
        setProcessingIds(new Set());
    };

    // Filter Logic
    const filteredContributions = useMemo(() => {
        return contributions.filter(c => {
            const product = catalog[c.productId] || {};
            const user = usersData[c.userId] || {};
            const userName = user.settings?.name || '';

            const matchField = filterField === 'all' || c.field === filterField;
            const matchSearch = 
                c.productId?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (product.name && product.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (product.brand && product.brand.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (c.proposedValue?.name && String(c.proposedValue.name).toLowerCase().includes(searchTerm.toLowerCase())) ||
                (c.proposedValue?.brand && String(c.proposedValue.brand).toLowerCase().includes(searchTerm.toLowerCase())) ||
                (c.proposedValue?.id && String(c.proposedValue.id).toLowerCase().includes(searchTerm.toLowerCase()));
            
            return matchField && matchSearch;
        });
    }, [contributions, catalog, usersData, filterField, searchTerm]);

    const getFieldMeta = (field, item) => {
        const isQuick = item?.submissionType === 'photos_only' || item?.proposedValue?.submissionType === 'photos_only' || !!item?.proposedValue?.inciImage;

        switch(field) {
            case 'new_product': 
                return { 
                    icon: isQuick ? <FaBolt /> : <FaBoxOpen />, 
                    color: isQuick ? '#8b5cf6' : '#ec4899', 
                    label: isQuick ? '⚡ منتج جديد (بالصور)' : '✨ منتج جديد كلياً', 
                    bg: isQuick ? 'rgba(139, 92, 246, 0.1)' : 'rgba(236, 72, 153, 0.1)',
                };
            case 'ingredients': 
                return { icon: <FaFlask />, color: '#10b981', label: '🧪 المكونات (INCI)', bg: 'rgba(16, 185, 129, 0.1)' };
            case 'price': 
                return { icon: <FaMoneyBillWave />, color: '#f59e0b', label: '💰 السعر', bg: 'rgba(245, 158, 11, 0.1)' };
            case 'marketingClaims': 
                return { icon: <FaShieldAlt />, color: '#8b5cf6', label: '🛡️ المميزات (Claims)', bg: 'rgba(139, 92, 246, 0.1)' };
            case 'targetTypes': 
                return { icon: <FaUsers />, color: '#0ea5e9', label: '🎯 الفئة المستهدفة', bg: 'rgba(14, 165, 233, 0.1)' };
            case 'quantity': 
                return { icon: <FaRuler />, color: '#f97316', label: '📦 الحجم/الكمية', bg: 'rgba(249, 115, 22, 0.1)' };
            default: 
                return { icon: <FaBoxOpen />, color: '#64748b', label: 'تحديث بيانات', bg: 'rgba(100, 116, 139, 0.1)' };
        }
    };

    // Safe Formatter: Prevents React Child Object Crash
    const formatValue = (val) => {
        if (val === null || val === undefined) return '❓ غير متوفر';
        if (Array.isArray(val)) {
            if (val.length === 0) return '❌ لا يوجد';
            return val.map(v => `✨ ${v}`).join('، ');
        }
        if (typeof val === 'object') {
            if (val.min !== undefined || val.max !== undefined) {
                const min = val.min ?? '?';
                const max = val.max ?? '?';
                const currency = val.currency || 'DZD';
                if (min === max || max === '?') return `${min} ${currency}`;
                return `${min} - ${max} ${currency}`;
            }
            if (val.label) return val.label;
            return JSON.stringify(val);
        }
        return String(val);
    };

    // New Product Card Component (Supports Photos Mode)
    const NewProductViewer = ({ productData }) => {
        if (!productData) return null;
        const isPhotosOnly = productData.submissionType === 'photos_only' || !!productData.inciImage;
        
        return (
            <div style={{ 
                background: isPhotosOnly ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(16, 185, 129, 0.08) 100%)' : 'linear-gradient(135deg, rgba(236, 72, 153, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)', 
                border: `1px solid ${isPhotosOnly ? 'rgba(139, 92, 246, 0.35)' : 'rgba(236, 72, 153, 0.3)'}`, 
                borderRadius: '16px', 
                padding: '16px' 
            }}>
                <div style={{ color: isPhotosOnly ? '#a78bfa' : '#ec4899', fontWeight: 'bold', marginBottom: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {isPhotosOnly ? <FaBolt /> : <FaBoxOpen />} {isPhotosOnly ? 'منتج مقترح (وضع الصور السريع)' : 'منتج جديد مقترح'}
                    </span>
                    {productData.id && (
                        <span style={{ fontSize: '0.7rem', color: '#38bdf8', fontFamily: 'monospace' }}>ID: {productData.id}</span>
                    )}
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginBottom: '12px' }}>
                    <div style={{ background: 'rgba(0,0,0,0.2)', padding: '8px', borderRadius: '8px' }}>
                        <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginBottom: '4px' }}>🏷️ البراند</div>
                        <div style={{ color: '#f8fafc', fontWeight: 'bold' }}>{productData.brand || '❌ غير محدد'}</div>
                    </div>
                    <div style={{ background: 'rgba(0,0,0,0.2)', padding: '8px', borderRadius: '8px' }}>
                        <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginBottom: '4px' }}>📝 الاسم</div>
                        <div style={{ color: '#f8fafc', fontWeight: 'bold' }}>{productData.name || '❌ غير محدد'}</div>
                    </div>
                    <div style={{ background: 'rgba(0,0,0,0.2)', padding: '8px', borderRadius: '8px' }}>
                        <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginBottom: '4px' }}>📂 الفئة</div>
                        <div style={{ color: '#f8fafc' }}>{productData.category?.label || '❌ غير محدد'}</div>
                    </div>
                    <div style={{ background: 'rgba(0,0,0,0.2)', padding: '8px', borderRadius: '8px' }}>
                        <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginBottom: '4px' }}>🌍 بلد المنشأ</div>
                        <div style={{ color: '#f8fafc' }}>{productData.country || '❌ غير محدد'}</div>
                    </div>
                    <div style={{ background: 'rgba(0,0,0,0.2)', padding: '8px', borderRadius: '8px' }}>
                        <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginBottom: '4px' }}>💰 السعر</div>
                        <div style={{ color: '#f59e0b', fontWeight: 'bold' }}>{formatValue(productData.price)}</div>
                    </div>
                    <div style={{ background: 'rgba(0,0,0,0.2)', padding: '8px', borderRadius: '8px' }}>
                        <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginBottom: '4px' }}>📦 الحجم</div>
                        <div style={{ color: '#f8fafc' }}>{productData.quantity || '❌ غير محدد'}</div>
                    </div>
                </div>

                {/* Dual Photos for Fast Mode */}
                {isPhotosOnly && (
                    <div style={{ marginBottom: '12px' }}>
                        <div style={{ fontSize: '0.7rem', color: '#cbd5e1', fontWeight: 'bold', marginBottom: '6px' }}>
                            📸 الصور المرفوعة (اضغط لتكبير الصورة):
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                            <div 
                                onClick={() => (productData.frontImage || productData.image) && setPreviewImage(productData.frontImage || productData.image)}
                                style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid #334155', borderRadius: '8px', padding: '6px', textAlign: 'center', cursor: 'pointer' }}
                            >
                                <div style={{ fontSize: '0.65rem', color: '#10b981', marginBottom: '4px', fontWeight: 'bold' }}>1. واجهة المنتج</div>
                                {(productData.frontImage || productData.image) ? (
                                    <img src={productData.frontImage || productData.image} alt="Front" style={{ width: '100%', height: '80px', objectFit: 'cover', borderRadius: '6px' }} />
                                ) : <span style={{ color: '#64748b', fontSize: '0.7rem' }}>لا توجد صورة</span>}
                            </div>
                            <div 
                                onClick={() => productData.inciImage && setPreviewImage(productData.inciImage)}
                                style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid #334155', borderRadius: '8px', padding: '6px', textAlign: 'center', cursor: 'pointer' }}
                            >
                                <div style={{ fontSize: '0.65rem', color: '#a78bfa', marginBottom: '4px', fontWeight: 'bold' }}>2. قائمة المكونات (INCI)</div>
                                {productData.inciImage ? (
                                    <img src={productData.inciImage} alt="INCI" style={{ width: '100%', height: '80px', objectFit: 'cover', borderRadius: '6px' }} />
                                ) : <span style={{ color: '#64748b', fontSize: '0.7rem' }}>لا توجد صورة</span>}
                            </div>
                        </div>
                    </div>
                )}
                
                {productData.ingredients ? (
                    <div style={{ marginTop: '10px', padding: '10px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>
                        <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginBottom: '4px' }}>🧪 المكونات (INCI)</div>
                        <div style={{ color: '#cbd5e1', fontSize: '0.8rem', lineHeight: '1.4', maxHeight: '70px', overflow: 'auto' }}>
                            {productData.ingredients}
                        </div>
                    </div>
                ) : isPhotosOnly ? (
                    <div style={{ marginTop: '8px', padding: '8px', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '6px', fontSize: '0.7rem', color: '#fde68a' }}>
                        ⚠️ المكونات متوفرة في صورة INCI أعلاه. اضغط على <b>"استوديو المعالجة ⚡"</b> لتفريغها وتوليد الـ ID.
                    </div>
                ) : null}
            </div>
        );
    };

    // Diff Viewer
    const DiffViewer = ({ oldValue, newValue, field, productData }) => {
        if (field === 'new_product' || productData?.submissionType === 'photos_only') {
            return <NewProductViewer productData={productData || newValue} />;
        }

        const oldStr = formatValue(oldValue);
        const newStr = formatValue(newValue);

        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '10px', borderRadius: '10px' }}>
                    <div style={{ fontWeight: 'bold', fontSize: '0.75rem', color: '#ef4444' }}>القيمة الحالية:</div>
                    <div style={{ color: '#fca5a5', fontSize: '0.85rem', textDecoration: 'line-through' }}>{oldStr}</div>
                </div>
                <div style={{ alignSelf: 'center', color: '#64748b' }}><FaExchangeAlt size={12} /></div>
                <div style={{ background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '10px', borderRadius: '10px' }}>
                    <div style={{ fontWeight: 'bold', fontSize: '0.75rem', color: '#10b981' }}>القيمة المقترحة:</div>
                    <div style={{ color: '#6ee7b7', fontSize: '0.85rem' }}>{newStr}</div>
                </div>
            </div>
        );
    };
    
    if (loadingFirebase || loadingCatalog) {
        return (
            <div style={{ height: '100vh', background: '#0f172a', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                <FaSpinner className="spinning" size={45} color="#34d399"/>
                <span style={{ marginTop: '15px', color: '#94a3b8' }}>تهيئة معمل المراجعة...</span>
            </div>
        );
    }

    return (
        <div style={{ padding: '20px', background: '#0f172a', minHeight: '100vh', fontFamily: 'Tajawal, sans-serif', color: '#f8fafc' }}>
            <style>{`
                button, input, textarea, select { font-family: inherit; }
                ::-webkit-scrollbar { width: 6px; height: 6px; }
                ::-webkit-scrollbar-thumb { background: #334155; border-radius: 4px; }
            `}</style>
            
            {/* Header */}
            <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '25px', flexWrap: 'wrap', gap: '15px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <button 
                        onClick={() => navigate('/wathiq-admin')} 
                        style={{ background: '#1e293b', border: '1px solid #334155', color: '#f8fafc', padding: '10px 15px', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                        <FaArrowRight /> رجوع
                    </button>
                    <div>
                        <h1 style={{ margin: 0, color: '#f8fafc', fontSize: '1.6rem', fontWeight: 'bold' }}>معمل مراجعة البيانات</h1>
                        <p style={{ margin: '5px 0 0 0', color: '#94a3b8', fontSize: '0.85rem' }}>راجع، قارن، وعالج مساهمات المجتمع وفق معيار JSON الكتالوج الرسمي.</p>
                    </div>
                </div>
            </header>

            {/* Stats Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 140px), 1fr))', gap: '14px', marginBottom: '22px' }}>
                <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '16px', padding: '14px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', width: 42, height: 42, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}><FaHistory /></div>
                    <div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.total}</div>
                        <div style={{ color: '#94a3b8', fontSize: '0.75rem' }}>إجمالي المعلق</div>
                    </div>
                </div>
                <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '16px', padding: '14px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ background: 'rgba(236, 72, 153, 0.1)', color: '#ec4899', width: 42, height: 42, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}><FaBoxOpen /></div>
                    <div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.newProducts}</div>
                        <div style={{ color: '#94a3b8', fontSize: '0.75rem' }}>منتجات جديدة</div>
                    </div>
                </div>
                <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '16px', padding: '14px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', width: 42, height: 42, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}><FaFlask /></div>
                    <div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.ingredients}</div>
                        <div style={{ color: '#94a3b8', fontSize: '0.75rem' }}>مكونات</div>
                    </div>
                </div>
                <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '16px', padding: '14px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', width: 42, height: 42, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}><FaMoneyBillWave /></div>
                    <div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.prices}</div>
                        <div style={{ color: '#94a3b8', fontSize: '0.75rem' }}>تحديثات أسعار</div>
                    </div>
                </div>
            </div>

            {/* Smart Toolbar */}
            <div style={{ background: '#1e293b', border: '1px solid #334155', padding: '14px 18px', borderRadius: '16px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', marginBottom: '22px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 2, background: '#0f172a', border: '1px solid #334155', padding: '10px 14px', borderRadius: '12px' }}>
                    <FaFilter color="#64748b" />
                    <input 
                        style={{ background: 'transparent', border: 'none', outline: 'none', color: '#f8fafc', width: '100%', fontSize: '0.9rem' }}
                        placeholder="ابحث باسم المنتج، الماركة، المعرف الذكي، أو المساهم..." 
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
                
                <div style={{ display: 'flex', gap: '10px', flex: 1, minWidth: '250px' }}>
                    <select 
                        style={{ flex: 1, background: '#0f172a', border: '1px solid #334155', color: '#f8fafc', padding: '10px 14px', borderRadius: '12px', outline: 'none', cursor: 'pointer' }}
                        value={filterField}
                        onChange={e => setFilterField(e.target.value)}
                    >
                        <option value="all">🌐 عرض كل الحقول</option>
                        <option value="new_product">✨ منتجات جديدة (بالصور والمفصلة)</option>
                        <option value="ingredients">🧪 المكونات</option>
                        <option value="price">💰 الأسعار</option>
                        <option value="marketingClaims">🛡️ المميزات</option>
                        <option value="targetTypes">🎯 الفئة المستهدفة</option>
                        <option value="quantity">📦 الحجم</option>
                    </select>

                    <button 
                        onClick={handleBulkApprove}
                        style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: 'white', border: 'none', padding: '0 20px', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', opacity: filteredContributions.length === 0 ? 0.5 : 1 }}
                        disabled={filteredContributions.length === 0}
                    >
                        <FaCheckDouble /> قبول الكل ({filteredContributions.length})
                    </button>
                </div>
            </div>

            {/* Contributions Grid */}
            {filteredContributions.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 20px', border: '1px dashed #334155', borderRadius: '20px' }}>
                    <FaBoxOpen size={60} color="#334155" style={{ marginBottom: '15px' }} />
                    <h3 style={{ color: '#94a3b8', margin: 0 }}>صندوق الوارد فارغ</h3>
                    <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '10px' }}>لا توجد مساهمات تطابق شروط الفلترة الحالية.</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))', gap: '20px' }}>
                    <AnimatePresence>
                        {filteredContributions.map(item => {
                            const meta = getFieldMeta(item.field, item);
                            const product = catalog[item.productId];
                            const isProcessing = processingIds.has(item.id);
                            
                            const user = usersData[item.userId] || {};
                            const userName = user.settings?.name || 'مستخدم مسجل';
                            const userPoints = user.points || 0;
                            const levelData = getUserLevel(userPoints);

                            const isProduct = item.field === 'new_product' || item.submissionType === 'photos_only' || typeof item.proposedValue === 'object';

                            return (
                                <motion.div 
                                    key={item.id} 
                                    initial={{ opacity: 0, y: 20 }} 
                                    animate={{ opacity: 1, y: 0 }} 
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    style={{ 
                                        background: '#1e293b', 
                                        border: `1px solid ${meta.color}40`, 
                                        borderRadius: '20px', 
                                        overflow: 'hidden',
                                        position: 'relative',
                                        boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
                                        display: 'flex', 
                                        flexDirection: 'column'
                                    }}
                                >
                                    {/* Loading Overlay */}
                                    {isProcessing && (
                                        <div style={{ position: 'absolute', inset: 0, background: 'rgba(15,23,42,0.9)', zIndex: 10, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', backdropFilter: 'blur(4px)' }}>
                                            <FaSpinner className="spinning" color="#10b981" size={30} />
                                            <span style={{ color: '#10b981', marginTop: '10px', fontSize: '0.9rem', fontWeight: 'bold' }}>جاري الحفظ...</span>
                                        </div>
                                    )}

                                    {/* Card Header */}
                                    <div style={{ background: meta.bg, padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${meta.color}30` }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: meta.color, fontWeight: 'bold', fontSize: '0.9rem' }}>
                                            {meta.icon} {meta.label}
                                        </div>
                                        <div style={{ fontSize: '0.7rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                            <FaClock /> {item.createdAt?.toDate ? item.createdAt.toDate().toLocaleString('ar-DZ', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) : 'الآن'}
                                        </div>
                                    </div>

                                    {/* Product Context Area */}
                                    <div style={{ padding: '18px', flex: 1 }}>
                                        {item.field !== 'new_product' && !item.submissionType && (
                                            <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px dashed #334155' }}>
                                                <div style={{ width: 55, height: 55, background: '#0f172a', borderRadius: '12px', border: '1px solid #334155', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
                                                    {product?.image ? (
                                                        <img src={product.image} alt="" style={{ width: '80%', height: '80%', objectFit: 'contain' }} />
                                                    ) : (
                                                        <FaImage color="#64748b" size={22} />
                                                    )}
                                                </div>
                                                <div style={{ flex: 1, overflow: 'hidden' }}>
                                                    <div style={{ color: '#3b82f6', fontSize: '0.7rem', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '4px' }}>
                                                        {product?.brand || 'علامة تجارية غير معروفة'}
                                                    </div>
                                                    <div style={{ color: '#f8fafc', fontSize: '0.9rem', fontWeight: 'bold', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                                                        {product?.name || 'منتج غير معروف'}
                                                    </div>
                                                    <div style={{ color: '#64748b', fontSize: '0.65rem', marginTop: '4px', fontFamily: 'monospace' }}>
                                                        ID: {item.productId}
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Diff / New Product Viewer */}
                                        <div>
                                            <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <FaExchangeAlt size={10} /> بيانات المساهمة:
                                            </div>
                                            <DiffViewer 
                                                oldValue={product ? product[item.field] : null} 
                                                newValue={item.proposedValue} 
                                                field={item.field}
                                                productData={item.field === 'new_product' ? item.proposedValue : null}
                                            />
                                        </div>
                                    </div>

                                    {/* User Profile Footer & Actions */}
                                    <div style={{ background: '#0f172a', padding: '14px 18px', borderTop: '1px solid #334155' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <div style={{ width: 36, height: 36, background: '#1e293b', borderRadius: '10px', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#cbd5e1', border: '1px solid #334155', fontSize: '0.95rem', fontWeight: 'bold' }}>
                                                    {userName.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div style={{ color: '#f8fafc', fontSize: '0.85rem', fontWeight: 'bold' }}>{userName}</div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px' }}>
                                                        <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                                                            <FaStar style={{ color: '#f59e0b', marginRight: '2px' }} /> {userPoints} نقطة
                                                        </span>
                                                        <span style={{ fontSize: '0.6rem', background: levelData.bg, color: levelData.color, padding: '2px 6px', borderRadius: '6px', fontWeight: 'bold' }}>
                                                            {levelData.icon} {levelData.name}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                            <button 
                                                onClick={() => handleAction(item.id, 'declined')}
                                                style={{ flex: 1, minWidth: '70px', background: 'transparent', border: '1px solid #ef4444', color: '#ef4444', padding: '9px', borderRadius: '10px', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: 'bold' }}
                                            >
                                                <FaTimes /> رفض
                                            </button>

                                            {/* If it's a new product -> Open Studio. If simple update -> Open simple edit */}
                                            {isProduct ? (
                                                <button 
                                                    onClick={() => openStudioModal(item)}
                                                    style={{ flex: 1.5, minWidth: '110px', background: '#3b82f6', border: 'none', color: '#fff', padding: '9px', borderRadius: '10px', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: 'bold' }}
                                                >
                                                    <FaBolt /> استوديو المعالجة ⚡
                                                </button>
                                            ) : (
                                                <button 
                                                    onClick={() => openSimpleEditModal(item)}
                                                    style={{ flex: 1, minWidth: '70px', background: 'transparent', border: '1px solid #3b82f6', color: '#3b82f6', padding: '9px', borderRadius: '10px', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: 'bold' }}
                                                >
                                                    <FaEdit /> تعديل
                                                </button>
                                            )}

                                            <button 
                                                onClick={() => handleAction(item.id, 'approved')}
                                                style={{ flex: 1.5, minWidth: '90px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', border: 'none', color: '#fff', padding: '9px', borderRadius: '10px', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: 'bold' }}
                                            >
                                                <FaCheck /> اعتماد
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>
            )}

            {/* ── MODAL 1: THE DATA PROCESSING STUDIO (FOR NEW PRODUCTS & PHOTOS) ── */}
            <AnimatePresence>
                {studioItem && studioProduct && (
                    <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }} 
                        exit={{ opacity: 0 }}
                        style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.85)', backdropFilter: 'blur(6px)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '16px' }}
                    >
                        <motion.div 
                            initial={{ y: 25, scale: 0.98 }} 
                            animate={{ y: 0, scale: 1 }} 
                            exit={{ y: 25, scale: 0.98 }}
                            style={{ 
                                background: '#1e293b', 
                                border: '1px solid #334155', 
                                borderRadius: '18px', 
                                width: '100%', 
                                maxWidth: '1160px', 
                                maxHeight: '94vh', 
                                display: 'flex', 
                                flexDirection: 'column', 
                                overflow: 'hidden', 
                                boxShadow: '0 25px 50px rgba(0,0,0,0.5)' 
                            }}
                        >
                            {/* Studio Header */}
                            <div style={{ padding: '14px 20px', borderBottom: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#0f172a' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <FaBolt color="#a78bfa" size={18} />
                                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 'bold', color: '#f8fafc' }}>
                                        استوديو معالجة وتدقيق بيانات المنتج (JSON Studio)
                                    </h3>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <button 
                                        onClick={handleCopyStudioJson}
                                        style={{ background: copySuccess ? '#10b981' : '#334155', border: 'none', color: '#fff', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}
                                    >
                                        {copySuccess ? <FaCheckCircle /> : <FaCopy />}
                                        {copySuccess ? 'تم النسخ!' : 'نسخ كـ JSON جاهز'}
                                    </button>
                                    <button 
                                        onClick={() => setStudioItem(null)} 
                                        style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '1.2rem', cursor: 'pointer' }}
                                    >
                                        ✕
                                    </button>
                                </div>
                            </div>

                            {/* Studio 2-Column Workspace */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(330px, 420px) 1fr', flex: 1, overflow: 'hidden' }}>
                                
                                {/* Left Column: Photo Workspace with INCI Zoom */}
                                <div style={{ background: '#0f172a', borderLeft: '1px solid #334155', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#94a3b8' }}>🔍 معاينة الصور للمطابقة والتفريغ:</span>
                                        <div style={{ display: 'flex', gap: '6px' }}>
                                            {studioProduct.inciImage && (
                                                <button 
                                                    onClick={() => setActiveStudioImage(studioProduct.inciImage)}
                                                    style={{ background: activeStudioImage === studioProduct.inciImage ? '#8b5cf6' : '#1e293b', border: '1px solid #334155', color: '#fff', fontSize: '0.7rem', padding: '4px 8px', borderRadius: '6px', cursor: 'pointer' }}
                                                >
                                                    المكونات (INCI)
                                                </button>
                                            )}
                                            {studioProduct.image && (
                                                <button 
                                                    onClick={() => setActiveStudioImage(studioProduct.image)}
                                                    style={{ background: activeStudioImage === studioProduct.image ? '#38bdf8' : '#1e293b', border: '1px solid #334155', color: '#fff', fontSize: '0.7rem', padding: '4px 8px', borderRadius: '6px', cursor: 'pointer' }}
                                                >
                                                    الواجهة
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <div style={{ flex: 1, minHeight: '320px', background: '#020617', borderRadius: '12px', border: '1px solid #1e293b', overflow: 'hidden', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        {activeStudioImage ? (
                                            <img 
                                                src={activeStudioImage} 
                                                alt="Inspector" 
                                                style={{ width: '100%', height: '100%', objectFit: 'contain', cursor: 'zoom-in' }} 
                                                onClick={() => setPreviewImage(activeStudioImage)}
                                            />
                                        ) : (
                                            <span style={{ color: '#64748b', fontSize: '0.8rem' }}>لا توجد صورة محددة</span>
                                        )}
                                    </div>
                                    <span style={{ fontSize: '0.7rem', color: '#64748b', textAlign: 'center' }}>اضغط على الصورة لتكبيرها وفحص النص الصغير</span>
                                </div>

                                {/* Right Column: Structured Data Form */}
                                <div style={{ padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                    
                                    {/* Row 1: Smart ID, Country, Brand, Name */}
                                    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.9fr 1.1fr 1.4fr', gap: '10px' }}>
                                        <div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                                <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>المعرف الذكي (Smart ID)</label>
                                                <button 
                                                    onClick={() => setStudioProduct(prev => ({ ...prev, id: generateSmartId(prev.country, prev.category?.id, prev.brand, catalogList) }))}
                                                    style={{ background: 'transparent', border: 'none', color: '#38bdf8', fontSize: '0.7rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '2px' }}
                                                >
                                                    <FaMagic size={9} /> توليد
                                                </button>
                                            </div>
                                            <input 
                                                value={studioProduct.id} 
                                                onChange={e => setStudioProduct({ ...studioProduct, id: e.target.value })}
                                                style={{ width: '100%', background: '#0f172a', border: '1px solid #c7d2fe', borderRadius: '8px', padding: '8px 10px', color: '#818cf8', fontWeight: 'bold', fontSize: '0.85rem', direction: 'ltr', textAlign: 'left' }}
                                            />
                                        </div>

                                        <div>
                                            <label style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>البلد (Country)</label>
                                            <select 
                                                value={studioProduct.country} 
                                                onChange={e => {
                                                    const newCountry = e.target.value;
                                                    const newId = generateSmartId(newCountry, studioProduct.category?.id, studioProduct.brand, catalogList);
                                                    setStudioProduct(prev => ({ ...prev, country: newCountry, id: newId }));
                                                }}
                                                style={{ width: '100%', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', padding: '8px 10px', color: '#f8fafc', fontSize: '0.85rem' }}
                                            >
                                                {Object.keys(idCountryMap).map(c => (
                                                    <option key={c} value={c}>{c === 'Algeria' ? 'الجزائر (DZ)' : c === 'France' ? 'فرنسا (FR)' : c === 'Korea' ? 'كوريا (KR)' : c === 'USA' ? 'أمريكا (US)' : c === 'Turkey' ? 'تركيا (TR)' : 'أخرى (OT)'}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>البراند (Brand)</label>
                                            <input 
                                                value={studioProduct.brand} 
                                                list="studioBrandsList"
                                                onChange={e => {
                                                    const newBrand = e.target.value;
                                                    const newId = generateSmartId(studioProduct.country, studioProduct.category?.id, newBrand, catalogList);
                                                    setStudioProduct(prev => ({ ...prev, brand: newBrand, id: newId }));
                                                }}
                                                placeholder="العلامة التجارية..."
                                                style={{ width: '100%', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', padding: '8px 10px', color: '#f8fafc', fontSize: '0.85rem', fontWeight: 'bold' }}
                                            />
                                            <datalist id="studioBrandsList">
                                                {(countryBrands[studioProduct.country] || []).map(b => (
                                                    <option key={b} value={b} />
                                                ))}
                                            </datalist>
                                        </div>

                                        <div>
                                            <label style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>اسم المنتج (Name)</label>
                                            <input 
                                                value={studioProduct.name} 
                                                onChange={e => setStudioProduct({ ...studioProduct, name: e.target.value })}
                                                placeholder="مثال: قناع الطين الاخضر"
                                                style={{ width: '100%', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', padding: '8px 10px', color: '#f8fafc', fontSize: '0.85rem', fontWeight: 'bold' }}
                                            />
                                        </div>
                                    </div>

                                    {/* Row 2: Category, Quantity, Price */}
                                    <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1.3fr 1.2fr', gap: '10px' }}>
                                        <div>
                                            <label style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>الفئة (Category)</label>
                                            <select 
                                                value={studioProduct.category?.id} 
                                                onChange={e => {
                                                    const newCatId = e.target.value;
                                                    const newCat = { id: newCatId, label: categoryMap[newCatId].label, icon: categoryMap[newCatId].icon };
                                                    const newId = generateSmartId(studioProduct.country, newCatId, studioProduct.brand, catalogList);
                                                    setStudioProduct(prev => ({ ...prev, category: newCat, id: newId }));
                                                }}
                                                style={{ width: '100%', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', padding: '8px 10px', color: '#f8fafc', fontSize: '0.85rem' }}
                                            >
                                                {Object.entries(categoryMap).map(([id, cat]) => (
                                                    <option key={id} value={id}>
                                                        {cat.label} ({idCategoryMap[id]})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                                <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>الكمية/الحجم (Quantity)</label>
                                                <label style={{ fontSize: '0.7rem', color: '#94a3b8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    <input 
                                                        type="checkbox" 
                                                        checked={studioProduct.isQtyNull} 
                                                        onChange={e => setStudioProduct(prev => ({ ...prev, isQtyNull: e.target.checked }))} 
                                                    />
                                                    بدون كمية (null)
                                                </label>
                                            </div>
                                            <div style={{ display: 'flex', gap: '6px' }}>
                                                <input 
                                                    type="number"
                                                    value={studioProduct.qtyVal}
                                                    disabled={studioProduct.isQtyNull}
                                                    onChange={e => setStudioProduct(prev => ({ ...prev, qtyVal: e.target.value }))}
                                                    placeholder="200"
                                                    style={{ flex: 1, background: studioProduct.isQtyNull ? '#1e293b' : '#0f172a', border: '1px solid #334155', borderRadius: '8px', padding: '8px 10px', color: '#f8fafc', fontSize: '0.85rem' }}
                                                />
                                                <select 
                                                    value={studioProduct.qtyUnit}
                                                    disabled={studioProduct.isQtyNull}
                                                    onChange={e => setStudioProduct(prev => ({ ...prev, qtyUnit: e.target.value }))}
                                                    style={{ width: '65px', background: studioProduct.isQtyNull ? '#1e293b' : '#0f172a', border: '1px solid #334155', borderRadius: '8px', padding: '8px 4px', color: '#f8fafc', fontSize: '0.85rem' }}
                                                >
                                                    <option value="ml">ml</option>
                                                    <option value="g">g</option>
                                                    <option value="L">L</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div>
                                            <label style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>السعر التقريبي DZD (Price)</label>
                                            <div style={{ display: 'flex', gap: '6px' }}>
                                                <input 
                                                    type="number"
                                                    value={studioProduct.price?.min ?? ''} 
                                                    onChange={e => {
                                                        const val = e.target.value;
                                                        setStudioProduct({ 
                                                            ...studioProduct, 
                                                            price: { min: val, max: studioProduct.price?.max || val, currency: "DZD" } 
                                                        });
                                                    }}
                                                    placeholder="أدنى"
                                                    style={{ flex: 1, background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', padding: '8px 10px', color: '#34d399', fontWeight: 'bold', fontSize: '0.85rem' }}
                                                />
                                                <input 
                                                    type="number"
                                                    value={studioProduct.price?.max ?? ''} 
                                                    onChange={e => {
                                                        const val = e.target.value;
                                                        setStudioProduct({ 
                                                            ...studioProduct, 
                                                            price: { min: studioProduct.price?.min || val, max: val, currency: "DZD" } 
                                                        });
                                                    }}
                                                    placeholder="أقصى"
                                                    style={{ flex: 1, background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', padding: '8px 10px', color: '#34d399', fontWeight: 'bold', fontSize: '0.85rem' }}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Row 3: Ingredients Textarea with Clean Button */}
                                    <div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                            <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>🧪 قائمة المكونات كاملة (Ingredients INCI)</label>
                                            <button 
                                                onClick={() => {
                                                    if (!studioProduct.ingredients) return;
                                                    const cleaned = studioProduct.ingredients.replace(/[\n\r]+/g, ', ').replace(/\s*,\s*/g, ', ').replace(/\.{2,}/g, '.').trim();
                                                    setStudioProduct(prev => ({ ...prev, ingredients: cleaned }));
                                                }}
                                                style={{ background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.3)', color: '#38bdf8', padding: '2px 8px', borderRadius: '6px', fontSize: '0.7rem', cursor: 'pointer' }}
                                            >
                                                ✨ تنظيف الفواصل والمسافات
                                            </button>
                                        </div>
                                        <textarea 
                                            value={studioProduct.ingredients} 
                                            onChange={e => setStudioProduct({ ...studioProduct, ingredients: e.target.value })}
                                            placeholder="Aqua, Glycerin, Niacinamide, Kaolin..."
                                            style={{ width: '100%', minHeight: '85px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', padding: '10px', color: '#f8fafc', fontSize: '0.85rem', lineHeight: '1.5', resize: 'vertical', direction: 'ltr', textAlign: 'left' }}
                                        />
                                    </div>

                                    {/* Row 4: Target Types */}
                                    <div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                                            <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>🎯 الفئة المستهدفة (Target Types):</label>
                                            <div style={{ display: 'flex', gap: '6px' }}>
                                                <button 
                                                    onClick={() => {
                                                        const current = studioProduct.targetTypes || [];
                                                        const allSelected = skinTargetValues.every(val => current.includes(val));
                                                        setStudioProduct(prev => ({
                                                            ...prev,
                                                            targetTypes: allSelected ? current.filter(val => !skinTargetValues.includes(val)) : [...current, ...skinTargetValues.filter(v => !current.includes(v))]
                                                        }));
                                                    }}
                                                    style={{ background: '#0f172a', border: '1px solid #0284c7', color: '#38bdf8', fontSize: '0.65rem', padding: '2px 8px', borderRadius: '6px', cursor: 'pointer' }}
                                                >
                                                    كل أنواع البشرة
                                                </button>
                                                <button 
                                                    onClick={() => {
                                                        const current = studioProduct.targetTypes || [];
                                                        const allSelected = hairTargetValues.every(val => current.includes(val));
                                                        setStudioProduct(prev => ({
                                                            ...prev,
                                                            targetTypes: allSelected ? current.filter(val => !hairTargetValues.includes(val)) : [...current, ...hairTargetValues.filter(v => !current.includes(v))]
                                                        }));
                                                    }}
                                                    style={{ background: '#0f172a', border: '1px solid #0284c7', color: '#38bdf8', fontSize: '0.65rem', padding: '2px 8px', borderRadius: '6px', cursor: 'pointer' }}
                                                >
                                                    كل أنواع الشعر
                                                </button>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                            {[...skinTargetValues, ...hairTargetValues].map(t => {
                                                const active = studioProduct.targetTypes?.includes(t);
                                                return (
                                                    <button 
                                                        key={t}
                                                        onClick={() => {
                                                            const arr = studioProduct.targetTypes || [];
                                                            setStudioProduct({
                                                                ...studioProduct,
                                                                targetTypes: arr.includes(t) ? arr.filter(i => i !== t) : [...arr, t]
                                                            });
                                                        }}
                                                        style={{ 
                                                            background: active ? '#0284c7' : '#0f172a', 
                                                            color: active ? '#fff' : '#94a3b8', 
                                                            border: `1px solid ${active ? '#38bdf8' : '#334155'}`, 
                                                            padding: '4px 10px', 
                                                            borderRadius: '6px', 
                                                            fontSize: '0.75rem', 
                                                            cursor: 'pointer' 
                                                        }}
                                                    >
                                                        {active ? '✓ ' : '+ '}{t}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Row 5: Grouped Marketing Claims */}
                                    <div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                                            <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                                                🛡️ الادعاءات التسويقية (Marketing Claims) - {studioProduct.marketingClaims?.length || 0}/4 مختارة:
                                            </label>
                                        </div>

                                        <div style={{ display: 'flex', gap: '4px', background: '#0f172a', padding: '3px', borderRadius: '8px', marginBottom: '8px' }}>
                                            {Object.entries(claimsGroups).map(([key, group]) => (
                                                <button 
                                                    key={key}
                                                    onClick={() => setActiveClaimTab(key)}
                                                    style={{ 
                                                        flex: 1, 
                                                        background: activeClaimTab === key ? '#1e293b' : 'transparent', 
                                                        border: 'none', 
                                                        color: activeClaimTab === key ? '#38bdf8' : '#64748b', 
                                                        padding: '5px 8px', 
                                                        borderRadius: '6px', 
                                                        fontSize: '0.75rem', 
                                                        fontWeight: 'bold', 
                                                        cursor: 'pointer' 
                                                    }}
                                                >
                                                    {group.title}
                                                </button>
                                            ))}
                                        </div>

                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                            {claimsGroups[activeClaimTab].items.map(claim => {
                                                const active = studioProduct.marketingClaims?.includes(claim);
                                                return (
                                                    <button 
                                                        key={claim}
                                                        onClick={() => {
                                                            const arr = studioProduct.marketingClaims || [];
                                                            if (arr.includes(claim)) {
                                                                setStudioProduct({ ...studioProduct, marketingClaims: arr.filter(c => c !== claim) });
                                                            } else {
                                                                if (arr.length >= 4) {
                                                                    alert("الحد الأقصى هو 4 ادعاءات تسويقية للمنتج الواحد.");
                                                                    return;
                                                                }
                                                                setStudioProduct({ ...studioProduct, marketingClaims: [...arr, claim] });
                                                            }
                                                        }}
                                                        style={{ 
                                                            background: active ? '#8b5cf6' : '#0f172a', 
                                                            color: active ? '#fff' : '#94a3b8', 
                                                            border: `1px solid ${active ? '#c4b5fd' : '#334155'}`, 
                                                            padding: '4px 10px', 
                                                            borderRadius: '6px', 
                                                            fontSize: '0.75rem', 
                                                            cursor: 'pointer' 
                                                        }}
                                                    >
                                                        {active ? '✓ ' : '+ '}{claim}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                </div>
                            </div>

                            {/* Studio Footer */}
                            <div style={{ padding: '14px 20px', borderTop: '1px solid #334155', background: '#0f172a', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                                    يتم التحقق من مطابقة معيار JSON الخاص بكتالوج التطبيق تلقائياً.
                                </div>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button 
                                        onClick={() => setStudioItem(null)}
                                        style={{ background: 'transparent', border: '1px solid #64748b', color: '#94a3b8', padding: '8px 18px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.85rem' }}
                                    >
                                        إلغاء
                                    </button>
                                    <button 
                                        onClick={handleSaveStudio}
                                        style={{ background: '#3b82f6', border: 'none', color: '#fff', padding: '8px 18px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}
                                    >
                                        <FaSave /> حفظ في المعلقات
                                    </button>
                                    <button 
                                        onClick={handleApproveStudio}
                                        style={{ background: '#10b981', border: 'none', color: '#fff', padding: '8px 22px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}
                                    >
                                        <FaCheck /> حفظ واعتماد فوري للكتالوج
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── MODAL 2: SIMPLE QUICK EDIT MODAL (FOR OLD / SIMPLE CONTRIBUTIONS) ── */}
            <AnimatePresence>
                {editingItem && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(5px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px' }}
                    >
                        <motion.div 
                            initial={{ y: 40, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 40, opacity: 0 }}
                            style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '20px', padding: '25px', width: '100%', maxWidth: '520px', boxShadow: '0 20px 40px rgba(0,0,0,0.3)' }}
                        >
                            <h3 style={{ margin: '0 0 15px 0', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <FaEdit color="#3b82f6" /> تعديل المساهمة
                            </h3>
                            
                            <div style={{ marginBottom: '15px' }}>
                                <label style={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: 'bold' }}>{editingItem.field}:</label>
                                <textarea 
                                    value={typeof editedValue === 'object' ? JSON.stringify(editedValue, null, 2) : editedValue}
                                    onChange={e => {
                                        try {
                                            setEditedValue(JSON.parse(e.target.value));
                                        } catch {
                                            setEditedValue(e.target.value);
                                        }
                                    }}
                                    style={{ width: '100%', minHeight: '120px', background: '#0f172a', border: '1px solid #334155', borderRadius: '12px', padding: '15px', color: '#f8fafc', fontSize: '0.9rem', outline: 'none', resize: 'vertical', marginTop: '6px' }}
                                />
                            </div>
                            
                            {editError && (
                                <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '10px', borderRadius: '8px', fontSize: '0.8rem', marginBottom: '15px' }}>
                                    {editError}
                                </div>
                            )}

                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
                                <button 
                                    onClick={() => setEditingItem(null)}
                                    style={{ background: 'transparent', border: '1px solid #64748b', color: '#94a3b8', padding: '10px 20px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold' }}
                                >
                                    إلغاء
                                </button>
                                <button 
                                    onClick={saveSimpleEdit}
                                    style={{ background: '#3b82f6', border: 'none', color: '#fff', padding: '10px 20px', borderRadius: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 'bold' }}
                                >
                                    <FaSave /> حفظ التعديل
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── MODAL 3: FULL LIGHTBOX MODAL ── */}
            <AnimatePresence>
                {previewImage && (
                    <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }} 
                        exit={{ opacity: 0 }}
                        onClick={() => setPreviewImage(null)}
                        style={{ position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.92)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 2000, padding: '20px', cursor: 'zoom-out' }}
                    >
                        <div style={{ position: 'relative', maxWidth: '90vw', maxHeight: '90vh' }}>
                            <img src={previewImage} alt="Full Preview" style={{ maxWidth: '100%', maxHeight: '85vh', borderRadius: '12px', border: '2px solid #334155' }} />
                            <button 
                                onClick={() => setPreviewImage(null)}
                                style={{ position: 'absolute', top: '-15px', right: '-15px', background: '#ef4444', border: 'none', color: '#fff', width: '32px', height: '32px', borderRadius: '16px', cursor: 'pointer', fontWeight: 'bold' }}
                            >
                                ✕
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ContributionsManager;