/* eslint-disable react-hooks/set-state-in-effect */
// --- START OF FILE SearchHomePage.jsx ---
import React, { useState, useEffect, useLayoutEffect, useRef, useMemo, useReducer, useCallback, useId } from 'react';
import MiniSearch from 'minisearch';
import { createPortal } from 'react-dom';
import { Search, ChevronDown, Package } from 'lucide-react';
import { useLang } from '../context/LangContext';
import wathiqLogo from '../assets/wathiq-logo.png';
import WathiqFooter from './WathiqFooter';
import SEO from './SEO';
import { LandingTicker } from './NewsTicker';
import articlesAr from '../data/articles/ar/index';
import articlesFr from '../data/articles/fr/index';
import articlesEn from '../data/articles/en/index';
import { getClaimsByProductType } from './analysisHelpers';
import analyticsService from '../services/analytics';
import BentoFeaturesSection from './searchhomepage/BentoFeaturesSection';
import TreasureMapSection from './searchhomepage/TreasureMapSection';
import ScientificCitationsSection from './searchhomepage/ScientificCitationsSection';
import AnalysisReportDashboard from './searchhomepage/AnalysisReportDashboard';
import SearchHomeModals from './searchhomepage/SearchHomeModals';

import '../SearchHomePage.css';
import '../LandingPage.css';
import '../HomeEditorialSections.css';
import './Blog/Blog.css';

import arLanding from '../data/translations/landing/ar';
import enLanding from '../data/translations/landing/en';
import frLanding from '../data/translations/landing/fr';

const landingTranslations = { en: enLanding, fr: frLanding, ar: arLanding };
const allArticles = { ar: articlesAr, fr: articlesFr, en: articlesEn };

/* ───────────────────────── Copy ───────────────────────── */
const localTranslations = {
  ar: {
    brand_name: 'وثيق', entrance_h1: 'ابحثي عن منتجك للعناية بالبشرة أو الشعر',
    search_aria: 'ابحثي عن منتج أو صوّري قائمة مكوناته', scan_aria: 'تصوير قائمة المكونات',
    scroll_cue_aria: 'مرّري للأسفل', loader_q_line1: 'هل {product} فعّال',
    loader_q_line2_pre: 'أم مجرد ', loader_q_line2_hot: 'هدر للمال؟', loader_this_product: 'هذا المنتج',
    loader_reading: 'نقرأ قائمة المكونات…', loader_evaluating: 'نقيّم {n} مكوّناً…',
    loader_slow: 'يستغرق وقتاً أطول من المعتاد…', loader_claims: 'نتحقق من ادعاءات المنتج…',
    loader_scoring: 'نحسب الفعالية والأمان…', cancel: 'إلغاء', retry: 'إعادة المحاولة',
    no_ingredients: 'لم نعثر على المكونات. صوّري قائمة المكونات.',
    no_match_row: 'لم يتم العثور على نتائج. صوّري أو الصقي المكونات.', searching_catalog: 'جارٍ البحث في الكتالوج…',
    analyze_as_list: 'تحليل كقائمة مكونات · {n} مكون', found_in_ingredients: 'موجود في المكونات',
    n_ingredients: '{n} مكوّناً', report_end_line: 'حمّلي التطبيق لاكتشاف المزيد من المنتجات',
    error_generic_retry: 'حدث خطأ ما، حاولي مجدداً.', error_not_image: 'هذا الملف ليس صورة. اختاري صورة لقائمة المكونات.',
    error_image_front_label: 'هذه الواجهة الأمامية للمنتج. صوّري قائمة المكونات، وتكون عادةً على ظهر العبوة.',
    error_image_instructions_only: 'الصورة تعرض طريقة الاستعمال أو التحذيرات فقط. صوّري قائمة المكونات.',
    error_image_not_cosmetic: 'لا تبدو هذه الصورة لمنتج تجميلي. جرّبي صورة لقائمة مكونات منتج.',
    error_image_unreadable: 'تعذّرت قراءة الصورة. قرّبي الكاميرا من القائمة في إضاءة جيدة وثبّتي يدك.',
    about: 'حول', blog: 'المدونة', privacy: 'الخصوصية', get_app: 'حمّلي التطبيق',
  },
  en: {
    brand_name: 'Wathiq', entrance_h1: 'Look up your skincare or haircare product',
    search_aria: 'Search a product or scan its ingredient list', scan_aria: 'Scan ingredient list',
    scroll_cue_aria: 'Scroll down', loader_q_line1: 'Is {product} effective,', loader_q_line2_pre: 'or just a ',
    loader_q_line2_hot: 'waste of money?', loader_this_product: 'this product',
    loader_reading: 'Reading the ingredient list…', loader_evaluating: 'Evaluating {n} ingredients…',
    loader_slow: 'Taking longer than usual…', loader_claims: 'Verifying the marketing claims…',
    loader_scoring: 'Scoring efficacy and safety…', cancel: 'Cancel', retry: 'Retry',
    no_ingredients: 'No ingredients found. Scan the ingredient list.',
    no_match_row: 'No match. Scan the ingredient list or paste it.', searching_catalog: 'Searching the catalog…',
    analyze_as_list: 'Analyze as ingredient list · {n} ingredients', found_in_ingredients: 'Found in ingredients',
    n_ingredients: '{n} ingredients', report_end_line: 'Get the app to discover more products',
    error_generic_retry: 'Something went wrong. Please try again.', error_not_image: "That file isn't an image. Choose a photo of the ingredients list.",
    error_image_front_label: "That's the front of the pack. Photograph the ingredients list, usually on the back.",
    error_image_instructions_only: 'This shows directions or warnings, not the ingredients. Photograph the ingredients list.',
    error_image_not_cosmetic: "This doesn't look like a cosmetic product. Try a photo of an ingredients list.",
    error_image_unreadable: "Couldn't read the image. Get closer to the list, in good light, and hold steady.",
    about: 'About', blog: 'Blog', privacy: 'Privacy', get_app: 'Get the app',
  },
  fr: {
    brand_name: 'Wathiq', entrance_h1: 'Recherchez votre produit de soin peau ou cheveux',
    search_aria: 'Recherchez un produit ou scannez sa liste d’ingrédients', scan_aria: 'Scanner la liste d’ingrédients',
    scroll_cue_aria: 'Faire défiler', loader_q_line1: '{product} est-il efficace,', loader_q_line2_pre: 'ou juste de l’',
    loader_q_line2_hot: 'argent gaspillé ?', loader_this_product: 'ce produit',
    loader_reading: 'Lecture de la liste d’ingrédients…', loader_evaluating: 'Analyse de {n} ingrédients…',
    loader_slow: 'Cela prend plus de temps que d’habitude…', loader_claims: 'Vérification des allégations…',
    loader_scoring: 'Calcul de l’efficacité et de la sécurité…', cancel: 'Annuler', retry: 'Réessayer',
    no_ingredients: 'Aucun ingrédient trouvé. Scannez la liste d’ingrédients.',
    no_match_row: 'Aucune correspondance. Scannez ou collez la liste d’ingrédients.', searching_catalog: 'Recherche dans le catalogue…',
    analyze_as_list: 'Analyser comme liste d’ingrédients · {n} ingrédients', found_in_ingredients: 'Présent dans les ingrédients',
    n_ingredients: '{n} ingrédients', report_end_line: 'Téléchargez l’application pour découvrir plus de produits',
    error_generic_retry: 'Un problème est survenu. Veuillez réessayer.',
    error_not_image: 'Ce fichier n’est pas une image. Choisissez une photo de la liste d’ingrédients.',
    error_image_front_label: 'C’est l’avant de l’emballage. Photographiez la liste d’ingrédients, généralement au dos.',
    error_image_instructions_only: 'Cette photo montre le mode d’emploi ou les avertissements, pas les ingrédients. Photographiez la liste d’ingrédients.',
    error_image_not_cosmetic: 'Cela ne ressemble pas à un produit cosmétique. Essayez une photo de liste d’ingrédients.',
    error_image_unreadable: 'Image illisible. Rapprochez-vous de la liste, avec une bonne lumière, sans bouger.',
    about: 'À propos', blog: 'Blog', privacy: 'Confidentialité', get_app: 'Télécharger l’appli',
  },
};

/* ───────────────────────── Constants ───────────────────────── */
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.wathiq.app';
const CATALOG_URL = 'https://cdn.jsdelivr.net/gh/ni3yyn/prdcts@main/finalcatalog506.json';
const VERCEL_BACKEND_URL = 'https://oilguard-backend.vercel.app/api/analyze.js';
const VERCEL_EVALUATE_URL = 'https://oilguard-backend.vercel.app/api/evaluate.js';
const VERCEL_PARSE_TEXT_URL = 'https://oilguard-backend.vercel.app/api/parse-text.js';
const REQUEST_TIMEOUT_MS = 40000;
const HOLD_FIRST_MS = 3800;
const HOLD_REPEAT_MS = 2800;
const EVAL_HOLD_FIRST_MS = 2800;
const EVAL_HOLD_REPEAT_MS = 2000;
const READ_HOLD_MS = 1500;
const READ_HOLD_PASTE_MS = 900;
const EXIT_MS = 1150;
const FLIGHT_OUT_MS = 820;
const VALID_TYPES = ['shampoo', 'conditioner', 'hair_mask', 'hair_serum', 'skin_serum', 'lotion_cream', 'eye_cream', 'cleanser', 'body_wash', 'scrub', 'toner', 'mask', 'sunscreen', 'oil_blend', 'oil_replacement'];
const USER_PROFILE = { allergies: [], conditions: [] };
const ABORTED = { aborted: true };
const INERT_ON = parseInt(React.version, 10) >= 19 ? true : '';
const inertProps = (cond) => (cond ? { inert: INERT_ON } : {});

