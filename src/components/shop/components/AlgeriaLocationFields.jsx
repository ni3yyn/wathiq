import React, { memo, useEffect, useMemo, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import ShopDropdown from './ShopDropdown';

function LocationDropdown({
  fieldKey, label, value, options, lang, dir, placeholder, disabled = false,
  error, onSelect, emptyLabel,
}) {
  const dropdownOptions = useMemo(() => options.map((option) => ({
    value: option.name,
    label: lang === 'ar' ? option.nameAr : option.name,
    description: lang === 'ar' ? option.name : option.nameAr,
    searchText: [option.name, option.nameAr].filter(Boolean).join(' '),
  })), [options, lang]);
  const searchPlaceholder = lang === 'ar'
    ? (fieldKey === 'wilaya' ? 'ابحث عن ولاية…' : 'ابحث عن بلدية…')
    : lang === 'fr'
      ? (fieldKey === 'wilaya' ? 'Rechercher une wilaya…' : 'Rechercher une commune…')
      : (fieldKey === 'wilaya' ? 'Search wilayas…' : 'Search communes…');
  const errorId = error ? fieldKey + '-location-error' : undefined;
  const fieldId = fieldKey + '-location-dropdown';

  return (
    <div
      className={'shop-form-field shop-input-field shop-location-field' + (error ? ' has-error' : '')}
      data-field={fieldKey}
    >
      <label className="shop-input-label" htmlFor={fieldId}>{label}</label>
      <div className="shop-location-control">
        <ShopDropdown
          id={fieldId}
          name={fieldKey}
          value={value}
          onChange={onSelect}
          options={dropdownOptions}
          ariaLabel={label}
          ariaDescribedBy={error ? errorId : undefined}
          invalid={Boolean(error)}
          placeholder={placeholder}
          disabled={disabled}
          required
          searchable
          searchPlaceholder={searchPlaceholder}
          emptyMessage={emptyLabel}
          className="shop-location-dropdown"
          menuClassName="shop-location-options-menu"
          size="lg"
          dir={dir}
          placement="auto"
          menuMaxHeight={360}
          menuMinWidth={260}
        />
        <small
          id={errorId}
          className="shop-field-error-overlay"
          role="status"
          aria-hidden={!error}
        >
          <AlertCircle size={14} aria-hidden="true" />
          <span>{error || ''}</span>
        </small>
      </div>
    </div>
  );
}

function AlgeriaLocationFields({ values, errors, onChange, lang, copy, dir: suppliedDir }) {
  const dir = suppliedDir || (lang === 'ar' ? 'rtl' : 'ltr');
  const [dataset, setDataset] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    let mounted = true;
    import('../data/algeriaLocations.json')
      .then((module) => { if (mounted) setDataset(module.default); })
      .catch(() => { if (mounted) setLoadFailed(true); });
    return () => { mounted = false; };
  }, []);

  const wilayas = dataset?.wilayas || [];
  const selectedWilaya = wilayas.find((wilaya) => wilaya.name === values.wilaya);
  const communes = useMemo(() => selectedWilaya?.communes || [], [selectedWilaya]);

  return (
    <div className="shop-form-grid shop-checkout-locations">
      <LocationDropdown
        fieldKey="wilaya"
        label={copy.wilaya}
        value={values.wilaya}
        options={wilayas}
        lang={lang}
        dir={dir}
        placeholder={dataset ? copy.selectWilaya : copy.loadingLocations}
        disabled={!dataset}
        error={errors.wilaya}
        emptyLabel={copy.noLocationResults}
        onSelect={(value) => {
          if (value !== values.wilaya) {
            onChange('wilaya', value);
            onChange('commune', '');
          }
        }}
      />
      <LocationDropdown
        fieldKey="commune"
        label={copy.commune}
        value={values.commune}
        options={communes}
        lang={lang}
        dir={dir}
        placeholder={!dataset ? copy.loadingLocations : selectedWilaya ? copy.selectCommune : copy.selectWilayaFirst}
        disabled={!dataset || !selectedWilaya}
        error={errors.commune}
        emptyLabel={copy.noLocationResults}
        onSelect={(value) => onChange('commune', value)}
      />
      {loadFailed ? <p className="shop-location-load-error" role="alert">{copy.locationsLoadError}</p> : null}
    </div>
  );
}

function areLocationFieldsEqual(previous, next) {
  return previous.values.wilaya === next.values.wilaya
    && previous.values.commune === next.values.commune
    && previous.errors.wilaya === next.errors.wilaya
    && previous.errors.commune === next.errors.commune
    && previous.onChange === next.onChange
    && previous.lang === next.lang
    && previous.copy === next.copy
    && previous.dir === next.dir;
}

export default memo(AlgeriaLocationFields, areLocationFieldsEqual);
