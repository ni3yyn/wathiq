import React, { useEffect, useState } from 'react';
import { ImagePlus, Save, UploadCloud } from 'lucide-react';

const locales = [
  { id: 'ar', label: 'العربية' },
  { id: 'fr', label: 'Français' },
  { id: 'en', label: 'English' },
];

const localizedValue = (value, currentLang) => {
  if (value && typeof value === 'object') return { ar: value.ar || '', fr: value.fr || '', en: value.en || '' };
  return { ar: currentLang === 'ar' ? value || '' : '', fr: currentLang === 'fr' ? value || '' : '', en: currentLang === 'en' ? value || '' : '' };
};

export default function ProductEditor({ product, lang, copy, onSave, onClose }) {
  const [locale, setLocale] = useState(lang || 'ar');
  const [form, setForm] = useState(() => ({
    name: localizedValue(product?.name, lang),
    description: localizedValue(product?.description, lang),
    categoryLabel: localizedValue(product?.categoryLabel, lang),
    brand: product?.brand || '',
    category: typeof product?.category === 'string' ? product.category : 'care',
    price: product?.price ?? '',
    compareAtPrice: product?.compareAtPrice ?? '',
    sku: product?.sku || '',
    stock: product?.stock === null || product?.stock === undefined ? '' : String(product.stock),
    imageUrl: product?.imageUrl || '',
    imagePath: product?.imagePath || '',
    isActive: product ? product.isActive === true : true,
    inStock: product ? product.inStock !== false : true,
    featured: product?.featured === true,
    sortOrder: product?.sortOrder ?? 1000,
  }));
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl('');
      return undefined;
    }
    const url = URL.createObjectURL(imageFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const updateLocale = (field, value) => setForm((current) => ({
    ...current, [field]: { ...current[field], [locale]: value },
  }));

  const handleImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type?.startsWith('image/')) {
      setError(copy.selectImageError);
      event.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError(copy.invalidImage);
      event.target.value = '';
      return;
    }
    setError('');
    setImageFile(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!String(form.name.ar || '').trim()) {
      setLocale('ar');
      setError(copy.nameRequired);
      return;
    }
    if (form.price === '' || !Number.isFinite(Number(form.price)) || Number(form.price) < 0) {
      setError(copy.priceRequired);
      return;
    }
    if (form.imageUrl && !/^https:\/\//i.test(form.imageUrl.trim()) && !imageFile) {
      setError(copy.invalidImageUrl);
      return;
    }
    if (form.stock !== '' && (!Number.isFinite(Number(form.stock)) || Number(form.stock) < 0)) {
      setError(copy.priceRequired);
      return;
    }

    const payload = {
      ...form,
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice === '' ? null : Number(form.compareAtPrice),
      stock: form.stock === '' ? null : Number(form.stock),
      sortOrder: Number(form.sortOrder) || 1000,
      category: String(form.category || 'care').trim().toLowerCase(),
    };

    setSaving(true);
    try {
      await onSave({ productId: product?.id || null, payload, imageFile });
    } catch (saveError) {
      setError(copy.saveError);
    } finally {
      setSaving(false);
    }
  };

  const currentImage = previewUrl || form.imageUrl;
  return (
    <form className="shop-admin-editor" onSubmit={handleSubmit}>
      <div className="shop-admin-editor-locales">
        <span>{copy.language}</span>
        <div role="tablist" aria-label={copy.language}>
          {locales.map((item) => (
            <button type="button" key={item.id} role="tab" aria-selected={locale === item.id}
              className={locale === item.id ? 'is-active' : ''} onClick={() => setLocale(item.id)}>{item.label}</button>
          ))}
        </div>
      </div>

      <label className="shop-admin-field">
        <span>{copy.name}</span>
        <input dir={locale === 'ar' ? 'rtl' : 'ltr'} value={form.name[locale] || ''}
          onChange={(event) => updateLocale('name', event.target.value)} maxLength={160} required={locale === 'ar'} />
      </label>
      <label className="shop-admin-field">
        <span>{copy.description}</span>
        <textarea dir={locale === 'ar' ? 'rtl' : 'ltr'} rows={3} value={form.description[locale] || ''}
          onChange={(event) => updateLocale('description', event.target.value)} maxLength={1200} />
      </label>
      <label className="shop-admin-field">
        <span>{copy.category} — {locales.find((item) => item.id === locale)?.label}</span>
        <input dir={locale === 'ar' ? 'rtl' : 'ltr'} value={form.categoryLabel[locale] || ''}
          onChange={(event) => updateLocale('categoryLabel', event.target.value)} />
      </label>

      <div className="shop-admin-form-grid">
        <label className="shop-admin-field">
          <span>{copy.brand}</span><input value={form.brand} onChange={(event) => update('brand', event.target.value)} maxLength={100} />
        </label>
        <label className="shop-admin-field">
          <span>{copy.category} · ID</span><input value={form.category} onChange={(event) => update('category', event.target.value)} maxLength={60} placeholder="skin" />
        </label>
        <label className="shop-admin-field">
          <span>{copy.price} (دج)</span><input type="number" inputMode="decimal" min="0" step="1" value={form.price}
            onChange={(event) => update('price', event.target.value)} required />
        </label>
        <label className="shop-admin-field">
          <span>{copy.comparePrice} (دج)</span><input type="number" min="0" step="1" value={form.compareAtPrice}
            onChange={(event) => update('compareAtPrice', event.target.value)} />
        </label>
        <label className="shop-admin-field">
          <span>{copy.sku}</span><input value={form.sku} onChange={(event) => update('sku', event.target.value)} maxLength={80} />
        </label>
        <label className="shop-admin-field">
          <span>{copy.sortOrder}</span><input type="number" step="1" value={form.sortOrder}
            onChange={(event) => update('sortOrder', event.target.value)} />
        </label>
      </div>

      <div className="shop-admin-image-editor">
        <div className="shop-admin-image-preview">
          {currentImage ? <img src={currentImage} alt="" /> : <ImagePlus size={25} aria-hidden="true" />}
        </div>
        <div className="shop-admin-image-fields">
          <strong>{copy.image}</strong>
          <label className="shop-admin-upload-button">
            <UploadCloud size={16} aria-hidden="true" /><span>{copy.uploadImage}</span>
            <input type="file" accept="image/*" onChange={handleImage} />
          </label>
          <small>{imageFile?.name || copy.noImage}</small>
          <label className="shop-admin-field shop-admin-image-url">
            <span>{copy.imageURL}</span><input type="url" value={form.imageUrl}
              onChange={(event) => update('imageUrl', event.target.value)} placeholder="https://..." />
          </label>
        </div>
      </div>

      <div className="shop-admin-inventory-block">
        <div className="shop-admin-inventory-heading"><strong>{copy.inventory}</strong><small>{copy.stockHint}</small></div>
        <label className="shop-admin-check-row">
          <input type="checkbox" checked={form.stock !== ''} onChange={(event) => update('stock', event.target.checked ? '0' : '')} />
          <span>{copy.trackStock}</span>
        </label>
        {form.stock !== '' ? (
          <label className="shop-admin-field"><span>{copy.stockQty}</span>
            <input type="number" min="0" step="1" value={form.stock} onChange={(event) => update('stock', event.target.value)} />
          </label>
        ) : null}
        <label className="shop-admin-check-row">
          <input type="checkbox" checked={form.inStock} onChange={(event) => update('inStock', event.target.checked)} />
          <span>{copy.inStock}</span>
        </label>
      </div>

      <div className="shop-admin-editor-toggles">
        <label className="shop-admin-check-row">
          <input type="checkbox" checked={form.isActive} onChange={(event) => update('isActive', event.target.checked)} />
          <span>{copy.active}</span>
        </label>
        <label className="shop-admin-check-row">
          <input type="checkbox" checked={form.featured} onChange={(event) => update('featured', event.target.checked)} />
          <span>{copy.featured}</span>
        </label>
      </div>

      {error ? <p className="shop-admin-form-error" role="alert">{error}</p> : null}
      <div className="shop-admin-form-actions">
        <button type="button" className="shop-admin-secondary-button" onClick={onClose} disabled={saving}>{copy.cancel}</button>
        <button type="submit" className="shop-admin-primary-button" disabled={saving}>
          <Save size={16} aria-hidden="true" /><span>{saving ? copy.loading : product ? copy.update : copy.create}</span>
        </button>
      </div>
    </form>
  );
}