const POPULAR_PRODUCTS = [
  { id: 'pop-1', name: 'Niacinamide 10% + Zinc 1%', brand: 'The Ordinary', category: { id: 'skin_serum', label: 'سيروم بشرة' }, image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=200', ingredients: 'Aqua, Niacinamide, Pentylene Glycol, Zinc PCA, Tamarindus Indica Seed Gum, Xanthan Gum, Isoceteth-20, Ethoxydiglycol, Phenoxyethanol, Chlorphenesin.', claims: ['توازن الدهون والزيوت', 'تنقية المسام', 'تفتيح البقع الداكنة', 'مضاد لحب الشباب'] },
  { id: 'pop-2', name: 'Hydrating Facial Cleanser', brand: 'CeraVe', category: { id: 'cleanser', label: 'غسول بشرة' }, image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=200', ingredients: 'Aqua, Glycerin, Cetearyl Alcohol, Peg-40 Stearate, Ceramide NP, Ceramide AP, Ceramide EOP, Carbomer, Sodium Hyaluronate.', claims: ['تنظيف لطيف', 'مرطب للبشرة', 'للبشرة الجافة', 'للبشرة الحساسة'] },
  { id: 'pop-3', name: 'Anthelios UVMune 400', brand: 'La Roche-Posay', category: { id: 'sunscreen', label: 'واقي شمس' }, image: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=200', ingredients: 'Aqua, Alcohol Denat, Diisopropyl Sebacate, Silica, Isopropyl Myristate, Ethylhexyl Salicylate, Glycerin.', claims: ['حماية من الشمس', 'مقاوم للماء', 'مضاد للأكسدة'] },
  { id: 'pop-4', name: 'Dermo-Capillaire Shampoo', brand: 'Eucerin', category: { id: 'shampoo', label: 'شامبو شعر' }, image: 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=200', ingredients: 'Aqua, Sodium Laureth Sulfate, Cocamidopropyl Betaine, Laureth-9, Piroctone Olamine, Climbazole.', claims: ['مضاد للقشرة', 'تنظيف عميق', 'تهدئة الفروة'] },
];

/* ───────────────────────── Helpers ───────────────────────── */
function normalizeText(text) {
  if (!text) return '';
  return text.normalize('NFKD').replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[٠-٩]/g, d => '0123456789'['٠١٢٣٤٥٦٧٨٩'.indexOf(d)]).toLowerCase().replace(/\s+/g, ' ').trim();
}
const LOOSE_CLASSES = {
  'ا': '[اأإآٱ]', 'أ': '[اأإآٱ]', 'إ': '[اأإآٱ]', 'آ': '[اأإآٱ]', 'ٱ': '[اأإآٱ]',
  'ى': '[ىي]', 'ي': '[ىي]', 'ة': '[ةه]', 'ه': '[ةه]', 'و': '[وؤ]', 'ؤ': '[وؤ]',
  a: '[aàáâäãå]', e: '[eèéêë]', i: '[iìíîï]', o: '[oòóôöõ]', u: '[uùúûü]', c: '[cç]', n: '[nñ]',
};
function looseRegex(query) {
  const base = (query || '').normalize('NFKD').replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, '').replace(/\s+/g, ' ').trim();
  if (!base) return null;
  const marks = '[\\u064B-\\u065F\\u0670\\u0640]*';
  const tokens = [...new Set(base.split(/[\s,;:._\/\\-]+/).filter(Boolean))]
    .sort((a, b) => b.length - a.length)
    .slice(0, 10);
  const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const alternatives = tokens.map(token => Array.from(token).map(ch => LOOSE_CLASSES[ch.toLowerCase()] || escape(ch)).join(marks));
  try { return alternatives.length ? new RegExp(`(${alternatives.join('|')})`, 'ig') : null; } catch { return null; }
}
const normalizeType = (x) => (VALID_TYPES.includes(x) ? x : 'skin_serum');
const splitIngredients = (s) => (s || '').split(/[,;،\n]/).map(x => x.trim()).filter(x => x.length > 1);

function getProductBrand(product) {
  if (!product || typeof product !== 'object') return '';
  return String(product.brand ?? product.brand_name ?? product.brandName ?? product.manufacturer ?? product.maker ?? '').trim();
}

function getProductName(product) {
  if (!product || typeof product !== 'object') return '';
  return String(product.name ?? product.product_name ?? product.productName ?? product.title ?? '').trim();
}

function getProductImage(product) {
  if (!product || typeof product !== 'object') return null;
  const candidates = [product.image, product.image_url, product.imageUrl, product.imageURL, product.thumbnail, product.thumbnail_url, product.thumbnailUrl, product.photo, product.picture,
    ...(Array.isArray(product.images) ? product.images : []), ...(Array.isArray(product.photos) ? product.photos : [])];
  for (const candidate of candidates) {
    const value = typeof candidate === 'string' ? candidate.trim() : candidate && typeof candidate === 'object' ? String(candidate.url || candidate.src || candidate.image || '').trim() : '';
    if (/^https?:\/\//i.test(value)) return value;
  }
  return null;
}

async function compressImage(file) {
  let source, width, height, release = () => {};
  try {
    source = await createImageBitmap(file, { imageOrientation: 'from-image' });
    width = source.width; height = source.height; release = () => source.close?.();
  } catch {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
      source = img; width = img.naturalWidth; height = img.naturalHeight; release = () => URL.revokeObjectURL(url);
    } catch (e) { URL.revokeObjectURL(url); throw e; }
  }
  try {
    if (!width || !height) throw new Error('empty image');
    const ratio = Math.min(1, 1600 / Math.max(width, height));
    const w = Math.round(width * ratio), h = Math.round(height * ratio);
    const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
    canvas.getContext('2d').drawImage(source, 0, 0, w, h);
    let quality = 0.82, dataUrl = canvas.toDataURL('image/jpeg', quality);
    while (dataUrl.length > 2500000 && quality > 0.6) { quality -= 0.05; dataUrl = canvas.toDataURL('image/jpeg', quality); }
    const tRatio = Math.min(1, 480 / Math.max(w, h));
    const tCanvas = document.createElement('canvas'); tCanvas.width = Math.max(1, Math.round(w * tRatio)); tCanvas.height = Math.max(1, Math.round(h * tRatio));
    tCanvas.getContext('2d').drawImage(canvas, 0, 0, tCanvas.width, tCanvas.height);
    const tBlob = await new Promise(res => tCanvas.toBlob(res, 'image/jpeg', 0.8));
    return { base64Data: dataUrl.split(',')[1], thumbUrl: tBlob ? URL.createObjectURL(tBlob) : null };
  } finally { release(); }
}

function extractServerError(res, body, t) {
  const generic = { code: 'generic', message: t('error_generic_retry'), retryable: true };
  if (!res || !res.ok || !body) return generic;
  const result = body.result;
  if (!result || typeof result !== 'object') return generic;
  const s = result.status;
  if (s === 'front_label_detected') return { code: s, message: t('error_image_front_label'), retryable: false };
  if (s === 'instructions_only') return { code: s, message: t('error_image_instructions_only'), retryable: false };
  if (s === 'not_cosmetic') return { code: s, message: t('error_image_not_cosmetic'), retryable: false };
  return { code: 'unreadable', message: t('error_image_unreadable'), retryable: false };
}

const formatReport = (productData, rawINCI, fullData) => {
  const efficacyScore = fullData.efficacy?.score || Math.min(98, Math.max(40, Math.round((fullData.oilGuardScore || 70) * 1.05)));
  const safetyScore = fullData.safety?.score || Math.min(100, Math.max(30, Math.round(fullData.oilGuardScore || 75)));
  const sortedMk = [...(fullData.marketing_results || [])].sort((a, b) => {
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
  return { product: productData, rawINCI, ingredientList: fullData.detected_ingredients || [], efficacyScore, safetyScore, verdict: fullData.finalVerdict || 'تركيبة عالية الجودة والفعالية', breakdown: fullData.scoreBreakdown || [], marketingResults: sortedMk };
};

async function postJson(url, body, signal) {
  let res;
  try { res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal }); }
  catch (e) { if (signal.aborted) throw ABORTED; throw { network: true }; }
  let data = null;
  try { data = JSON.parse(await res.text()); } catch { data = null; }
  if (signal.aborted) throw ABORTED;
  return { res, data };
}
async function evaluate({ product, list, type, claims, signal }) {
  const { res, data } = await postJson(VERCEL_EVALUATE_URL, { ingredients_list: list, product_type: type, selected_claims: claims, user_profile: USER_PROFILE }, signal);
  if (!res.ok || !data || typeof data !== 'object') throw { evalFail: true };
  return formatReport(product, list.join(', '), data);
}

const readSessionCount = () => { try { return parseInt(sessionStorage.getItem('wathiqReports') || '0', 10) || 0; } catch { return 0; } };
const initialState = () => ({ view: 'entrance', status: 'idle', outcome: null, report: null, product: null, loaderName: null, source: null, phase: 'reading', ingredientCount: 0, thumbnail: null, error: null, holdMs: HOLD_FIRST_MS, origin: null, ingredients: [], reportsShown: readSessionCount() });
function reducer(st, a) {
  switch (a.type) {
    case 'START': return { ...st, status: 'analyzing', outcome: null, phase: a.phase, source: a.source, product: a.product || null, loaderName: a.loaderName || null, thumbnail: a.thumbnail || null, ingredientCount: a.count || 0, holdMs: a.holdMs, origin: a.origin || null, ingredients: a.ingredients || [], error: null };
    case 'SET_PHASE': return { ...st, phase: a.phase, holdMs: a.holdMs ?? st.holdMs, ingredientCount: a.count ?? st.ingredientCount, product: a.product || st.product, ingredients: a.ingredients ?? st.ingredients };
    case 'SUCCESS': return { ...st, status: 'idle', outcome: 'success', view: 'report', report: a.report, reportsShown: st.reportsShown + 1, error: null };
    case 'ERROR': return st.status === 'analyzing' && a.fromUi ? st : { ...st, status: 'idle', outcome: 'error', error: a.error };
    case 'CANCEL': return { ...st, status: 'idle', outcome: 'cancel', error: null };
    case 'CLEAR_ERROR': return st.error ? { ...st, error: null } : st;
    case 'RESET_VIEW': return { ...st, view: 'entrance', report: null, error: null, status: 'idle', outcome: null };
    default: return st;
  }
}

function useAnalysisRunner(t, isAr) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const stateRef = useRef(state); const abortRef = useRef(null); const lastInputRef = useRef(null); const prevThumb = useRef(null);
  useEffect(() => { stateRef.current = state; });
  useEffect(() => { if (state.reportsShown > 0) { try { sessionStorage.setItem('wathiqReports', String(state.reportsShown)); } catch { /* ignore */ } } }, [state.reportsShown]);
  useEffect(() => { const prev = prevThumb.current; if (prev && prev !== state.thumbnail) setTimeout(() => URL.revokeObjectURL(prev), 800); prevThumb.current = state.thumbnail; }, [state.thumbnail]);
  useEffect(() => () => { if (prevThumb.current) URL.revokeObjectURL(prevThumb.current); }, []);
  const isBusy = useCallback(() => stateRef.current.status === 'analyzing', []);
  const cancel = useCallback(() => { abortRef.current?.abort(); dispatch({ type: 'CANCEL' }); }, []);
  const runFlow = useCallback(async (input, isRetry = false) => {
    const cur = stateRef.current;
    if (cur.status === 'analyzing') return;
    if (!isRetry) lastInputRef.current = input;
    let prepared = null;
    if (input.type === 'search') {
      const type = input.product.category?.id || 'skin_serum';
      const list = splitIngredients(input.product.ingredients);
      if (list.length === 0) { dispatch({ type: 'ERROR', error: { code: 'no_ingredients', message: t('no_ingredients'), retryable: false } }); return; }
      const claims = input.product.claims?.length > 0 ? input.product.claims : getClaimsByProductType(type).slice(0, 4);
      prepared = { type, list, claims };
    }
    const repeat = cur.reportsShown >= 1;
    const holdMs = repeat ? HOLD_REPEAT_MS : HOLD_FIRST_MS;
    const evalHoldMs = repeat ? EVAL_HOLD_REPEAT_MS : EVAL_HOLD_FIRST_MS;
    const controller = new AbortController(); abortRef.current = controller; const { signal } = controller;
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; controller.abort(); }, REQUEST_TIMEOUT_MS);
    const startedAt = Date.now();
    const holdFor = async (since, ms) => { const left = ms - (Date.now() - since); if (left > 0) await new Promise(r => setTimeout(r, left)); if (signal.aborted) throw ABORTED; };
    const finish = async (report, since, ms) => { await holdFor(since, ms); dispatch({ type: 'SUCCESS', report }); };
    try {
      if (input.type === 'search') {
        const { type, list, claims } = prepared;
        dispatch({ type: 'START', source: 'search', phase: 'evaluating', product: input.product, loaderName: input.product.name, count: list.length, holdMs, origin: isRetry ? null : input.origin, ingredients: list });
        await finish(await evaluate({ product: input.product, list, type, claims, signal }), startedAt, holdMs);
      } else if (input.type === 'scan') {
        dispatch({ type: 'START', source: 'scan', phase: 'reading', thumbnail: input.thumbUrl, holdMs });
        const { res, data } = await postJson(VERCEL_BACKEND_URL, { base64Data: input.base64Data, localOcrText: '', scanMode: 'fast' }, signal);
        const r = data?.result;
        const ok = res.ok && r && r.status === 'success' && Array.isArray(r.ingredients_list) && r.ingredients_list.length >= 2;
        if (!ok) throw { scan: true, res, data };
        const list = r.ingredients_list; const type = normalizeType(r.detected_type);
        const product = { name: isAr ? 'تحليل الصورة الممسوحة' : 'Scanned Image Analysis', brand: 'Wathiq Vision', category: { id: type, label: 'Scanned' } };
        const evalPromise = evaluate({ product, list, type, claims: getClaimsByProductType(type).slice(0, 4), signal }); evalPromise.catch(() => {});
        await holdFor(startedAt, READ_HOLD_MS);
        const phaseAt = Date.now(); dispatch({ type: 'SET_PHASE', phase: 'evaluating', count: list.length, product, ingredients: list, holdMs: evalHoldMs });
        await finish(await evalPromise, phaseAt, evalHoldMs);
      } else if (input.type === 'paste') {
        dispatch({ type: 'START', source: 'paste', phase: 'reading', holdMs });
        let list = splitIngredients(input.text); let type = 'skin_serum';
        try {
          const { res, data } = await postJson(VERCEL_PARSE_TEXT_URL, { text: input.text }, signal);
          if (res.ok && Array.isArray(data?.result?.ingredients_list) && data.result.ingredients_list.length > 0) { list = data.result.ingredients_list; type = normalizeType(data.result.detected_type); }
        } catch (e) { if (signal.aborted) throw e; /* parse failure: retain local split */ }
        if (list.length === 0) throw { evalFail: true };
        const product = { name: isAr ? 'تركيبة مخصصة ملصوقة' : 'Pasted Formula', brand: 'Wathiq Engine', category: { id: type, label: 'Pasted' } };
        const evalPromise = evaluate({ product, list, type, claims: getClaimsByProductType(type).slice(0, 4), signal }); evalPromise.catch(() => {});
        await holdFor(startedAt, READ_HOLD_PASTE_MS);
        const phaseAt = Date.now(); dispatch({ type: 'SET_PHASE', phase: 'evaluating', count: list.length, product, ingredients: list, holdMs: evalHoldMs });
        await finish(await evalPromise, phaseAt, evalHoldMs);
      }
    } catch (err) {
      if (signal.aborted) { if (timedOut) dispatch({ type: 'ERROR', error: { code: 'timeout', message: t('error_generic_retry'), retryable: true } }); return; }
      const error = err?.scan ? extractServerError(err.res, err.data, t) : { code: 'generic', message: t('error_generic_retry'), retryable: true };
      dispatch({ type: 'ERROR', error });
    } finally { clearTimeout(timer); }
  }, [t, isAr]);
  const retry = useCallback(() => { if (lastInputRef.current) runFlow(lastInputRef.current, true); }, [runFlow]);
  return { state, runFlow, cancel, retry, dispatch, isBusy };
}

