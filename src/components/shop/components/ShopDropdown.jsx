import React, {
  useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState,
} from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Search } from 'lucide-react';
import './ShopDropdown.css';

const normalizeDropdownSearch = (value) => String(value || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, '')
  .toLocaleLowerCase()
  .trim();

const getOptionText = (option) => {
  if (option.searchText) return String(option.searchText);
  if (typeof option.label === 'string' || typeof option.label === 'number') return String(option.label);
  return '';
};

const firstEnabledIndex = (entries, preferred = -1) => {
  if (preferred >= 0 && entries[preferred] && !entries[preferred].option.disabled) return preferred;
  return entries.findIndex((entry) => !entry.option.disabled);
};

export default function ShopDropdown({
  value,
  onChange,
  options = [],
  ariaLabel,
  ariaDescribedBy,
  invalid = false,
  placeholder,
  disabled = false,
  required = false,
  name,
  id,
  className = '',
  menuClassName = '',
  size = 'md',
  placement = 'auto',
  align = 'start',
  dir = 'auto',
  searchable = false,
  searchPlaceholder = 'Search options…',
  emptyMessage = 'No options found',
  menuHeader,
  menuFooter,
  renderOption,
  renderValue,
  menuMaxHeight = 340,
}) {
  const generatedId = useId();
  const baseId = id || generatedId;
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const searchRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const [position, setPosition] = useState(null);
  const [shouldRenderMenu, setShouldRenderMenu] = useState(false);
  const [isMenuExpanded, setIsMenuExpanded] = useState(false);
  const closeTimerRef = useRef(null);

  const selectedEntry = useMemo(
    () => options.find((option) => option.value === value),
    [options, value]
  );
  const filteredEntries = useMemo(() => options
    .map((option, index) => ({ option, index }))
    .filter(({ option }) => !option.hidden && (
      !query.trim() ||
      normalizeDropdownSearch([
        getOptionText(option), option.description, option.meta,
      ].filter(Boolean).join(' ')).includes(normalizeDropdownSearch(query))
    )), [options, query]);
  const filteredEntryCount = filteredEntries.length;

  const closeMenu = useCallback((restoreFocus = false) => {
    setIsMenuExpanded(false);
    setIsOpen(false);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setShouldRenderMenu(false);
      setQuery('');
      setPosition(null);
      closeTimerRef.current = null;
    }, 460);
    if (restoreFocus) triggerRef.current?.focus();
  }, []);

  useEffect(() => () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
  }, []);

  const openMenu = useCallback(() => {
    if (disabled) return;
    const selectedIndex = options.findIndex((option) => option.value === value && !option.disabled);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = null;
    setQuery('');
    setPosition(null);
    setIsMenuExpanded(false);
    setShouldRenderMenu(true);
    setActiveIndex(firstEnabledIndex(options.map((option) => ({ option })), selectedIndex));
    setIsOpen(true);
  }, [disabled, options, value]);

  const chooseOption = useCallback((option) => {
    if (!option || option.disabled) return;
    onChange?.(option.value);
    closeMenu(true);
  }, [closeMenu, onChange]);

  const updatePosition = useCallback(() => {
    const anchor = triggerRef.current;
    if (!anchor || typeof window === 'undefined') return;
    const rect = anchor.getBoundingClientRect();
    const viewport = window.visualViewport;
    const viewportTop = viewport?.offsetTop || 0;
    const viewportLeft = viewport?.offsetLeft || 0;
    const viewportHeight = viewport?.height || window.innerHeight;
    const viewportWidth = viewport?.width || window.innerWidth;
    const margin = 10;
    const below = Math.max(0, viewportTop + viewportHeight - rect.bottom - margin);
    const above = Math.max(0, rect.top - viewportTop - margin);
    const width = Math.min(viewportWidth - margin * 2, rect.width);
    const menu = menuRef.current;
    let naturalHeight = 250;

    if (menu) {
      const previousHeight = menu.style.height;
      const previousMaxHeight = menu.style.maxHeight;
      const previousWidth = menu.style.width;
      menu.style.height = 'auto';
      menu.style.maxHeight = 'none';
      menu.style.width = width + 'px';
      naturalHeight = menu.scrollHeight || naturalHeight;
      menu.style.height = previousHeight;
      menu.style.maxHeight = previousMaxHeight;
      menu.style.width = previousWidth;
    }

    const estimated = Math.min(menuMaxHeight, Math.max(170, naturalHeight));
    const openAbove = placement === 'top' ||
      (placement === 'auto' && below < Math.min(estimated, 245) && above > below);
    const available = openAbove ? above : below;
    const maxHeight = Math.min(menuMaxHeight, available);
    const height = Math.min(naturalHeight, maxHeight);
    // Overlap the portal by one pixel so it visually grows out of the trigger,
    // with no gap or hairline between the two surfaces.
    const top = openAbove ? rect.top - height + 1 : viewportTop + rect.bottom - 1;
    const rtl = dir === 'rtl' || (dir === 'auto' && window.getComputedStyle(anchor).direction === 'rtl');
    const endAligned = align === 'end' || (align === 'start' && rtl);
    let left = endAligned ? rect.right - width : rect.left;
    left = Math.max(viewportLeft + margin, Math.min(left, viewportLeft + viewportWidth - width - margin));

    // Keep the original Wathiq outer corners on the exposed edge and flatten
    // only the two corners where trigger and expanded menu meet.
    const radii = window.getComputedStyle(anchor).borderRadius.split(/\s+/);
    const [topLeft, topRight, bottomRight, bottomLeft] = radii;
    const triggerBorderRadius = openAbove
      ? `0 0 ${bottomRight} ${bottomLeft}`
      : `${topLeft} ${topRight} 0 0`;
    const menuBorderRadius = openAbove
      ? `${topLeft} ${topRight} 0 0`
      : `0 0 ${bottomRight} ${bottomLeft}`;
    setPosition({
      top, left, width, height, maxHeight: height, openAbove,
      triggerBorderRadius, menuBorderRadius,
    });
  }, [align, dir, menuMaxHeight, placement]);

  // Position the hidden portal synchronously before paint. This prevents the
  // first visible frame from transitioning from viewport top (0) to the trigger.
  useLayoutEffect(() => {
    if (!shouldRenderMenu || position) return;
    updatePosition();
  }, [shouldRenderMenu, position, updatePosition]);

  useEffect(() => {
    if (!isOpen || !position || isMenuExpanded) return undefined;
    const frame = window.requestAnimationFrame(() => setIsMenuExpanded(true));
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen, isMenuExpanded, position]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onPointerDown = (event) => {
      if (triggerRef.current?.contains(event.target) || menuRef.current?.contains(event.target)) return;
      closeMenu(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu(true);
      }
    };
    const onViewportScroll = (event) => {
      // The dropdown is itself portalled and scrollable. Ignore its internal
      // scroll events so list movement never triggers layout/position work.
      if (menuRef.current?.contains(event.target)) return;
      updatePosition();
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', onViewportScroll, true);
    window.visualViewport?.addEventListener('resize', updatePosition);
    window.visualViewport?.addEventListener('scroll', updatePosition);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', onViewportScroll, true);
      window.visualViewport?.removeEventListener('resize', updatePosition);
      window.visualViewport?.removeEventListener('scroll', updatePosition);
    };
  }, [closeMenu, isOpen, updatePosition]);

  useEffect(() => {
    if (!isOpen) return;
    setActiveIndex((current) => firstEnabledIndex(filteredEntries, current));
  }, [filteredEntries, isOpen]);

  useEffect(() => {
    if (isOpen) updatePosition();
  }, [filteredEntryCount, query, updatePosition]);

  useEffect(() => {
    if (isOpen && searchable) searchRef.current?.focus();
  }, [isOpen, searchable]);

  const moveActive = (direction) => {
    if (!filteredEntries.length) return;
    let next = activeIndex;
    for (let attempt = 0; attempt < filteredEntries.length; attempt += 1) {
      next = (next + direction + filteredEntries.length) % filteredEntries.length;
      if (!filteredEntries[next].option.disabled) {
        setActiveIndex(next);
        return;
      }
    }
  };

  const handleMenuKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveActive(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveActive(-1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      setActiveIndex(firstEnabledIndex(filteredEntries));
    } else if (event.key === 'End') {
      event.preventDefault();
      for (let index = filteredEntries.length - 1; index >= 0; index -= 1) {
        if (!filteredEntries[index].option.disabled) {
          setActiveIndex(index);
          break;
        }
      }
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      chooseOption(filteredEntries[activeIndex]?.option);
    } else if (event.key === 'Tab') {
      const isPortalMenuFocus = menuRef.current?.contains(event.target);
      const panel = isPortalMenuFocus
        ? triggerRef.current?.closest('.shop-admin-drawer-panel')
        : null;
      if (panel) {
        const focusable = Array.from(panel.querySelectorAll(
          'button:not([disabled]), input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        ));
        const currentIndex = focusable.indexOf(triggerRef.current);
        const destination = focusable[currentIndex + (event.shiftKey ? -1 : 1)];
        event.preventDefault();
        closeMenu(false);
        (destination || triggerRef.current)?.focus();
      } else {
        closeMenu(false);
      }
    }
  };

  const menu = shouldRenderMenu && typeof document !== 'undefined' ? createPortal(
    <div
      ref={menuRef}
      id={baseId + '-menu'}
      className={['shop-dropdown-menu', menuClassName, position?.openAbove ? 'is-above' : '', position ? 'is-positioned' : '', !isOpen ? 'is-closing' : ''].filter(Boolean).join(' ')}
      data-lenis-prevent
      style={{
        top: position
          ? (position.openAbove && !isMenuExpanded ? position.top + position.height : position.top)
          : 0,
        left: position?.left ?? 0,
        width: position?.width ?? 220,
        height: isMenuExpanded ? position?.height ?? 0 : 0,
        maxHeight: position?.maxHeight ?? menuMaxHeight,
        borderRadius: position?.menuBorderRadius ?? '0 0 18px 9px',
        minWidth: 0,
        visibility: position ? 'visible' : 'hidden',
        opacity: isMenuExpanded ? 1 : 0,
      }}
      dir={dir}
      onKeyDown={handleMenuKeyDown}
    >
      {searchable ? (
        <label className="shop-dropdown-search">
          <Search size={16} aria-hidden="true" />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            autoComplete="off"
          />
        </label>
      ) : null}
      {menuHeader ? <div className="shop-dropdown-menu-header">{menuHeader}</div> : null}
      <div className="shop-dropdown-options" role="listbox" aria-label={ariaLabel || placeholder || 'Options'}>
        {filteredEntries.length ? filteredEntries.map(({ option, index }, visibleIndex) => {
          const selected = option.value === value;
          const active = visibleIndex === activeIndex;
          const badge = option.badge && typeof option.badge === 'object'
            ? option.badge
            : option.badge ? { label: option.badge } : null;
          const custom = renderOption?.(option, { selected, active });
          return (
            <React.Fragment key={option.value ?? index}>
              {option.group && (visibleIndex === 0 || filteredEntries[visibleIndex - 1]?.option.group !== option.group) ? (
                <div className="shop-dropdown-group-label">{option.group}</div>
              ) : null}
              <button
                type="button"
                id={baseId + '-option-' + index}
                className={[
                  'shop-dropdown-option',
                  option.tone ? 'is-tone-' + option.tone : '',
                  active ? 'is-active' : '',
                  selected ? 'is-selected' : '',
                  option.disabled ? 'is-disabled' : '',
                  option.description || option.meta || badge ? 'has-detail' : '',
                ].filter(Boolean).join(' ')}
                role="option"
                aria-selected={selected}
                disabled={option.disabled}
                tabIndex={-1}
                data-option-index={visibleIndex}
                onMouseEnter={() => setActiveIndex(visibleIndex)}
                onClick={() => chooseOption(option)}
              >
                {custom !== undefined ? custom : option.content !== undefined ? option.content : (
                  <>
                    {option.icon ? (
                      <span className="shop-dropdown-option-icon">{option.icon}</span>
                    ) : option.tone ? (
                      <span className="shop-dropdown-option-dot" aria-hidden="true" />
                    ) : null}
                    <span className="shop-dropdown-option-copy">
                      <strong>{option.label}</strong>
                      {option.description ? <small>{option.description}</small> : null}
                    </span>
                    {badge ? <span className={'shop-dropdown-option-badge' + (badge.tone ? ' is-tone-' + badge.tone : '')}>{badge.label}</span> : null}
                    {option.meta ? <small className="shop-dropdown-option-meta">{option.meta}</small> : null}
                    <span className="shop-dropdown-option-check">
                      {selected ? <Check size={16} strokeWidth={2.5} aria-hidden="true" /> : null}
                    </span>
                  </>
                )}
              </button>
            </React.Fragment>
          );
        }) : <div className="shop-dropdown-empty">{emptyMessage}</div>}
      </div>
      {menuFooter ? <div className="shop-dropdown-menu-footer">{menuFooter}</div> : null}
    </div>,
    document.body
  ) : null;

  return (
    <>
      <div className={'shop-dropdown ' + className + ' shop-dropdown--' + size} dir={dir}>
        <button
          ref={triggerRef}
          id={baseId}
          type="button"
          className={[
            'shop-dropdown-trigger',
            isOpen ? 'is-open' : '',
            shouldRenderMenu && position ? 'is-attached' : '',
            isOpen && position?.openAbove ? 'is-open-above' : '',
          ].filter(Boolean).join(' ')}
          style={shouldRenderMenu && position ? { borderRadius: position.triggerBorderRadius } : undefined}
          aria-label={ariaLabel}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={baseId + '-menu'}
          aria-describedby={ariaDescribedBy}
          aria-invalid={invalid ? 'true' : undefined}
          aria-required={required || undefined}
          disabled={disabled}
          onClick={() => (isOpen ? closeMenu(false) : openMenu())}
          onKeyDown={(event) => {
            if (isOpen) handleMenuKeyDown(event);
            else if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
              event.preventDefault();
              openMenu();
            }
          }}
        >
          {renderValue && selectedEntry ? renderValue(selectedEntry) : (
            <>
              {selectedEntry?.icon ? <span className="shop-dropdown-trigger-icon">{selectedEntry.icon}</span> : null}
              <span className="shop-dropdown-trigger-label">
                {selectedEntry?.label ?? placeholder ?? ''}
              </span>
              {selectedEntry?.badge ? (
                <span className="shop-dropdown-trigger-badge">
                  {typeof selectedEntry.badge === 'object' ? selectedEntry.badge.label : selectedEntry.badge}
                </span>
              ) : null}
            </>
          )}
          <ChevronDown className="shop-dropdown-chevron" size={17} aria-hidden="true" />
        </button>
        {name ? <input type="hidden" name={name} value={value ?? ''} readOnly /> : null}
      </div>
      {menu}
    </>
  );
}
