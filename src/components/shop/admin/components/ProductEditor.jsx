import React, { useEffect, useState } from 'react';
import { ImagePlus, Save, UploadCloud } from 'lucide-react';
import { SHOP_BRANDS, SHOP_PRODUCT_TYPES, resolveShopProductType } from '../../shopCatalog';

const CONTENT_LOCALES = [
  { id: 'ar', labelKey: 'arabicLabel', fallback: 'العربية', dir: 'rtl' },
  { id: 'fr', labelKey: 'frenchLabel', fallback: 'Français', dir: 'ltr' },
  { id: 'en', labelKey: 'englishLabel', fallback: 'English', dir: 'ltr' },
];

const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

const localizedValue = (value, currentLang) => {
  if (value && typeof value === 'object') {
    return { ar: value.ar || '', fr: value.fr || '', en: value.en || '' };
  }
  const legacyText = value || '';
  return {
    // Keep legacy string-based products editable even when the admin UI is set to French or English.
    ar: legacyText,
    fr: currentLang === 'fr' ? legacyText : '',
    en: currentLang === 'en' ? legacyText : '',
  };
};

export default function ProductEditor({ product, lang, copy, onSave, onClose }) {
  const [form, setForm] = useState(() => ({
    name: localizedValue(product?.name, lang),
    description: localizedValue(product?.description, lang),
    brand: product?.brand || '',
    category: resolveShopProductType(product?.category || 'skincare'),
    price: product?.price ?? '',
    compareAtPrice: product?.compareAtPrice ?? '',
    sku: product?.sku || '',
    stock: product?.stock === null || product?.stock === undefined ? '' : String(product.stock),
    imageUrl: product?.imageUrl || '',
    imagePath: product?.imagePath || '',
    imageProvider: product?.imageProvider || '',
    imagePublicId: product?.imagePublicId || '',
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
  const updateLocalized = (field, locale, value) => setForm((current) => ({
    ...current,
    [field]: { ...current[field], [locale]: value },
  }));

  const handleImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!IMAGE_TYPES.has(file.type)) {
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
    update('imageUrl', '');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!String(form.name.ar || '').trim()) {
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
    if (form.stock !== '' && (!Number.isInteger(Number(form.stock)) || Number(form.stock) < 0)) {
      setError(copy.priceRequired);
      return;
    }
    if (form.compareAtPrice !== '' &&
        (!Number.isFinite(Number(form.compareAtPrice)) || Number(form.compareAtPrice) < 0)) {
      setError(copy.priceRequired);
      return;
    }

    const payload = {
      ...form,
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice === '' ? null : Number(form.compareAtPrice),
      stock: form.stock === '' ? null : Number(form.stock),
      sortOrder: Number.isFinite(Number(form.sortOrder)) ? Number(form.sortOrder) : 1000,
      category: resolveShopProductType(form.category),
    };

    setSaving(true);
    try {
      await onSave({
        productId: product?.id || null,
        payload,
        imageFile,
        previousImage: product || null,
      });
    } catch (saveError) {
      const messages = {
        SHOP_CLOUDINARY_NOT_CONFIGURED: copy.imageUploadNotConfigured,
        SHOP_CLOUDINARY_AUTH_REQUIRED: copy.imageUploadAuthRequired,
        SHOP_CLOUDINARY_SIGN_FAILED: copy.imageUploadFailed,
        SHOP_CLOUDINARY_UPLOAD_FAILED: copy.imageUploadFailed,
        SHOP_CLOUDINARY_DELETE_FAILED: copy.imageUploadFailed,
      };
      setError(messages[saveError?.message] || copy.saveError);
    } finally {
      setSaving(false);
    }
  };

  const currentImage = previewUrl || form.imageUrl;
  return (
    <form className="shop-admin-editor" onSubmit={handleSubmit}>
      <section className="shop-admin-localized-section">
        <div className="shop-admin-localized-heading">
          <strong>{copy.name}</strong>
          <small>{copy.nameRequired}</small>
        </div>
        <div className="shop-admin-localized-grid">
          {CONTENT_LOCALES.map((locale) => (
            <label className="shop-admin-field" key={'name-' + locale.id}>
              <span>{copy[locale.labelKey] || locale.fallback}{locale.id === 'ar' ? ' · *' : ''}</span>
              <input
                dir={locale.dir}
                value={form.name[locale.id] || ''}
                onChange={(event) => updateLocalized('name', locale.id, event.target.value)}
                maxLength={160}
                required={locale.id === 'ar'}
              />
            </label>
          ))}
        </div>
      </section>

      <section className="shop-admin-localized-section">
        <div className="shop-admin-localized-heading">
          <strong>{copy.description}</strong>
          <small>{copy.optional}</small>
        </div>
        <div className="shop-admin-localized-grid">
          {CONTENT_LOCALES.map((locale) => (
            <label className="shop-admin-field" key={'description-' + locale.id}>
              <span>{copy[locale.labelKey] || locale.fallback}</span>
              <textarea
                dir={locale.dir}
                rows={3}
                value={form.description[locale.id] || ''}
                onChange={(event) => updateLocalized('description', locale.id, event.target.value)}
                maxLength={1200}
              />
            </label>
          ))}
        </div>
      </section>

      <div className="shop-admin-form-grid">
        <label className="shop-admin-field">
          <span>{copy.category}</span>
          <select value={form.category} onChange={(event) => update('category', event.target.value)} required>
            {SHOP_PRODUCT_TYPES.map((type) => (
              <option value={type.id} key={type.id}>{type.label[lang] || type.label.ar}</option>
            ))}
          </select>
        </label>

        <label className="shop-admin-field">
          <span>{copy.brand}</span>
          <input
            list="wathiq-shop-brand-options"
            value={form.brand}
            onChange={(event) => update('brand', event.target.value)}
            maxLength={100}
            placeholder={copy.brandHint}
            autoComplete="off"
          />
          <datalist id="wathiq-shop-brand-options">
            {SHOP_BRANDS.map((brand) => <option value={brand} key={brand} />)}
          </datalist>
        </label>

        <label className="shop-admin-field">
          <span>{copy.price} (دج)</span>
          <input type="number" inputMode="decimal" min="0" step="1" value={form.price}
            onChange={(event) => update('price', event.target.value)} required />
        </label>
        <label className="shop-admin-field">
          <span>{copy.comparePrice} (دج)</span>
          <input type="number" min="0" step="1" value={form.compareAtPrice}
            onChange={(event) => update('compareAtPrice', event.target.value)} />
        </label>
        <label className="shop-admin-field">
          <span>{copy.sku}</span>
          <input value={form.sku} onChange={(event) => update('sku', event.target.value)} maxLength={80} />
        </label>
        <label className="shop-admin-field">
          <span>{copy.sortOrder}</span>
          <input type="number" step="1" value={form.sortOrder}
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
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={handleImage} />
          </label>
          <small>{imageFile?.name || copy.noImage}</small>
          <small>{copy.imageUploadHint}</small>
          <label className="shop-admin-field shop-admin-image-url">
            <span>{copy.imageURL}</span>
            <input type="url" value={form.imageUrl} onChange={(event) => {
              const value = event.target.value;
              update('imageUrl', value);
              update('imagePath', '');
              update('imageProvider', value ? 'external' : '');
              update('imagePublicId', '');
              setImageFile(null);
            }} placeholder="https://..." />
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
