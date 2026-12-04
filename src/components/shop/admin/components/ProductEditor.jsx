import React, { useEffect, useState } from 'react';
import { ImagePlus, Plus, Trash2, UploadCloud } from 'lucide-react';
import { SHOP_BRANDS, SHOP_PRODUCT_TYPES, resolveShopProductType } from '../../shopCatalog';
import ShopDropdown from '../../components/ShopDropdown';
import { normalizeShopTipsSteps } from '../../shopUtils';

const CONTENT_LOCALES = [
  { id: 'ar', labelKey: 'arabicLabel', fallback: 'العربية', dir: 'rtl' },
  { id: 'fr', labelKey: 'frenchLabel', fallback: 'Français', dir: 'ltr' },
  { id: 'en', labelKey: 'englishLabel', fallback: 'English', dir: 'ltr' },
];

const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

const TIP_EDITOR_COPY = {
  ar: {
    helper: 'قسّمي الاستخدام إلى خطوات مرتّبة، واكتبي متى تُطبّق كل خطوة.',
    step: 'الخطوة',
    title: 'عنوان الخطوة (اختياري)',
    instruction: 'طريقة التطبيق',
    timing: 'وقت التطبيق',
    add: 'إضافة خطوة',
    remove: 'حذف الخطوة',
    empty: 'لم تُضف خطوات لهذه اللغة بعد.',
    titlePlaceholder: 'مثلاً: تنظيف البشرة',
    instructionPlaceholder: 'اشرحي طريقة الاستخدام والكمية المناسبة.',
    timingPlaceholder: 'مثلاً: صباحاً، مساءً، بعد التنظيف',
    limit: 'الحد الأقصى 20 خطوة',
  },
  fr: {
    helper: 'Organisez l’utilisation en étapes et précisez quand appliquer chacune.',
    step: 'Étape',
    title: 'Titre de l’étape (facultatif)',
    instruction: 'Instructions d’application',
    timing: 'Moment d’application',
    add: 'Ajouter une étape',
    remove: 'Supprimer l’étape',
    empty: 'Aucune étape ajoutée pour cette langue.',
    titlePlaceholder: 'Ex. : Nettoyer la peau',
    instructionPlaceholder: 'Décrivez comment appliquer le produit et la quantité.',
    timingPlaceholder: 'Ex. : le matin, le soir, après le nettoyage',
    limit: '20 étapes maximum',
  },
  en: {
    helper: 'Break usage into ordered steps and specify when each one should be applied.',
    step: 'Step',
    title: 'Step title (optional)',
    instruction: 'How to apply',
    timing: 'When to apply',
    add: 'Add a step',
    remove: 'Remove step',
    empty: 'No steps have been added for this language yet.',
    titlePlaceholder: 'e.g. Cleanse the skin',
    instructionPlaceholder: 'Explain how to use the product and the suggested amount.',
    timingPlaceholder: 'e.g. morning, evening, after cleansing',
    limit: 'Up to 20 steps',
  },
};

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

const localizedTipsValue = (value, currentLang) => {
  if (value && typeof value === 'object' && !Array.isArray(value) && !Array.isArray(value.steps)) {
    return {
      ar: normalizeShopTipsSteps(value.ar),
      fr: normalizeShopTipsSteps(value.fr),
      en: normalizeShopTipsSteps(value.en),
    };
  }

  const legacyText = value || '';
  return {
    // Preserve legacy single-language content while moving it into the new step editor.
    ar: normalizeShopTipsSteps(legacyText),
    fr: currentLang === 'fr' ? normalizeShopTipsSteps(legacyText) : [],
    en: currentLang === 'en' ? normalizeShopTipsSteps(legacyText) : [],
  };
};

