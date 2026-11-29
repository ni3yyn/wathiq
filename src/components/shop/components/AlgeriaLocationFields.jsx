import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, MapPin } from 'lucide-react';
import ShopTextField from './ShopTextField';

const normalizeSearch = (value) => String(value || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase()
  .trim();

function LocationCombobox({ fieldKey, label, value, options, lang, dir, placeholder, disabled = false, error, onSelect, emptyLabel }) {
  const rootRef = useRef(null);
  const menuRef = useRef(null);
  const listId = React.useId();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [menuPosition, setMenuPosition] = useState(null);
  const selected = options.find((option) => option.name === value);
  const selectedLabel = selected ? (lang === 'ar' ? selected.nameAr : selected.name) : '';

  const filteredOptions = useMemo(() => {
    const needle = normalizeSearch(query);
    if (!needle) return options.slice(0, 60);
    return options.filter((option) => (
      normalizeSearch(option.name).includes(needle)
      || normalizeSearch(option.nameAr).includes(needle)
    )).slice(0, 60);
  }, [options, query]);



  useEffect(() => {
    if (!isOpen) setQuery(selectedLabel);
  }, [selectedLabel, isOpen]);

  useEffect(() => {
    const handleOutside = (event) => {
      const insideField = rootRef.current?.contains(event.target);
      const insideMenu = menuRef.current?.contains(event.target);
      if (!insideField && !insideMenu) setIsOpen(false);
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, []);

  useLayoutEffect(() => {
    if (!isOpen || disabled) {
      setMenuPosition(null);
      return undefined;
    }

    const updatePosition = () => {
      const anchor = rootRef.current?.querySelector('.shop-location-control');
      if (!anchor) return;

      const rect = anchor.getBoundingClientRect();
      const visualViewport = window.visualViewport;
      const viewportHeight = visualViewport?.height || window.innerHeight;
      const viewportTop = visualViewport?.offsetTop || 0;
      const viewportWidth = visualViewport?.width || window.innerWidth;
      const inset = 12;
      const desiredHeight = Math.min(340, Math.max(76, filteredOptions.length * 54 + 14));
      const belowSpace = viewportTop + viewportHeight - rect.bottom - inset;
      const aboveSpace = rect.top - viewportTop - inset;
      const placement = belowSpace < Math.min(desiredHeight, 220) && aboveSpace > belowSpace
        ? 'above'
        : 'below';
      const availableSpace = placement === 'above' ? aboveSpace : belowSpace;
      const width = Math.min(
        viewportWidth - inset * 2,
        Math.max(rect.width, Math.min(390, viewportWidth - inset * 2))
      );
      const preferredLeft = dir === 'rtl' ? rect.right - width : rect.left;
      const left = Math.max(inset, Math.min(viewportWidth - width - inset, preferredLeft));
      const nextPosition = {
        left,
        width,
        maxHeight: Math.max(72, Math.min(340, availableSpace)),
        placement,
        top: viewportTop + rect.bottom + 8,
        bottom: window.innerHeight - rect.top + 8,
      };

      setMenuPosition((current) => (
        current
        && current.left === nextPosition.left
        && current.width === nextPosition.width
        && current.maxHeight === nextPosition.maxHeight
        && current.placement === nextPosition.placement
        && current.top === nextPosition.top
        && current.bottom === nextPosition.bottom
          ? current
          : nextPosition
      ));
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    document.addEventListener('scroll', updatePosition, true);
    window.visualViewport?.addEventListener('resize', updatePosition);
    window.visualViewport?.addEventListener('scroll', updatePosition);

    return () => {
      window.removeEventListener('resize', updatePosition);
      document.removeEventListener('scroll', updatePosition, true);
      window.visualViewport?.removeEventListener('resize', updatePosition);
      window.visualViewport?.removeEventListener('scroll', updatePosition);
    };
  }, [isOpen, disabled, filteredOptions.length, dir]);



  const choose = (option) => {
    onSelect(option.name);
    setQuery(lang === 'ar' ? option.nameAr : option.name);
    setIsOpen(false);
    setActiveIndex(0);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((current) => Math.min(current + 1, Math.max(filteredOptions.length - 1, 0)));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((current) => Math.max(current - 1, 0));
    } else if (event.key === 'Enter' && isOpen && filteredOptions[activeIndex]) {
      event.preventDefault();
      choose(filteredOptions[activeIndex]);
    } else if (event.key === 'Escape') {
      setIsOpen(false);
      setQuery(selectedLabel);
    }
  };

  return (
    <>
      <div ref={rootRef}>
        <ShopTextField
          fieldKey={fieldKey}
          name={fieldKey}
          label={label}
          className="shop-location-field"
          shellClassName={
            'shop-location-control' + (isOpen && menuPosition?.placement === 'above' ? ' is-open-above' : '')
          }
          controlClassName="shop-location-input"
          type="text"
          value={query}
          placeholder={placeholder}
          autoComplete="off"
          disabled={disabled}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={isOpen && !disabled}
          aria-controls={listId}
          error={error}
          leading={<MapPin size={16} />}
          trailing={<ChevronDown size={15} />}
          onFocus={() => !disabled && setIsOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
            setIsOpen(true);
            onSelect('');
          }}
          onKeyDown={handleKeyDown}
        />
      </div>
      {isOpen && !disabled && menuPosition ? createPortal(
        <div
          ref={menuRef}
          className="shop-location-menu shop-location-menu--floating"
          id={listId}
          role="listbox"
          aria-label={label}
          dir={dir}
          data-placement={menuPosition.placement}
          style={{
            left: `${menuPosition.left}px`,
            width: `${menuPosition.width}px`,
            maxHeight: `${menuPosition.maxHeight}px`,
            top: menuPosition.placement === 'below' ? `${menuPosition.top}px` : 'auto',
            bottom: menuPosition.placement === 'above' ? `${menuPosition.bottom}px` : 'auto',
          }}
        >
          {filteredOptions.length ? filteredOptions.map((option, index) => (
            <button
              type="button"
              role="option"
              aria-selected={option.name === value}
              className={'shop-location-option' + (index === activeIndex ? ' is-active' : '')}
              key={option.id}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(option)}
            >
              <span>{lang === 'ar' ? option.nameAr : option.name}</span>
              <small>{lang === 'ar' ? option.name : option.nameAr}</small>
            </button>
          )) : <p className="shop-location-empty">{emptyLabel}</p>}
        </div>,
        document.body
      ) : null}
    </>
  );
}

export default function AlgeriaLocationFields({ values, errors, onChange, lang, copy, dir: suppliedDir }) {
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
      <LocationCombobox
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
      <LocationCombobox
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