/* Modal history layer: one history entry per open, removed again when closed by any means; also scroll lock + Esc. */
function useHistoryLayer(isOpen, close) {
  const closeRef = useRef(close);
  useEffect(() => { closeRef.current = close; });
  useEffect(() => {
    if (!isOpen) return;
    window.history.pushState({ wathiqModal: true }, '');
    let handledByBack = false;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onPop = () => { handledByBack = true; closeRef.current(); };
    const onKey = (e) => { if (e.key === 'Escape') closeRef.current(); };
    window.addEventListener('popstate', onPop); window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('popstate', onPop); window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      if (!handledByBack && window.history.state?.wathiqModal) window.history.back();
    };
  }, [isOpen]);
}

/* Hero <-> content paging. This scroll-driven feature is intentionally preserved. */
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const PAGE_TWEEN_MS = 640;
const EDGE_PX = 6;
const FRESH_GAP_MS = 110;
function useSectionScroll(enabled, lockedRef, ctlRef) {
  useEffect(() => {
    if (!enabled) return;
    const S = { raf: 0, animating: false, swallow: false, lastT: 0, lastMag: 0, touch: null, settle: 0, armed: false, top: null };
    const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const measureTop = () => { const el = document.getElementById('content'); return el ? Math.round(el.getBoundingClientRect().top + window.scrollY) : window.innerHeight; };
    const contentTop = () => (S.top == null ? (S.top = measureTop()) : S.top);
    const invalidate = () => { S.top = null; };
    const jump = (y) => window.scrollTo({ top: y, behavior: 'instant' });
    const endMove = () => { S.animating = false; S.swallow = true; S.lastT = performance.now(); };
    const wheelDelta = (e) => (e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY);
    const go = (target) => {
      cancelAnimationFrame(S.raf); invalidate();
      const from = window.scrollY;
      if (Math.abs(target() - from) < 1) { endMove(); return; }
      if (reduced()) { jump(target()); endMove(); return; }
      const t0 = performance.now(); S.animating = true;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / PAGE_TWEEN_MS); const to = target();
        if (p >= 1) { jump(to); endMove(); return; }
        jump(from + (to - from) * easeInOutCubic(p)); S.raf = requestAnimationFrame(step);
      };
      S.raf = requestAnimationFrame(step);
    };
    const down = () => { if (!S.animating) go(measureTop); };
    const up = () => { if (!S.animating) go(() => 0); };
    ctlRef.current = { down, up };
    const scheduleSettle = (delay = 160) => {
      clearTimeout(S.settle);
      S.settle = setTimeout(() => {
        if (lockedRef.current || S.animating || S.touch) return;
        const ae = document.activeElement;
        if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA')) return;
        const y = window.scrollY, top = measureTop();
        if (y > EDGE_PX && y < top - EDGE_PX) go(y > top / 2 ? measureTop : () => 0);
      }, delay);
    };
    const onWheel = (e) => {
      if (lockedRef.current || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (e.target?.closest?.('.sb-dropdown')) return;
      const dy = wheelDelta(e); if (!dy) return;
      const now = performance.now(), mag = Math.abs(dy);
      const fresh = now - S.lastT > FRESH_GAP_MS || mag > S.lastMag * 1.35 + 4;
      S.lastT = now; S.lastMag = mag;
      if (S.animating) { if (e.cancelable) e.preventDefault(); return; }
      if (S.swallow) { if (!fresh) { if (e.cancelable) e.preventDefault(); return; } S.swallow = false; }
      const y = window.scrollY, top = contentTop();
      if (y <= EDGE_PX) { if (dy > 0) { e.preventDefault(); down(); } return; }
      if (y < top - EDGE_PX) { e.preventDefault(); if (dy > 0) down(); else up(); return; }
      if (dy < 0) {
        if (y <= top + EDGE_PX) { e.preventDefault(); up(); return; }
        if (y + dy < top) { e.preventDefault(); jump(top); S.swallow = true; S.lastT = now; return; }
      }
    };
    const onTouchStart = (e) => {
      if (lockedRef.current || e.touches.length !== 1 || e.target?.closest?.('.sb-dropdown, input, textarea')) { S.touch = null; return; }
      const y = window.scrollY, top = contentTop();
      const mode = y <= EDGE_PX ? 'down' : y < top - EDGE_PX ? 'mid' : y <= top + EDGE_PX ? 'up' : null;
      S.touch = { y0: e.touches[0].clientY, mode, fired: false };
    };
    const onTouchMove = (e) => {
      const T = S.touch; if (!T || !T.mode) return;
      if (S.animating) { if (e.cancelable) e.preventDefault(); return; }
      const dy = e.touches[0].clientY - T.y0;
      if (T.mode === 'down') { if (e.cancelable) e.preventDefault(); if (dy < -20 && !T.fired) { T.fired = true; down(); } }
      else if (T.mode === 'up') { if (dy > 0) { if (e.cancelable) e.preventDefault(); if (dy > 20 && !T.fired) { T.fired = true; up(); } } }
      else if (T.mode === 'mid') { if (e.cancelable) e.preventDefault(); if (Math.abs(dy) > 20 && !T.fired) { T.fired = true; if (dy < 0) down(); else up(); } }
    };
    const onTouchEnd = () => { S.touch = null; scheduleSettle(140); };
    const onKey = (e) => {
      if (lockedRef.current || e.altKey || e.ctrlKey || e.metaKey) return;
      const el = e.target;
      if (el?.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(el?.tagName)) return;
      const downKey = ['ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !e.shiftKey);
      const upKey = ['ArrowUp', 'PageUp', 'Home'].includes(e.key) || (e.key === ' ' && e.shiftKey);
      if (!downKey && !upKey) return;
      if (S.animating) { e.preventDefault(); return; }
      const y = window.scrollY, top = contentTop();
      if (downKey && y < top - EDGE_PX) { e.preventDefault(); down(); }
      else if (upKey && y > EDGE_PX && y <= top + EDGE_PX) { e.preventDefault(); up(); }
    };
    const arm = (on) => {
      if (S.armed === on) return; S.armed = on;
      const fn = on ? 'addEventListener' : 'removeEventListener';
      window[fn]('wheel', onWheel, { passive: false }); window[fn]('touchmove', onTouchMove, { passive: false });
    };
    const updateArm = () => arm(window.scrollY < contentTop() + window.innerHeight * 0.7);
    const onScroll = () => { updateArm(); if (!S.animating && !S.touch) scheduleSettle(); };
    const onResize = () => { invalidate(); updateArm(); scheduleSettle(120); };
    const onVisible = () => { if (!document.hidden && S.animating) { cancelAnimationFrame(S.raf); endMove(); scheduleSettle(0); } };
    const hero = document.getElementById('entrance');
    const ro = hero && 'ResizeObserver' in window ? new ResizeObserver(() => { invalidate(); updateArm(); }) : null;
    ro?.observe(hero); document.fonts?.ready?.then(invalidate).catch(() => {});
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKey); window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize); document.addEventListener('visibilitychange', onVisible);
    updateArm(); scheduleSettle(0);
    return () => {
      cancelAnimationFrame(S.raf); clearTimeout(S.settle); arm(false); ro?.disconnect();
      window.removeEventListener('touchstart', onTouchStart); window.removeEventListener('touchend', onTouchEnd); window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('keydown', onKey); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisible); ctlRef.current = { down: () => {}, up: () => {} };
    };
  }, [enabled, lockedRef, ctlRef]);
}