export default function ProductEditor({ product, lang, copy, onSave, formId, onSavingChange }) {
  const [form, setForm] = useState(() => ({
    name: localizedValue(product?.name, lang),
    description: localizedValue(product?.description, lang),
    inciList: localizedValue(product?.inciList, lang),
    tips: localizedTipsValue(product?.tips, lang),
    brand: product?.brand || '',
    category: resolveShopProductType(product?.category || 'lotion_cream'),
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

  const updateTipStep = (locale, index, field, value) => setForm((current) => ({
    ...current,
    tips: {
      ...current.tips,
      [locale]: current.tips[locale].map((step, stepIndex) =>
        stepIndex === index ? { ...step, [field]: value } : step
      ),
    },
  }));

  const addTipStep = (locale) => setForm((current) => ({
    ...current,
    tips: {
      ...current.tips,
      [locale]: current.tips[locale].length >= 20
        ? current.tips[locale]
        : [...current.tips[locale], { title: '', description: '', applyTime: '' }],
    },
  }));

  const removeTipStep = (locale, index) => setForm((current) => ({
    ...current,
    tips: {
      ...current.tips,
      [locale]: current.tips[locale].filter((_, stepIndex) => stepIndex !== index),
    },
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
    onSavingChange?.(true);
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
      onSavingChange?.(false);
    }
  };

  const currentImage = previewUrl || form.imageUrl;
  return (
    <form id={formId} className="shop-admin-editor" onSubmit={handleSubmit}>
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

      <section className="shop-admin-localized-section shop-admin-product-rich-field">
        <div className="shop-admin-localized-heading">
          <strong>{copy.inciList}</strong>
          <small>{copy.optional}</small>
        </div>
        <div className="shop-admin-localized-grid">
          {CONTENT_LOCALES.map((locale) => (
            <label className="shop-admin-field" key={'inci-list-' + locale.id}>
              <span>{copy[locale.labelKey] || locale.fallback}</span>
              <textarea
                dir={locale.dir}
                rows={4}
                value={form.inciList[locale.id] || ''}
                onChange={(event) => updateLocalized('inciList', locale.id, event.target.value)}
                maxLength={6000}
              />
            </label>
          ))}
        </div>
      </section>

      <section className="shop-admin-localized-section shop-admin-product-rich-field shop-admin-tips-editor">
        <div className="shop-admin-localized-heading">
          <strong>{copy.tips}</strong>
          <small>{TIP_EDITOR_COPY[lang] || TIP_EDITOR_COPY.ar ? (TIP_EDITOR_COPY[lang] || TIP_EDITOR_COPY.ar).helper : copy.optional}</small>
        </div>
        <div className="shop-admin-tips-locales">
          {CONTENT_LOCALES.map((locale) => {
            const tipCopy = TIP_EDITOR_COPY[lang] || TIP_EDITOR_COPY.ar;
            const steps = form.tips[locale.id] || [];
            return (
              <section className="shop-admin-tip-locale" key={'tips-' + locale.id}>
                <div className="shop-admin-tip-locale-heading">
                  <strong>{copy[locale.labelKey] || locale.fallback}</strong>
                  <small>{steps.length} / 20</small>
                </div>
                <div className="shop-admin-tip-list">
                  {steps.length ? steps.map((step, index) => (
                    <article className="shop-admin-tip-step" key={index}>
                      <span className="shop-admin-tip-step-number" aria-hidden="true">
                        {(index + 1).toLocaleString(locale.id === 'ar' ? 'ar-DZ' : locale.id, { minimumIntegerDigits: 2, useGrouping: false })}
                      </span>
                      <div className="shop-admin-tip-step-fields">
                        <div className="shop-admin-tip-step-fields-top">
                          <label className="shop-admin-field">
                            <span>{tipCopy.title}</span>
                            <input
                              dir={locale.dir}
                              value={step.title}
                              onChange={(event) => updateTipStep(locale.id, index, 'title', event.target.value)}
                              placeholder={tipCopy.titlePlaceholder}
                              maxLength={100}
                            />
                          </label>
                          <label className="shop-admin-field">
                            <span>{tipCopy.timing}</span>
                            <input
                              dir={locale.dir}
                              value={step.applyTime}
                              onChange={(event) => updateTipStep(locale.id, index, 'applyTime', event.target.value)}
                              placeholder={tipCopy.timingPlaceholder}
                              maxLength={100}
                            />
                          </label>
                        </div>
                        <label className="shop-admin-field">
                          <span>{tipCopy.instruction}</span>
                          <textarea
                            dir={locale.dir}
                            rows={2}
                            value={step.description}
                            onChange={(event) => updateTipStep(locale.id, index, 'description', event.target.value)}
                            placeholder={tipCopy.instructionPlaceholder}
                            maxLength={1000}
                          />
                        </label>
                      </div>
                      <button
                        type="button"
                        className="shop-admin-tip-step-remove"
                        onClick={() => removeTipStep(locale.id, index)}
                        aria-label={tipCopy.remove + ' ' + (index + 1)}
                        title={tipCopy.remove}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </article>
                  )) : <p className="shop-admin-tip-empty">{tipCopy.empty}</p>}
                </div>
                <button
                  type="button"
                  className="shop-admin-tip-add"
                  onClick={() => addTipStep(locale.id)}
                  disabled={steps.length >= 20}
                >
                  <Plus size={15} aria-hidden="true" />
                  <span>{steps.length >= 20 ? tipCopy.limit : tipCopy.add}</span>
                </button>
              </section>
            );
          })}
        </div>
      </section>

      <div className="shop-admin-form-grid">
        <label className="shop-admin-field">
          <span>{copy.category}</span>
          <ShopDropdown
            name="category"
            value={form.category}
            onChange={(value) => update('category', value)}
            ariaLabel={copy.category}
            searchable
            searchPlaceholder={lang === 'ar' ? 'ابحث عن تصنيف…' : lang === 'fr' ? 'Rechercher une catégorie…' : 'Search categories…'}
            emptyMessage={copy.searchEmpty}
            className="shop-dropdown--field"
            options={SHOP_PRODUCT_TYPES.map((type) => ({
              value: type.id,
              label: type.label[lang] || type.label.ar,
              searchText: Object.values(type.label).join(' '),
              group: lang === 'ar' ? 'تصنيفات المتجر' : lang === 'fr' ? 'Catégories de la boutique' : 'Shop categories',
            }))}
            required
          />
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
    </form>
  );
}
