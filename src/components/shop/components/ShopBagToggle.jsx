import { useEffect, useRef, useState } from 'react';
import ShopBagArt from './ShopBagArt';
import ShopPrimaryButton from './ShopPrimaryButton';

export default function ShopBagToggle({
  active = false,
  disabled = false,
  label,
  text,
  onClick,
  className = '',
  variant = 'card',
  bare = false,
}) {
  const [showSadFace, setShowSadFace] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const previousActiveRef = useRef(active);
  const sadTimeoutRef = useRef(null);
  const shakeTimeoutRef = useRef(null);

  useEffect(() => {
    const wasActive = previousActiveRef.current;

    if (bare && wasActive && !active) {
      window.clearTimeout(sadTimeoutRef.current);
      setShowSadFace(true);
      sadTimeoutRef.current = window.setTimeout(() => setShowSadFace(false), 760);
    } else if (active) {
      window.clearTimeout(sadTimeoutRef.current);
      setShowSadFace(false);
    }

    previousActiveRef.current = active;
  }, [active, bare]);

  useEffect(() => () => {
    window.clearTimeout(sadTimeoutRef.current);
    window.clearTimeout(shakeTimeoutRef.current);
  }, []);

  const handleClick = (event) => {
    if (bare) {
      setShakeKey((current) => current + 1);
      setIsShaking(true);
      window.clearTimeout(shakeTimeoutRef.current);
      shakeTimeoutRef.current = window.setTimeout(() => setIsShaking(false), 560);

      if (!active) {
        window.clearTimeout(sadTimeoutRef.current);
        setShowSadFace(false);
      }
    }

    onClick?.(event);
  };

  return (
    <ShopPrimaryButton
      type="button"
      className={[
        'shop-bag-toggle',
        active ? 'is-added' : '',
        bare && isShaking ? 'is-shaking' : '',
        variant === 'detail' ? 'shop-bag-toggle--detail' : '',
        className,
      ].filter(Boolean).join(' ')}
      aria-label={label}
      aria-pressed={active}
      title={label}
      disabled={disabled}
      onClick={handleClick}
    >
      <ShopBagArt
        key={bare ? shakeKey : 'static'}
        active={active}
        bare={bare}
        sad={bare && showSadFace}
        className={bare && isShaking ? 'is-shaking' : ''}
      />
      {text ? <span className="shop-bag-toggle__text">{text}</span> : null}
      <span className="shop-sr-only">{label}</span>
    </ShopPrimaryButton>
  );
}