function Viewfinder() {
  return <svg className="sb-vf" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path className="vf-c vf-tl" d="M4 9V6a2 2 0 0 1 2-2h3" /><path className="vf-c vf-tr" d="M15 4h3a2 2 0 0 1 2 2v3" />
    <path className="vf-c vf-bl" d="M4 15v3a2 2 0 0 0 2 2h3" /><path className="vf-c vf-br" d="M15 20h3a2 2 0 0 0 2-2v-3" />
    <circle className="vf-dot" cx="12" cy="12" r="1.8" fill="currentColor" stroke="none" />
  </svg>;
}

/* Animated catalog placeholder lives in its own memoized component so its word-by-word
   ticker never causes the search bar or the suggestion list to re-render. */
const AnimatedProductPlaceholder = React.memo(function AnimatedProductPlaceholder({ catalog, paused, variant }) {
  const products = useMemo(() => {
    if (!Array.isArray(catalog)) return [];
    return catalog.filter(product => {
      const id = String(product?.id ?? '').trim();
      return id.startsWith('DZ-') && String(product?.name ?? '').trim().length > 0;
    }).map(product => {
      const brand = String(product.brand ?? product.brand_name ?? product.brandName ?? product.manufacturer ?? '').trim();
      const name = String(product.name ?? '').trim();
      return { id: String(product.id), label: brand ? `${brand} — ${name}` : name };
    }).filter(product => product.label.length > 0);
  }, [catalog]);
  const [productIndex, setProductIndex] = useState(-1);
  const [visibleWords, setVisibleWords] = useState(0);
  const [phase, setPhase] = useState('typing');
  const current = products[productIndex] || null;
  const words = useMemo(() => current ? current.label.split(/\s+/).filter(Boolean) : [], [current]);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!products.length) return;
    if (productIndex < 0 || productIndex >= products.length) {
      setProductIndex(Math.floor(Math.random() * products.length));
      setVisibleWords(0);
      setPhase('typing');
    }
  }, [products, productIndex]);

  const pickAnother = useCallback(() => {
    if (!products.length) return;
    if (products.length === 1) {
      setProductIndex(0);
    } else {
      let next = Math.floor(Math.random() * products.length);
      if (next === productIndex) next = (next + 1 + Math.floor(Math.random() * (products.length - 1))) % products.length;
      setProductIndex(next);
    }
    setVisibleWords(0);
    setPhase('typing');
  }, [products, productIndex]);

  useEffect(() => {
    clearTimeout(timerRef.current);
    if (paused || !current || words.length === 0) return undefined;
    const schedule = (fn, ms) => { timerRef.current = setTimeout(fn, ms); };
    // Typing and erasing share the same cadence to make the cycle feel deliberate.
    const WORD_STEP_MS = 155;
    if (phase === 'typing') {
      if (visibleWords < words.length) schedule(() => setVisibleWords(count => Math.min(words.length, count + 1)), WORD_STEP_MS);
      else schedule(() => setPhase('holding'), 340);
    } else if (phase === 'holding') {
      schedule(() => setPhase('erasing'), 650);
    } else if (visibleWords > 0) {
      schedule(() => setVisibleWords(count => Math.max(0, count - 1)), WORD_STEP_MS);
    } else {
      schedule(pickAnother, 160);
    }
    return () => clearTimeout(timerRef.current);
  }, [paused, current, words, phase, visibleWords, pickAnother]);

  if (paused || !current || words.length === 0) return null;
  return <span className={`sb-placeholder ${variant === 'compact' ? 'sb-placeholder--compact' : 'sb-placeholder--hero'}`} dir="auto" aria-hidden="true">
    {words.map((word, i) => <React.Fragment key={`${current.id}-${i}`}>
      <span className={`sb-placeholder-word${i < visibleWords ? ' is-visible' : ''}`} key={`${current.id}-w${i}`}>{word}</span>{i < words.length - 1 ? ' ' : null}
    </React.Fragment>)}
  </span>;
});

/* The dropdown owns measured height transitions. React.memo ensures it does not
   repaint while the surrounding input rerenders but the debounced options are unchanged. */
const SearchSuggestionDropdown = React.memo(function SearchSuggestionDropdown({ id, uid, rows, activeIdx, settledEmpty, searching, highlightPattern, t, pasteCount, onChoose, open, onClosed }) {
  const shellRef = useRef(null);
  const listRef = useRef(null);
  const [height, setHeight] = useState(0);

  useLayoutEffect(() => {
    if (!open) {
      setHeight(0);
      return;
    }
    const list = listRef.current;
    if (!list) return;
    const maxHeight = Math.max(120, Math.min(360, (window.innerHeight || 800) * 0.4));
    const fullHeight = list.scrollHeight;
    const nextHeight = rows.length === 0 && !settledEmpty && !searching ? 0 : Math.min(fullHeight, maxHeight);
    setHeight(nextHeight);
  }, [open, rows, settledEmpty, searching, highlightPattern, pasteCount, t]);

  useEffect(() => {
    if (open) return undefined;
    const timer = setTimeout(onClosed, 340);
    return () => clearTimeout(timer);
  }, [open, onClosed]);

  const onShellTransitionEnd = (event) => {
    if (event.target === shellRef.current && event.propertyName === 'height' && !open) onClosed();
  };
  const highlight = (text) => {
    if (!highlightPattern || !text) return text;
    return text.split(highlightPattern).map((part, i) => (i % 2 === 1 ? <mark key={i}>{part}</mark> : part));
  };
  let ingLabelShown = false;

  return <div ref={shellRef} className={`sb-dropdown-shell${open ? ' is-open' : ' is-closing'}`} style={{ height: `${height}px` }} aria-hidden={!open} {...inertProps(!open)} onTransitionEnd={onShellTransitionEnd}>
    <ul className="sb-dropdown" id={id} role="listbox" ref={listRef}>
      {rows.map((row, i) => {
        const selected = i === activeIdx;
        if (row.kind === 'paste') return <li key="paste" id={`${uid}-o${i}`} role="option" aria-selected={selected} className={selected ? 'selected' : ''} style={{ '--row-index': i }} onClick={() => onChoose(row, i)}>
          <div className="sb-row-content"><span className="sb-row-name">{t('analyze_as_list').replace('{n}', pasteCount)}</span></div>
        </li>;
        const label = row.ing && !ingLabelShown ? (ingLabelShown = true, <li key={`g${i}`} className="sb-group-label" role="presentation">{t('found_in_ingredients')}</li>) : null;
        const product = row.p;
        const image = getProductImage(product);
        return <React.Fragment key={`${product.id || product.name}-${i}`}>
          {label}
          <li id={`${uid}-o${i}`} role="option" aria-selected={selected} className={selected ? 'selected' : ''} style={{ '--row-index': i }} onClick={() => onChoose(row, i)}>
            <span className="sb-row-image" aria-hidden="true">
              {image && <img src={image} alt="" loading="lazy" decoding="async" fetchPriority="low" onError={(event) => { event.currentTarget.hidden = true; event.currentTarget.parentElement?.classList.add('is-fallback'); }} />}
              <span className="sb-row-image-fallback"><Package size={18} strokeWidth={1.7} /></span>
            </span>
            <div className="sb-row-content"><span className="sb-row-brand">{getProductBrand(product)}</span><span className="sb-row-name" dir="auto">{row.ing ? getProductName(product) : highlight(getProductName(product))}</span></div>
            <div className="sb-row-facts">{row.cnt > 0 && <span>{t('n_ingredients').replace('{n}', row.cnt)}</span>}{product.category?.label && <span>{product.category.label}</span>}</div>
          </li>
        </React.Fragment>;
      })}
      {rows.length === 0 && searching && <li className="sb-searching" role="status">{t('searching_catalog')}</li>}
      {rows.length === 0 && settledEmpty && !searching && <li className="sb-no-match" role="presentation">{t('no_match_row')}</li>}
    </ul>
  </div>;
});

