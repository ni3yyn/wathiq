import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Check, CheckCircle2, Copy, ImagePlus, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLang } from '../../../context/LangContext';
import SEO from '../../SEO';
import {
  listShopProductsMissingImages,
  saveShopProductImageNote,
  uploadShopProductImage,
} from './shopAdminService';
import './ProductImageQueue.css';

const COPY = {
  ar: {
    title: 'استكمال صور المنتجات',
    subtitle: 'انسخ اسم المنتج، ابحث عن صورة PNG شفافة، ثم ارفعها.',
    remaining: 'صورة متبقية',
    back: 'العودة إلى المنتجات',
    copy: 'نسخ اسم المنتج',
    copied: 'تم النسخ',
    upload: 'رفع PNG',
    uploading: 'جارٍ الرفع…',
    loading: 'جارٍ تحميل المنتجات…',
    empty: 'اكتملت صور جميع المنتجات.',
    loadError: 'تعذّر تحميل قائمة المنتجات.',
    copyError: 'تعذّر نسخ الاسم.',
    pngError: 'ارفع صورة PNG فقط.',
    sizeError: 'يجب ألا يتجاوز حجم الصورة 5 ميغابايت.',
    uploadError: 'تعذّر رفع الصورة. حاول مجدداً.',
    noteLabel: 'ملاحظة المنتج',
    notePlaceholder: 'أضف ملاحظة...',
    noteSaved: 'حُفظت',
    noteSaving: 'جارٍ الحفظ…',
    noteSaveError: 'تعذّر حفظ الملاحظة.',
  },
  en: {
    title: 'Complete product images',
    subtitle: 'Copy a product name, find a transparent PNG, then upload it.',
    remaining: 'images remaining',
    back: 'Back to products',
    copy: 'Copy product name',
    copied: 'Copied',
    upload: 'Upload PNG',
    uploading: 'Uploading…',
    loading: 'Loading products…',
    empty: 'All products have images.',
    loadError: 'Could not load the product list.',
    copyError: 'Could not copy the product name.',
    pngError: 'Please upload a PNG image.',
    sizeError: 'The image must be 5 MB or smaller.',
    uploadError: 'Image upload failed. Please try again.',
    noteLabel: 'Product note',
    notePlaceholder: 'Add a note…',
    noteSaved: 'Saved',
    noteSaving: 'Saving…',
    noteSaveError: 'Could not save the note.',
  },
  fr: {
    title: 'Ajouter les images produits',
    subtitle: 'Copiez le nom, trouvez un PNG transparent, puis importez-le.',
    remaining: 'images restantes',
    back: 'Retour aux produits',
    copy: 'Copier le nom du produit',
    copied: 'Copié',
    upload: 'Importer PNG',
    uploading: 'Importation…',
    loading: 'Chargement des produits…',
    empty: 'Tous les produits ont une image.',
    loadError: 'Impossible de charger la liste des produits.',
    copyError: 'Impossible de copier le nom.',
    pngError: 'Veuillez importer une image PNG.',
    sizeError: 'L’image ne doit pas dépasser 5 Mo.',
    uploadError: 'Échec de l’importation. Réessayez.',
    noteLabel: 'Note du produit',
    notePlaceholder: 'Ajouter une note…',
    noteSaved: 'Enregistrée',
    noteSaving: 'Enregistrement…',
    noteSaveError: 'Impossible d’enregistrer la note.',
  },
};

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const getProductName = (product, lang) => {
  if (typeof product.name === 'string') return product.name;
  const name = product.name && typeof product.name === 'object' ? product.name : {};
  return String(name[lang] || name.en || name.fr || name.ar || '').trim();
};

function ProductImageQueueRow({ product, lang, copy, busy, copied, onCopy, onUpload, onSaveNote }) {
  const inputRef = useRef(null);
  const name = getProductName(product, lang);
  const [note, setNote] = useState(product.imageSearchNote || '');
  const [noteSaving, setNoteSaving] = useState(false);
  const [noteSaved, setNoteSaved] = useState(false);

  const handleNoteBlur = async () => {
    if (note === (product.imageSearchNote || '') || noteSaving) return;
    setNoteSaving(true);
    setNoteSaved(false);
    try {
      await onSaveNote(product.id, note);
      setNoteSaved(true);
    } catch {
      setNoteSaved(false);
    } finally {
      setNoteSaving(false);
    }
  };

  const handleFile = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) onUpload(product, file);
  };

  return (
    <article className="shop-image-queue-row">
      <strong className="shop-image-queue-name" dir="auto">{name || '—'}</strong>
      <label className="shop-image-queue-note">
        <input
          type="text"
          value={note}
          onChange={(event) => { setNote(event.target.value.slice(0, 500)); setNoteSaved(false); }}
          onBlur={handleNoteBlur}
          maxLength={500}
          placeholder={copy.notePlaceholder}
          aria-label={copy.noteLabel + ': ' + name}
        />
        <span aria-live="polite">{noteSaving ? copy.noteSaving : noteSaved ? copy.noteSaved : ''}</span>
      </label>
      <div className="shop-image-queue-actions">
        <button
          type="button"
          className="shop-image-queue-copy"
          onClick={() => onCopy(product, name)}
          aria-label={copy.copy}
          title={copied ? copy.copied : copy.copy}
        >
          {copied ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
          <span>{copied ? copy.copied : copy.copy}</span>
        </button>
        <input
          ref={inputRef}
          className="shop-image-queue-file"
          type="file"
          accept="image/png,.png"
          onChange={handleFile}
          aria-label={copy.upload}
        />
        <button
          type="button"
          className="shop-image-queue-upload"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
        >
          <Upload size={17} aria-hidden="true" />
          <span>{busy ? copy.uploading : copy.upload}</span>
        </button>
      </div>
    </article>
  );
}

export default function ProductImageQueue() {
  const { lang = 'ar' } = useLang();
  const copy = COPY[lang] || COPY.ar;
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [notice, setNotice] = useState(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setNotice(null);
    try {
      const rows = await listShopProductsMissingImages();
      setProducts(rows);
    } catch (error) {
      console.error('[Wathiq Shop Admin] Image queue load failed:', error);
      setNotice({ tone: 'error', message: copy.loadError });
    } finally {
      setLoading(false);
    }
  }, [copy.loadError]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const handleSaveNote = async (productId, note) => {
    try {
      await saveShopProductImageNote(productId, note);
      setProducts((current) => current.map((product) => product.id === productId
        ? { ...product, imageSearchNote: note } : product));
      setNotice(null);
    } catch (error) {
      console.error('[Wathiq Shop Admin] Product image note save failed:', error);
      setNotice({ tone: 'error', message: copy.noteSaveError });
      throw error;
    }
  };

  const handleCopy = async (product, name) => {
    try {
      if (!name) throw new Error('PRODUCT_NAME_MISSING');
      await navigator.clipboard.writeText(name);
      setCopiedId(product.id);
      setNotice(null);
    } catch (error) {
      console.warn('[Wathiq Shop Admin] Product name copy failed:', error);
      setNotice({ tone: 'error', message: copy.copyError });
    }
  };

  const handleUpload = async (product, file) => {
    if (file.type !== 'image/png') {
      setNotice({ tone: 'error', message: copy.pngError });
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setNotice({ tone: 'error', message: copy.sizeError });
      return;
    }

    setBusyId(product.id);
    setNotice(null);
    try {
      await uploadShopProductImage(product.id, file);
      setProducts((current) => current.filter((item) => item.id !== product.id));
      setCopiedId((current) => current === product.id ? null : current);
    } catch (error) {
      console.error('[Wathiq Shop Admin] Quick product image upload failed:', error);
      const message = error?.message === 'SHOP_ADMIN_PNG_REQUIRED' ? copy.pngError
        : error?.message === 'SHOP_ADMIN_IMAGE_TOO_LARGE' ? copy.sizeError
          : copy.uploadError;
      setNotice({ tone: 'error', message });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="search-home-wrapper shop-admin shop-image-queue" dir={dir}>
      <SEO title={copy.title} description={copy.subtitle} lang={lang} />
      <Helmet><meta name="robots" content="noindex,nofollow" /></Helmet>
      <main className="shop-image-queue-shell">
        <header className="shop-image-queue-header">
          <Link to="/admin/shop?view=products" className="shop-image-queue-back">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>{copy.back}</span>
          </Link>
          <div className="shop-image-queue-heading">
            <h1>{copy.title}</h1>
            <p>{copy.subtitle}</p>
          </div>
          {!loading ? (
            <div className="shop-image-queue-count" aria-live="polite">
              <strong>{products.length}</strong>
              <span>{copy.remaining}</span>
            </div>
          ) : null}
        </header>

        {notice ? (
          <p className={'shop-image-queue-notice is-' + notice.tone} role="alert">{notice.message}</p>
        ) : null}

        {loading ? (
          <div className="shop-image-queue-state" aria-live="polite">{copy.loading}</div>
        ) : products.length ? (
          <section className="shop-image-queue-list" aria-label={copy.title}>
            {products.map((product) => (
              <ProductImageQueueRow
                key={product.id}
                product={product}
                lang={lang}
                copy={copy}
                busy={busyId !== null}
                copied={copiedId === product.id}
                onCopy={handleCopy}
                onUpload={handleUpload}
                onSaveNote={handleSaveNote}
              />
            ))}
          </section>
        ) : (
          <div className="shop-image-queue-empty">
            <CheckCircle2 size={24} strokeWidth={1.7} aria-hidden="true" />
            <strong>{copy.empty}</strong>
          </div>
        )}
      </main>
    </div>
  );
}