/* ───────────────────────── Search bar ───────────────────────── */
function SearchBar({ variant = 'hero', value, onChange, onSelectProduct, onSubmitText, onImage, disabled, error, index, catalog, t }) {
  const uid = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [sel, setSel] = useState(-1);
  const [dq, setDq] = useState('');
  const fileRef = useRef(null); const wrapRef = useRef(null);
  const [capturing, setCapturing] = useState(false); const capTimer = useRef(null);
  useEffect(() => () => clearTimeout(capTimer.current), []);
  const optId = (i) => `${uid}-o${i}`;
  const nValue = useMemo(() => normalizeText(value), [value]);
  const separators = (value.match(/[,;،\n]/g) || []).length;
  const isPastedList = value.length >= 40 && separators >= 3;
  const hl = useMemo(() => looseRegex(dq), [dq]);
  useEffect(() => {
    if (!nValue) { setDq(''); return; }
    const id = setTimeout(() => setDq(nValue), 120);
    return () => clearTimeout(id);
  }, [nValue]);
  const rows = useMemo(() => {
    const out = [];
    if (isPastedList) {
      out.push({ kind: 'paste' });
      return out;
    }
    if (!dq || !index?.ready || !index?.engine || !index?.entryById) return out;

    const fields = ['name', 'brand', 'productId', 'category', 'ingredients'];
    const boost = { name: 6, brand: 7, productId: 5, category: 1.25, ingredients: 0.35 };
    const options = {
      fields,
      boost,
      prefix: (term) => term.length >= 2,
      fuzzy: (term) => term.length >= 4 ? 0.2 : false,
      maxFuzzy: 1,
    };
    let strict = [];
    let relaxed = [];
    try {
      strict = index.engine.search(dq, { ...options, combineWith: 'AND' });
      // If every query term cannot be found together, relax to OR so one typo or
      // forgotten product/brand word does not turn a useful query into a dead end.
      if (strict.length < 6 && dq.split(/\s+/).filter(Boolean).length > 1) {
        relaxed = index.engine.search(dq, { ...options, combineWith: 'OR' });
      }
    } catch (err) {
      console.warn('[Wathiq search] MiniSearch query failed:', err);
    }

    const strictIds = new Set(strict.map(result => String(result.id)));
    const candidates = [
      ...strict.map(result => ({ ...result, strictMatch: true })),
      ...relaxed.filter(result => !strictIds.has(String(result.id))).map(result => ({ ...result, strictMatch: false, score: result.score * 0.38 })),
    ];
    candidates.sort((a, b) => Number(b.strictMatch) - Number(a.strictMatch) || b.score - a.score);

    const seen = new Set();
    for (const result of candidates) {
      const key = String(result.id);
      if (seen.has(key)) continue;
      seen.add(key);
      const entry = index.entryById.get(key);
      if (!entry) continue;
      const matchedFields = Object.keys(result.match || {});
      const ingredientOnly = matchedFields.includes('ingredients') && !matchedFields.some(field => ['name', 'brand', 'productId', 'category'].includes(field));
      out.push({ kind: 'product', p: entry.p, cnt: entry.cnt, ing: ingredientOnly, score: result.score });
      if (out.filter(row => row.kind === 'product').length >= 8) break;
    }
    return out;
  }, [dq, index, isPastedList]);
  const showList = isOpen && value.trim().length > 0;
  const activeIdx = rows.length ? (sel >= 0 && sel < rows.length ? sel : 0) : -1;
  const [noMatchQuery, setNoMatchQuery] = useState('');
  useEffect(() => {
    if (!showList || nValue.length < 2 || isPastedList) { setNoMatchQuery(''); return undefined; }
    setNoMatchQuery('');
    const timer = setTimeout(() => setNoMatchQuery(nValue), 420);
    return () => clearTimeout(timer);
  }, [showList, nValue, isPastedList]);
  const settled = showList && index?.ready && dq === nValue && nValue.length >= 2 && noMatchQuery === nValue;
  useEffect(() => {
    const out = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setIsOpen(false); };
    document.addEventListener('mousedown', out);
    return () => document.removeEventListener('mousedown', out);
  }, []);
  useEffect(() => {
    if (!isOpen) return;
    const startY = window.scrollY;
    const onScroll = () => { if (Math.abs(window.scrollY - startY) > 24) setIsOpen(false); };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isOpen]);
  const valueRef = useRef(value);
  valueRef.current = value;
  const selectionHandlersRef = useRef({ onSelectProduct, onSubmitText });
  selectionHandlersRef.current = { onSelectProduct, onSubmitText };
  const [keepDropdown, setKeepDropdown] = useState(false);
  useEffect(() => { if (showList) setKeepDropdown(true); }, [showList]);
  const closeDropdown = useCallback(() => setKeepDropdown(false), []);
  const choose = useCallback((row, rowIndex) => {
    if (!row) return;
    let origin = null;
    if (row.kind === 'product') {
      const rowEl = document.getElementById(`${uid}-o${rowIndex}`);
      const nameEl = rowEl?.querySelector('.sb-row-name');
      let r = null;
      if (nameEl) {
        try { const rg = document.createRange(); rg.selectNodeContents(nameEl); const rc = rg.getClientRects(); r = rc.length === 1 ? rc[0] : nameEl.getBoundingClientRect(); }
        catch { r = nameEl.getBoundingClientRect(); }
      }
      if (r && r.width > 0) {
        origin = { left: r.left, top: r.top, width: r.width, height: r.height };
        const imageEl = rowEl?.querySelector('.sb-row-image img:not([hidden])');
        const imageRect = imageEl?.getBoundingClientRect();
        if (imageRect && imageEl?.complete && imageEl.naturalWidth > 0 && imageRect.width > 0 && imageRect.height > 0) {
          origin.image = { left: imageRect.left, top: imageRect.top, width: imageRect.width, height: imageRect.height };
        }
      }
    }
    setIsOpen(false);
    if (row.kind === 'paste') selectionHandlersRef.current.onSubmitText(valueRef.current);
    else selectionHandlersRef.current.onSelectProduct(row.p, origin);
  }, [uid]);
  const onKey = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!showList && value) { setIsOpen(true); return; }
      setSel(i => Math.min((i < 0 ? 0 : i + 1), rows.length - 1));
    } else if (e.key === 'ArrowUp') { e.preventDefault(); setSel(i => Math.max(i - 1, 0)); }
    else if (e.key === 'Home' && sel >= 0) { e.preventDefault(); setSel(0); }
    else if (e.key === 'End' && sel >= 0) { e.preventDefault(); setSel(rows.length - 1); }
    else if (e.key === 'Enter') { if (!showList || activeIdx < 0) return; e.preventDefault(); choose(rows[activeIdx]); }
    else if (e.key === 'Escape') { if (showList) setIsOpen(false); else if (value) onChange(''); }
  };
  return <div className={`search-bar-wrapper ${variant}`} ref={wrapRef}>
    <div className="sb-field">
      <div className="search-bar-inner">
        <Search className="sb-icon-search" size={20} aria-hidden="true" />
        <div className="sb-input-slot">
          <input type="text" dir="auto" value={value} disabled={disabled}
            onChange={e => { onChange(e.target.value); setSel(-1); setIsOpen(e.target.value.trim().length > 0); }}
            onKeyDown={onKey} onFocus={() => { if (value.trim()) setIsOpen(true); }} placeholder=""
            aria-label={t('search_aria')} role="combobox" autoComplete="off" enterKeyHint="search"
            aria-expanded={showList} aria-controls={`${uid}-lb`} aria-autocomplete="list"
            aria-activedescendant={showList && activeIdx >= 0 ? optId(activeIdx) : undefined} />
          <AnimatedProductPlaceholder catalog={catalog} paused={variant === 'compact' || value.length > 0 || isOpen} variant={variant} />
        </div>
        <button type="button" className={`sb-btn-camera${capturing ? ' capturing' : ''}`} aria-label={t('scan_aria')} disabled={disabled} onClick={() => fileRef.current?.click()}>
          <Viewfinder />
        </button>
        <input type="file" accept="image/*" ref={fileRef} style={{ display: 'none' }} tabIndex={-1} aria-hidden="true"
          onChange={(e) => {
            const f = e.target.files?.[0]; e.target.value = '';
            if (f) { setIsOpen(false); setCapturing(true); clearTimeout(capTimer.current); capTimer.current = setTimeout(() => setCapturing(false), 1500); onImage(f); }
          }} />
      </div>
      {(showList || keepDropdown) && <SearchSuggestionDropdown
        id={`${uid}-lb`} uid={uid} rows={rows} activeIdx={activeIdx} settledEmpty={rows.length === 0 && settled && !isPastedList} searching={showList && rows.length === 0 && (!index?.ready || !dq || dq !== nValue)}
        highlightPattern={hl} t={t} pasteCount={separators + 1} onChoose={choose} open={showList} onClosed={closeDropdown}
      />}
    </div>
    <div className="sb-error-line" role="alert">{error && <div className="sb-error-inner" key={error.message}><span>{error.message}</span>{error.retryable && <button type="button" onClick={error.onRetry}>{t('retry')}</button>}</div>}</div>
  </div>;
}

/* ───────────────────────── Loading overlay ───────────────────────── */
function AnalysisOverlay({ state, t, cancel, exiting }) {
  const [isSlow, setIsSlow] = useState(false); const [stage, setStage] = useState(0);
  const [flight] = useState(() => state.source === 'search' && !!state.origin && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [landed, setLanded] = useState(!flight);
  const selectedProductImage = state.source === 'search' ? getProductImage(state.product) : null;
  const [imageFlight] = useState(() => state.source === 'search' && !!state.origin?.image && !!getProductImage(state.product) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [imageLanded, setImageLanded] = useState(!imageFlight);
  const headlineRef = useRef(null); const flyerRef = useRef(null); const productFlyerRef = useRef(null); const productImageTargetRef = useRef(null); const outRef = useRef(null); const nameRef = useRef(null);
  useEffect(() => { const id = setTimeout(() => setIsSlow(true), 9000); return () => clearTimeout(id); }, []);
  const rawName = state.loaderName || t('loader_this_product');
  const name = rawName.length > 42 ? `${rawName.slice(0, 39).trimEnd()}…` : rawName;
  const questionLine = t('loader_q_line1') || ''; const parts = questionLine.split('{product}'); const isSearch = state.source === 'search';
  /* Word-by-word reveal: each word rises from below inside its own clip (see .ao-w in the CSS). */
  let wi = 0;
  const words = (txt) => String(txt || '').split(/(\s+)/).map((tk, k) => !tk ? null : /^\s+$/.test(tk) ? tk : <span className="ao-w" key={k}><span className="ao-w-i" style={{ '--i': wi++ }}>{tk}</span></span>);
  const H = state.holdMs; const lead = isSearch ? Math.min(1500, Math.round(H * 0.4)) : 0;
  const base = lead + (isSearch ? 120 : 160); const total = Math.max(700, H - base - (isSearch ? 700 : 800));
  const list = (state.ingredients || []).slice(0, 60); const n = list.length; const step = Math.max(10, Math.min(140, total / Math.max(1, n)));
  useEffect(() => {
    if (state.phase === 'reading') { setStage(0); return; }
    const rest = Math.max(600, H - lead); const timers = []; setStage(lead ? 0 : 1);
    if (lead) timers.push(setTimeout(() => setStage(1), lead));
    timers.push(setTimeout(() => setStage(2), lead + rest * 0.42)); timers.push(setTimeout(() => setStage(3), lead + rest * 0.7));
    return () => timers.forEach(clearTimeout);
  }, [state.phase, H, lead]);
  const statusText = [t('loader_reading'), t('loader_evaluating').replace('{n}', state.ingredientCount || '…'), t('loader_claims'), t('loader_scoring')][stage] || t('loader_reading');
  /* Headline is one balanced paragraph. If it all fits on a single line (short name, wide screen),
     split it at the phrase boundary so it is always 2 lines, never 1. Runs before the name flight. */
  useLayoutEffect(() => {
    const h = headlineRef.current; if (!h) return;
    const fit = () => { h.classList.remove('is-one-line'); const lh = parseFloat(getComputedStyle(h).lineHeight) || 1; if (h.getBoundingClientRect().height < lh * 1.5) h.classList.add('is-one-line'); };
    fit(); window.addEventListener('resize', fit); if (document.fonts?.ready) document.fonts.ready.then(fit);
    return () => window.removeEventListener('resize', fit);
  }, [name, questionLine]);
  useLayoutEffect(() => {
    if (!flight) return;
    const fl = flyerRef.current, tgt = nameRef.current, o = state.origin;
    const rects = tgt ? tgt.getClientRects() : [];
    if (!fl || !tgt || !o || rects.length !== 1 || typeof fl.animate !== 'function') { setLanded(true); return; }
    const cs = getComputedStyle(tgt); fl.style.fontSize = cs.fontSize; fl.style.fontWeight = cs.fontWeight; fl.style.letterSpacing = cs.letterSpacing;
    const tr = rects[0]; fl.style.maxWidth = `${tr.width}px`; fl.style.overflow = 'hidden'; fl.style.textOverflow = 'ellipsis';
    const fr = fl.getBoundingClientRect();
    if (!fr.width || Math.abs(fr.width - tr.width) > Math.max(8, tr.width * 0.06)) { setLanded(true); return; }
    const s0 = Math.min(1, Math.max(0.12, o.width / fr.width)); const sx = o.left, sy = o.top + o.height / 2 - (fr.height * s0) / 2; const ex = tr.left, ey = tr.top + tr.height / 2 - fr.height / 2;
    fl.style.visibility = 'visible'; const dur = Math.max(450, Math.min(900, H - 200));
    const anim = fl.animate([{ transform: `translate(${sx}px, ${sy}px) scale(${s0})` }, { transform: `translate(${ex}px, ${ey}px) scale(1)` }], { duration: dur, easing: 'cubic-bezier(.65, 0, .25, 1)', fill: 'forwards' });
    anim.onfinish = () => setLanded(true); return () => anim.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useLayoutEffect(() => {
    if (!imageFlight || !selectedProductImage) return;
    const fl = productFlyerRef.current, target = productImageTargetRef.current, source = state.origin?.image;
    if (!fl || !target || !source || typeof fl.animate !== 'function') { setImageLanded(true); return; }
    const tr = target.getBoundingClientRect();
    if (!tr.width || !tr.height || !source.width || !source.height) { setImageLanded(true); return; }
    target.style.opacity = '0'; fl.style.width = `${tr.width}px`; fl.style.height = `${tr.height}px`; fl.style.borderRadius = getComputedStyle(target).borderRadius; fl.style.visibility = 'visible';
    const anim = fl.animate([
      { transform: `translate(${source.left}px, ${source.top}px) scale(${source.width / tr.width}, ${source.height / tr.height})` },
      { transform: `translate(${tr.left}px, ${tr.top}px) scale(1, 1)` },
    ], { duration: 680, easing: 'cubic-bezier(.65, 0, .25, 1)', fill: 'forwards' });
    anim.onfinish = () => { fl.style.visibility = 'hidden'; target.style.opacity = '1'; setImageLanded(true); };
    anim.oncancel = () => { fl.style.visibility = 'hidden'; target.style.opacity = '1'; };
    return () => anim.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useLayoutEffect(() => {
    if (!exiting) return;
    const root = document.documentElement; delete root.dataset.nameFlight;
    const fl = outRef.current, src = nameRef.current, tgt = document.querySelector('#report .hud-name');
    if (!isSearch || !fl || !src || !tgt || typeof fl.animate !== 'function' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const sRects = src.getClientRects(); const range = document.createRange(); range.selectNodeContents(tgt); const tRects = range.getClientRects();
    if (sRects.length !== 1 || tRects.length !== 1) return;
    const sCs = getComputedStyle(src), tCs = getComputedStyle(tgt);
    fl.style.fontSize = sCs.fontSize; fl.style.fontWeight = sCs.fontWeight; fl.style.letterSpacing = sCs.letterSpacing;
    const fr = fl.getBoundingClientRect(), s = sRects[0], tr = tRects[0]; if (!fr.width || !tr.width) return;
    const scale = tr.width / fr.width; if (!isFinite(scale) || scale < 0.2 || scale > 1.6) return;
    const sx = s.left, sy = s.top + s.height / 2 - fr.height / 2, ex = tr.left, ey = tr.top + tr.height / 2 - (fr.height * scale) / 2;
    root.dataset.nameFlight = 'active'; fl.style.visibility = 'visible'; src.style.visibility = 'hidden';
    const anim = fl.animate([{ transform: `translate(${sx}px, ${sy}px) scale(1)`, color: sCs.color }, { transform: `translate(${ex}px, ${ey}px) scale(${scale})`, color: tCs.color }], { duration: FLIGHT_OUT_MS, easing: 'cubic-bezier(.65, 0, .25, 1)', fill: 'forwards' });
    const done = () => { root.dataset.nameFlight = 'done'; fl.style.visibility = 'hidden'; };
    anim.onfinish = done; anim.oncancel = done; return () => anim.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exiting]);
  return <>
    <div className={`analysis-overlay ${flight ? 'flying' : ''} ${exiting ? 'exiting' : ''}`} style={{ '--exit-ms': `${EXIT_MS}ms` }} role="status" aria-live="polite">
      <div className="ao-header"><img src={wathiqLogo} alt="" className="sh-logo" /><span className="sh-wordmark">{t('brand_name')}</span></div>
      <div className="ao-center">
        <h2 ref={headlineRef} className="ao-headline">
          <span className="ao-line">{words(parts[0])}<span className="ao-w ao-w-name"><span className="ao-w-i" style={{ '--i': wi++ }}><bdi ref={nameRef} title={rawName} aria-label={rawName} className={`ao-product-name${flight ? (landed ? ' landed' : ' pending') : ''}`}>{name}</bdi></span></span>{words(parts[1])}</span>{' '}
          <span className="ao-line">{words(t('loader_q_line2_pre'))}<span className={`ao-hot${stage >= 3 ? ' ao-hot-live' : ''}`}>{words(t('loader_q_line2_hot'))}</span></span>
        </h2>
        {isSearch && selectedProductImage && <div ref={productImageTargetRef} className={`ao-product-image-target${imageLanded ? ' is-landed' : ' is-in-flight'}`} style={{ opacity: imageLanded ? 1 : 0 }} aria-hidden="true"><img src={selectedProductImage} alt="" decoding="async" /></div>}
        {state.thumbnail && <figure className={`ao-photo ${state.phase === 'reading' ? 'scanning' : ''}`}><img src={state.thumbnail} alt="" /><span className="ao-scanline" /></figure>}
        <div className="ao-list-slot">
          {n > 0 && <p className="ao-ingredients" dir="ltr" aria-hidden="true" key={`${state.source}-${n}`} style={{ '--base': `${base}ms`, '--step': `${step}ms` }}>
            {list.map((item, i) => <React.Fragment key={i}><span className="ao-ing" style={{ '--k': i }}>{item}</span>{i < n - 1 && <span className="ao-sep">, </span>}</React.Fragment>)}
          </p>}
        </div>
        <div className="ao-status-line"><span className="ao-status-text" key={`${state.phase}-${stage}`}>{statusText}</span></div>
        <div className="ao-actions"><button type="button" className="ao-cancel-btn" onClick={cancel}>{t('cancel')}</button>{isSlow && <span className="ao-slow-msg">{t('loader_slow')}</span>}</div>
      </div>
    </div>
    {flight && !landed && createPortal(<span ref={flyerRef} className="ao-flyer" dir="auto" aria-hidden="true">{name}</span>, document.body)}
    {imageFlight && !imageLanded && selectedProductImage && createPortal(<span ref={productFlyerRef} className="ao-product-flyer" aria-hidden="true"><img src={selectedProductImage} alt="" draggable="false" /></span>, document.body)}
    {isSearch && createPortal(<span ref={outRef} className="ao-flyer ao-flyer-out" dir="auto" aria-hidden="true">{name}</span>, document.body)}
  </>;
}

/* MiniSearch-backed catalog index. Documents are added in idle slices so initial
   indexing does not monopolize the main thread or delay typing/scrolling. */
function buildEntry(p, index = 0) {
  const name = getProductName(p);
  const brand = getProductBrand(p);
  const productId = String(p?.id ?? '').trim();
  const ingredients = String(p?.ingredients ?? p?.inci ?? p?.inci_list ?? '');
  const category = String(p?.category?.label ?? p?.category?.name ?? p?.category_label ?? p?.type ?? '');
  return {
    p,
    n: normalizeText(name),
    b: normalizeText(brand),
    i: normalizeText(ingredients),
    cnt: splitIngredients(ingredients).length,
    docId: `${index}::${productId || normalizeText(name)}`,
    searchDoc: {
      id: `${index}::${productId || normalizeText(name)}`,
      name: normalizeText(name),
      brand: normalizeText(brand),
      productId: normalizeText(productId),
      category: normalizeText(category),
      ingredients: normalizeText(ingredients),
    },
  };
}

function createProductMiniSearch() {
  return new MiniSearch({
    fields: ['name', 'brand', 'productId', 'category', 'ingredients'],
    idField: 'id',
    tokenize: text => normalizeText(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean),
    processTerm: term => normalizeText(term) || null,
    searchOptions: {
      combineWith: 'AND',
      prefix: term => term.length >= 2,
      fuzzy: term => term.length >= 4 ? 0.2 : false,
      maxFuzzy: 1,
      boost: { name: 6, brand: 7, productId: 5, category: 1.25, ingredients: 0.35 },
    },
  });
}

function useSearchIndex(catalog) {
  const [built, setBuilt] = useState(() => {
    const entries = catalog.map((product, i) => buildEntry(product, i));
    const engine = createProductMiniSearch();
    entries.forEach(entry => engine.add(entry.searchDoc));
    return { source: catalog, entries, entryById: new Map(entries.map(entry => [entry.docId, entry])), engine, ready: true };
  });

  useEffect(() => {
    if (built.source === catalog) return undefined;
    let cancelled = false;
    let handle = 0;
    let usedIdle = false;
    let i = 0;
    const entries = new Array(catalog.length);
    const engine = createProductMiniSearch();
    const schedule = fn => {
      if ('requestIdleCallback' in window) {
        usedIdle = true;
        handle = window.requestIdleCallback(fn, { timeout: 350 });
      } else {
        usedIdle = false;
        handle = window.setTimeout(fn, 16);
      }
    };
    const addSlice = () => {
      if (cancelled) return;
      const started = performance.now();
      while (i < catalog.length && performance.now() - started < 5) {
        const entry = buildEntry(catalog[i], i);
        entries[i] = entry;
        engine.add(entry.searchDoc);
        i += 1;
      }
      if (i < catalog.length) {
        schedule(addSlice);
        return;
      }
      const entryById = new Map(entries.filter(Boolean).map(entry => [entry.docId, entry]));
      setBuilt({ source: catalog, entries, entryById, engine, ready: true });
    };
    schedule(addSlice);
    return () => {
      cancelled = true;
      if (usedIdle) window.cancelIdleCallback?.(handle);
      else window.clearTimeout(handle);
    };
    // `built.source` is checked to avoid restarting the same catalog build when
    // the incremental index finishes and updates state.
  }, [catalog]);

  return useMemo(() => built.source === catalog ? built : { ...built, ready: false }, [built, catalog]);
}
/* ───────────────────────── Page ───────────────────────── */
export default function SearchHomePage() {
  const { lang } = useLang(); const isAr = lang === 'ar'; const isRtl = lang === 'ar';
  const t = useCallback((key) => localTranslations[lang]?.[key] || localTranslations.ar?.[key] || landingTranslations[lang]?.[key] || landingTranslations.ar?.[key] || key, [lang]);
  const [catalog, setCatalog] = useState(POPULAR_PRODUCTS); const [searchQuery, setSearchQuery] = useState('');
  const { state, runFlow, cancel, retry, dispatch, isBusy } = useAnalysisRunner(t, isAr);
  const reportRef = useRef(null); const index = useSearchIndex(catalog);
  const [reportReturning, setReportReturning] = useState(false);
  const reportReturnInProgress = useRef(false);
  const reportReturnTimer = useRef(null);
  const [showConversionModal, setShowConversionModal] = useState(false);
  useEffect(() => {
    const ac = new AbortController();
    const load = () => fetch(CATALOG_URL, { signal: ac.signal }).then(r => r.json()).then(d => { if (Array.isArray(d) && d.length > 0) setCatalog(d); }).catch(() => { /* seed stays */ });
    const id = 'requestIdleCallback' in window ? window.requestIdleCallback(load, { timeout: 2000 }) : setTimeout(load, 200);
    return () => { ac.abort(); if ('requestIdleCallback' in window) window.cancelIdleCallback?.(id); else clearTimeout(id); };
  }, []);
  // Measure the real global header so the docked search and report padding never overlap it.
  useEffect(() => {
    const el = document.querySelector('.wathiq-header-nav'); const home = document.querySelector('.search-home-wrapper');
    if (!el || !home) return;
    const set = () => home.style.setProperty('--site-header-h', `${el.offsetHeight}px`);
    set(); const ro = new ResizeObserver(set); ro.observe(el);
    return () => { ro.disconnect(); home.style.removeProperty('--site-header-h'); };
  }, []);
  const isDesktopPointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  useEffect(() => {
    if (state.view !== 'entrance' || !isDesktopPointer()) return;
    const id = setTimeout(() => document.querySelector('.search-bar-wrapper.hero input')?.focus({ preventScroll: true }), 50);
    return () => clearTimeout(id);
  }, [state.view]);
  useEffect(() => {
    if (!state.error || !isDesktopPointer()) return;
    const sel = state.view === 'entrance' ? '.search-bar-wrapper.hero input' : '.search-bar-wrapper.compact input';
    document.querySelector(sel)?.focus({ preventScroll: true });
  }, [state.error, state.view]);
  useEffect(() => { if (state.outcome === 'success') setSearchQuery(''); }, [state.outcome, state.reportsShown]);
  const compressingRef = useRef(false);
  const handleImage = useCallback(async (file) => {
    if (compressingRef.current || isBusy()) return;
    if (!file?.type?.startsWith('image/')) { dispatch({ type: 'ERROR', fromUi: true, error: { code: 'not_image', message: t('error_not_image'), retryable: false } }); return; }
    compressingRef.current = true;
    try { const res = await compressImage(file); runFlow({ type: 'scan', ...res }); }
    catch { dispatch({ type: 'ERROR', fromUi: true, error: { code: 'compress', message: t('error_image_unreadable'), retryable: false } }); }
    finally { compressingRef.current = false; }
  }, [runFlow, dispatch, t, isBusy]);
  useEffect(() => {
    const onPaste = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(e.target?.tagName)) return;
      const f = Array.from(e.clipboardData?.files || []).find(x => x.type.startsWith('image/'));
      if (f) handleImage(f);
    };
    const hasFiles = (e) => Array.from(e.dataTransfer?.types || []).includes('Files');
    const onDragOver = (e) => { if (hasFiles(e)) e.preventDefault(); };
    const onDrop = (e) => {
      if (!hasFiles(e)) return; e.preventDefault();
      const f = Array.from(e.dataTransfer.files || []).find(x => x.type.startsWith('image/'));
      if (f) handleImage(f);
    };
    window.addEventListener('paste', onPaste); window.addEventListener('dragover', onDragOver); window.addEventListener('drop', onDrop);
    return () => { window.removeEventListener('paste', onPaste); window.removeEventListener('dragover', onDragOver); window.removeEventListener('drop', onDrop); };
  }, [handleImage]);
  /* All header visibility transitions are driven via the Web Animations API so they
   never snap — across entrance cleanup (transition:none) and the
   html.wathiq-analyzing !important mask. Logical "was visible" state lives in a ref
   so we don't have to trust getComputedStyle while !important is masking. */
const headerPrevRef = useRef({ view: null, analyzing: false });
useLayoutEffect(() => {
  const header = document.querySelector('.wathiq-header-nav');
  if (!header) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isEntrance = state.view === 'entrance';
  const isAnalyzing = state.status === 'analyzing';
  const prev = headerPrevRef.current;
  const isFirst = prev.view === null;
  headerPrevRef.current = { view: state.view, analyzing: isAnalyzing };

  const cancelSlide = () =>
    header.getAnimations().forEach(a => { if (a.id === 'wathiq-header-slide') a.cancel(); });

  const setHidden = (hidden) => {
    header.style.opacity = hidden ? '0' : '1';
    header.style.transform = hidden ? 'translateY(-100%)' : 'translateY(0)';
    header.style.pointerEvents = hidden ? 'none' : 'auto';
    header.toggleAttribute('inert', hidden);
  };

  const slide = (fromHidden, toHidden) => {
    if (fromHidden === toHidden || reduceMotion) return;
    cancelSlide();
    const anim = header.animate(
      [
        { opacity: fromHidden ? 0 : 1, transform: fromHidden ? 'translateY(-100%)' : 'translateY(0)' },
        { opacity: toHidden   ? 0 : 1, transform: toHidden   ? 'translateY(-100%)' : 'translateY(0)' }
      ],
      { duration: 420, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'forwards' }
    );
    anim.id = 'wathiq-header-slide';
    anim.onfinish = () => anim.cancel();
  };

  /* ── Entrance view: entrance scroll driver owns the header per frame ── */
  if (isEntrance) {
    if (isFirst || reduceMotion) { cancelSlide(); setHidden(true); return; }
    if (prev.view === 'report' && !prev.analyzing) {
      // Handing back from a visible report — slide out first, then driver takes over.
      setHidden(true);
      slide(false, true);
      return;
    }
    // Rare: analysis toggled while on entrance. Animate the reveal if scroll says visible.
    if (prev.analyzing && !isAnalyzing) {
      const shouldShow = window.scrollY > window.innerHeight * 0.5;
      if (shouldShow) { setHidden(false); slide(true, false); return; }
    }
    cancelSlide();
    return;
  }

  /* ── Report view (with or without analyzing): we own the header entirely ── */
  const targetHidden = isAnalyzing;
  setHidden(targetHidden);
  if (isFirst || reduceMotion) return;

  // Previous visibility from LOGICAL state (getComputedStyle lies under !important).
  // Entrance ⇒ hidden (report only appears after an analysis masked the header).
  const wasHidden = prev.view === 'entrance' ? true : prev.analyzing;
  slide(wasHidden, targetHidden);
}, [state.view, state.status]);
  /* Entrance scroll: continuous progress lives in CSS variables; React only sees two booleans. */
  const lockedRef = useRef(false); const scrollCtl = useRef({ down: () => {}, up: () => {} });
  const [searchMounted, setSearchMounted] = useState(false); const [searchActive, setSearchActive] = useState(false);
  useLayoutEffect(() => {
    if (!searchMounted && state.view !== 'report') return;
    const hero = document.getElementById('entrance'); const stickySearch = document.querySelector('.sticky-search-wrapper');
    if (!hero || !stickySearch) return;
    stickySearch.style.setProperty('--hero-h', `${hero.offsetHeight || window.innerHeight}px`);
  }, [searchMounted, state.view]);
  useEffect(() => {
    if (state.view !== 'entrance') { setSearchMounted(false); setSearchActive(false); return; }
    const root = document.documentElement; root.classList.add('snap-scroll-root');
    const hero = document.getElementById('entrance');
    const hasTimeline = typeof CSS !== 'undefined' && !!CSS.supports && CSS.supports('animation-timeline: scroll()');
    const clamp01 = (v) => Math.min(1, Math.max(0, v));
    let header = document.querySelector('.wathiq-header-nav'); let heroH = window.innerHeight || 1; let raf = 0;
    const measure = () => {
      heroH = (hero && hero.offsetHeight) || window.innerHeight || 1; const heroHeight = `${heroH}px`;
      if (hero) hero.style.setProperty('--hero-h', heroHeight);
      if (!header) header = document.querySelector('.wathiq-header-nav');
      if (header) header.style.setProperty('--hero-h', heroHeight);
      const ss = document.querySelector('.sticky-search-wrapper'); if (ss) ss.style.setProperty('--hero-h', heroHeight);
    };
    const apply = () => {
      raf = 0; const y = window.scrollY; const h = clamp01((y / heroH - 0.3) / 0.5);
      const ss = document.querySelector('.sticky-search-wrapper'); if (ss) ss.style.setProperty('--hero-h', `${heroH}px`);
      if (!hasTimeline) {
        if (hero) { hero.style.setProperty('--scroll-p', String(clamp01(y / (0.5 * heroH)))); hero.style.setProperty('--scroll-t', String(clamp01(y / heroH))); }
        if (ss) ss.style.setProperty('--scroll-h', String(h));
        if (!header) header = document.querySelector('.wathiq-header-nav');
        if (header) { header.style.setProperty('--scroll-h', String(h)); header.style.opacity = String(h); header.style.transform = `translateY(${(1 - h) * -100}%)`; }
      }
      setSearchMounted(prev => (prev === (y > 0) ? prev : y > 0));
      setSearchActive(prev => (prev === (h > 0.6) ? prev : h > 0.6));
      if (!header) header = document.querySelector('.wathiq-header-nav');
      if (header) { header.style.pointerEvents = h > 0.5 ? 'auto' : 'none'; header.toggleAttribute('inert', h <= 0.5); }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(apply); };
    measure(); const ro = hero && 'ResizeObserver' in window ? new ResizeObserver(() => { measure(); apply(); }) : null; ro?.observe(hero);
    window.addEventListener('scroll', onScroll, { passive: true }); apply();
    return () => {
      window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); ro?.disconnect(); root.classList.remove('snap-scroll-root');
      if (hero) { hero.style.removeProperty('--hero-h'); hero.style.removeProperty('--scroll-p'); hero.style.removeProperty('--scroll-t'); }
      const hd = header || document.querySelector('.wathiq-header-nav');
      if (hd) { hd.style.removeProperty('--hero-h'); hd.style.removeProperty('--scroll-h'); hd.style.pointerEvents = 'auto'; hd.style.opacity = ''; hd.style.transform = ''; hd.removeAttribute('inert'); }
      const ss = document.querySelector('.sticky-search-wrapper'); if (ss) { ss.style.removeProperty('--hero-h'); ss.style.removeProperty('--scroll-h'); }
    };
  }, [state.view]);
  useEffect(() => {
    if (state.view !== 'report') return;
    const header = document.querySelector('.wathiq-header-nav'); if (!header) return;
    header.style.opacity = '1'; header.style.transform = 'translateY(0)'; header.style.pointerEvents = 'auto'; header.removeAttribute('inert');
  }, [state.view]);
  /* History: Back from a report returns to the entrance. */
  useEffect(() => {
    if (state.view !== 'report') return;
    if (!window.history.state?.wathiqView) window.history.pushState({ wathiqView: 'report' }, '');
    else window.history.replaceState({ wathiqView: 'report' }, '');
  }, [state.view, state.reportsShown]);
  useEffect(() => {
    const onPop = (e) => {
      if (state.view === 'report' && e.state?.wathiqView !== 'report' && !e.state?.wathiqModal) {
        clearTimeout(reportReturnTimer.current); reportReturnInProgress.current = false; setReportReturning(false);
        dispatch({ type: 'RESET_VIEW' }); window.scrollTo({ top: 0, behavior: 'instant' });
      }
    };
    window.addEventListener('popstate', onPop); return () => window.removeEventListener('popstate', onPop);
  }, [state.view, dispatch]);
  /* From the top of a successful report, an upward gesture returns to the hero with the same tween duration.
     This is deliberately separate from (and does not alter) the existing hero/content scroll driver. */
  useEffect(() => {
    if (state.view !== 'report' || showConversionModal) {
      clearTimeout(reportReturnTimer.current);
      reportReturnInProgress.current = false;
      setReportReturning(false);
      return;
    }
    let touchStartY = null;
    const isInteractiveTarget = (target) => !!target?.closest?.('input, textarea, select, button, a, [role="option"], .sb-dropdown, [contenteditable="true"]');
    const beginReturn = (event) => {
      if (reportReturnInProgress.current) {
        if (event?.cancelable) event.preventDefault();
        return;
      }
      reportReturnInProgress.current = true;
      if (event?.cancelable) event.preventDefault();
      setReportReturning(true);
      const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : PAGE_TWEEN_MS;
      reportReturnTimer.current = setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'instant' });
        setReportReturning(false);
        reportReturnInProgress.current = false;
        dispatch({ type: 'RESET_VIEW' });
      }, duration || 16);
    };
    const onWheel = (event) => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || event.deltaY >= -8 || isInteractiveTarget(event.target)) return;
      if (window.scrollY <= EDGE_PX) beginReturn(event);
    };
    const onTouchStart = (event) => {
      if (event.touches.length !== 1 || isInteractiveTarget(event.target)) { touchStartY = null; return; }
      touchStartY = event.touches[0].clientY;
    };
    const onTouchMove = (event) => {
      if (touchStartY == null || !event.touches.length || isInteractiveTarget(event.target)) return;
      const downDistance = event.touches[0].clientY - touchStartY;
      if (downDistance > 28 && window.scrollY <= 24) beginReturn(event);
    };
    const onTouchEnd = () => { touchStartY = null; };
    const onKeyDown = (event) => {
      if (!['ArrowUp', 'PageUp', 'Home'].includes(event.key) || isInteractiveTarget(event.target)) return;
      if (window.scrollY <= EDGE_PX) beginReturn(event);
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
      clearTimeout(reportReturnTimer.current);
    };
  }, [state.view, dispatch, showConversionModal]);
  /* Overlay lifecycle: success exits with a fade; errors and cancel unmount immediately. */
  const [ov, setOv] = useState({ mounted: false, exiting: false }); const ovMountedRef = useRef(false); const ovTimer = useRef(null);
  useEffect(() => { ovMountedRef.current = ov.mounted; }, [ov.mounted]); useEffect(() => () => clearTimeout(ovTimer.current), []);
  useEffect(() => () => clearTimeout(reportReturnTimer.current), []);
  useEffect(() => {
    if (state.status === 'analyzing') { clearTimeout(ovTimer.current); setOv({ mounted: true, exiting: false }); return; }
    if (!ovMountedRef.current) return;
    if (state.outcome === 'success') {
      window.scrollTo({ top: 0, behavior: 'instant' }); setOv({ mounted: true, exiting: true });
      requestAnimationFrame(() => reportRef.current?.focus({ preventScroll: true }));
      ovTimer.current = setTimeout(() => setOv({ mounted: false, exiting: false }), EXIT_MS);
    } else setOv({ mounted: false, exiting: false });
  }, [state.status, state.outcome]);
  /* One shared reveal observer. */
  useEffect(() => {
    const obs = new IntersectionObserver(entries => entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-in'); obs.unobserve(en.target); } }), { threshold: 0, rootMargin: '0px 0px 18% 0px' });
    document.querySelectorAll('.reveal:not(.is-in)').forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, [state.view]);
  const handleSearchSelect = useCallback((product, origin) => runFlow({ type: 'search', product, origin }), [runFlow]);
  const handleSearchText = useCallback((text) => runFlow({ type: 'paste', text }), [runFlow]);
  const handleQueryChange = useCallback((v) => { setSearchQuery(v); dispatch({ type: 'CLEAR_ERROR' }); }, [dispatch]);
  const closeConversion = useCallback(() => setShowConversionModal(false), []); useHistoryLayer(showConversionModal, closeConversion);
  useEffect(() => { lockedRef.current = state.status === 'analyzing' || showConversionModal; });
  useSectionScroll(state.view === 'entrance', lockedRef, scrollCtl);
  const scrollToContent = () => scrollCtl.current.down();
  const structData = useMemo(() => ({
    '@context': 'https://schema.org', '@type': 'WebApplication',
    name: isAr ? 'وثيق - محرك تحليل فاعلية المنتجات التجميلية' : 'Wathiq - Cosmetic Product Efficacy Engine',
    url: typeof window !== 'undefined' ? window.location.href : undefined,
    applicationCategory: 'HealthApplication', operatingSystem: 'Any (Web-based)',
    description: isAr ? 'تحليل علمي فوري لمكونات المنتجات التجميلية' : 'Instant scientific INCI ingredient breakdown and marketing-claim verification',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  }), [isAr]);
  /* A new analysis started from the docked bar: the previous report fades out so the loader sits on a clean page. */
  const reportBusy = state.view === 'report' && state.status === 'analyzing';
  /* Any analysis, from any scroll position or view, clears the whole screen (including the global header,
     which lives outside this component) so the loader sits on an empty page. Scroll position is untouched,
     so Cancel / an error fades everything back exactly where the person was. */
  const analyzing = state.status === 'analyzing';
  useEffect(() => {
    const root = document.documentElement; root.classList.toggle('wathiq-analyzing', analyzing);
    return () => root.classList.remove('wathiq-analyzing');
  }, [analyzing]);
  const inlineError = state.error ? { ...state.error, onRetry: retry } : null;
  const searchProps = { value: searchQuery, onChange: handleQueryChange, onSelectProduct: handleSearchSelect, onSubmitText: handleSearchText, onImage: handleImage, disabled: state.status === 'analyzing', index, catalog, t, error: inlineError };
  return <div className={`search-home-wrapper${analyzing ? ' is-analyzing' : ''}`} data-view={state.view} dir={isAr ? 'rtl' : 'ltr'}>
    <SEO title={isAr ? 'وثيق | التحقق من ادعاءات المنتجات التجميلية' : 'Wathiq | Cosmetic Product Efficacy Search Engine'} description={isAr ? 'ابحثي عن أي منتج تجميلي واكتشف فاعليته وأمانه الحقيقي قبل الشراء مع محرك وثيق العلمي.' : 'Search any cosmetic product and discover whether it is truly worth buying.'} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structData) }} />
    {(state.view === 'report' || searchMounted) && <div className={`sticky-search-wrapper${reportBusy ? ' is-busy' : ''}`} data-view={state.view} {...inertProps((state.view === 'entrance' && !searchActive) || reportBusy)}><SearchBar variant="compact" {...searchProps} /></div>}
    {state.view === 'entrance' && <section id="entrance" className={state.status === 'analyzing' ? 'analyzing-fade' : ''}>
      <div className="entrance-brand"><img src={wathiqLogo} alt="" className="sh-logo" /><span className="sh-wordmark">{t('brand_name')}</span></div>
      <div className="entrance-center">
        <h1 className="entrance-h1" aria-label={t('entrance_h1')}>
          {t('entrance_h1').trim().split(/\s+/).map((word, i, words) => <React.Fragment key={`${i}-${word}`}><span className="hero-word" style={{ '--word-index': i }} aria-hidden="true"><span className="hero-word-rise"><span className="hero-word-inner">{word}</span></span></span>{i < words.length - 1 ? ' ' : null}</React.Fragment>)}
        </h1>
        <SearchBar variant="hero" {...searchProps} />
      </div>
      <div className="entrance-bottom">
        <button type="button" className="scroll-cue" aria-label={t('scroll_cue_aria')} onClick={scrollToContent}><ChevronDown size={24} aria-hidden="true" /></button>
        <div className="entrance-links"><a href="/about">{t('about')}</a><a href="/blog">{t('blog')}</a><a href="/privacy">{t('privacy')}</a><a href={PLAY_STORE_URL} target="_blank" rel="noreferrer">{t('get_app')}</a></div>
      </div>
    </section>}
    {state.view === 'report' && state.report && <section id="report" key={state.reportsShown} ref={reportRef} tabIndex={-1} className={`report-section entering${reportReturning ? ' report-returning' : ''}${reportBusy ? ' report-resetting' : ''}`} {...inertProps(reportBusy)}><AnalysisReportDashboard analysisResult={state.report} activeProduct={state.product} isAr={isAr} resultsRef={null} onSaveClick={() => setShowConversionModal(true)} /></section>}
    <div id="content" {...inertProps(analyzing)}>
      <div className="reveal reveal--ticker"><LandingTicker /></div>
      <div className="reveal reveal--bento"><BentoFeaturesSection /></div>
      <div className="reveal reveal--treasure"><TreasureMapSection t={t} isRtl={isRtl} /></div>
      <div className="reveal reveal--citations"><ScientificCitationsSection t={t} isRtl={isRtl} /></div>
      <section className="wathiq-blog-section reveal reveal--blog" dir={isRtl ? 'rtl' : 'ltr'}>
        <div className="container"><header className="wathiq-section-header"><h2 className="wathiq-section-title">{t('blog_title_1')}<span className="wathiq-section-accent">{t('blog_title_mint')}</span></h2><p className="wathiq-section-subtitle">{t('blog_subtitle')}</p></header>
          <div className="wathiq-blog-marquee" aria-label={t('blog_title_1')}><div className={`wathiq-blog-track ${isRtl ? 'wathiq-rtl-track' : 'wathiq-ltr-track'}`}>
            {[...(allArticles[lang] || articlesAr), ...(allArticles[lang] || articlesAr)].map((article, idx) => <a href={`/blog/${article.slug}`} key={`${article.slug}-${idx}`} className={`wathiq-blog-card ${article.category === 'claims' ? 'wathiq-blog-card--claims' : 'wathiq-blog-card--science'}`} dir={isRtl ? 'rtl' : 'ltr'}>
              <div className="wathiq-blog-card-meta"><span className="wathiq-blog-card-category">{article.category === 'claims' ? t('blog_cat_claims') : t('blog_cat_science')}</span><span className="wathiq-blog-card-read">{article.readTime} {t('blog_read_min')}</span></div>
              <h3 className="wathiq-blog-card-title">{article.seo.title.split(' | ')[0]}</h3><p className="wathiq-blog-card-excerpt">{article.seo.description}</p>
              <div className="wathiq-blog-card-footer"><span className="wathiq-blog-read-link">{t('blog_read_btn')} <span aria-hidden="true">{isRtl ? '←' : '→'}</span></span></div>
            </a>)}
          </div></div><div className="wathiq-blog-cta"><a href="/blog" className="wathiq-blog-cta-link">{t('blog_cta_btn')}</a></div>
        </div>
      </section>
      <section className="wathiq-footer-cta reveal reveal--footer" dir={isRtl ? 'rtl' : 'ltr'}>
        <div className="container wathiq-footer-cta-content"><div className="wathiq-footer-brand"><img src={wathiqLogo} alt="Wathiq" className="wathiq-footer-logo" /></div>
          <h2 className="wathiq-footer-headline">{t('footer_headline')}</h2><p className="wathiq-footer-subtitle">{t('footer_sub')}</p>
          <div className="wathiq-footer-actions"><button className="btn-primary large play-store" onClick={() => { try { analyticsService.trackDownload('play_store', 'footer'); } catch { /* ignore */ } window.open(PLAY_STORE_URL, '_blank'); }}><div className="btn-text-stack"><span className="btn-sub">{t('download_free')}</span><span className="btn-title play-font">Play Store</span></div></button></div>
        </div>
      </section>
      <WathiqFooter />
    </div>
    {ov.mounted && <AnalysisOverlay state={state} t={t} cancel={cancel} exiting={ov.exiting} />}
    <SearchHomeModals isAr={isAr} showConversionModal={showConversionModal} setShowConversionModal={setShowConversionModal} analyzing={false} showOptionsModal={false} setShowOptionsModal={() => {}} pendingProduct={null} selectedClaims={[]} setSelectedClaims={() => {}} analyzeProduct={() => {}} showPasteModal={false} setShowPasteModal={() => {}} pasteCategory="skin_serum" setPasteCategory={() => {}} pasteIngredients="" setPasteIngredients={() => {}} handlePasteSubmit={() => {}} showScanModal={false} setShowScanModal={() => {}} selectedImageName="" setSelectedImageFile={() => {}} setSelectedImageName={() => {}} handleImageProcess={() => {}} scanError="" />
  </div>;
}
// --- END OF FILE SearchHomePage.jsx ---