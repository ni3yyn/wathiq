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
  monochrome = false,
  solid = false,
}) {
  const [showSadFace, setShowSadFace] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const previousActiveRef = useRef(active);
  const sadTimeoutRef = useRef(null);
  const shakeStartTimeoutRef = useRef(null);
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
    window.clearTimeout(shakeStartTimeoutRef.current);
    window.clearTimeout(shakeTimeoutRef.current);
  }, []);

  const handleClick = (event) => {
    if (bare) {
      setIsHovered(true);
      window.clearTimeout(shakeStartTimeoutRef.current);
      window.clearTimeout(shakeTimeoutRef.current);

      // Briefly remove the class so consecutive presses can replay the shake
      // without remounting the SVG or interrupting its shape transitions.
      setIsShaking(false);
      shakeStartTimeoutRef.current = window.setTimeout(() => setIsShaking(true), 20);
      shakeTimeoutRef.current = window.setTimeout(() => setIsShaking(false), 590);

      if (!active) {
        window.clearTimeout(sadTimeoutRef.current);
        setShowSadFace(false);
      }
    }

    onClick?.(event);
  };

  const handlePointerLeave = (event) => {
    // Touch devices keep the post-tap hover treatment; mouse and pen clear it
    // naturally when the pointer moves away.
    if (bare && event.pointerType !== 'touch') setIsHovered(false);
  };

  return (
    <ShopPrimaryButton
      type="button"
      className={[
        'shop-bag-toggle',
        active ? 'is-added' : '',
        bare && isHovered ? 'is-hovered' : '',
        bare && isShaking ? 'is-shaking' : '',
        variant === 'detail' ? 'shop-bag-toggle--detail' : '',
        solid ? 'shop-bag-toggle--solid' : '',
        className,
      ].filter(Boolean).join(' ')}
      aria-label={label}
      aria-pressed={active}
      title={label}
      disabled={disabled}
      onClick={handleClick}
      onPointerEnter={() => { if (bare) setIsHovered(true); }}
      onPointerLeave={handlePointerLeave}
    >
      <ShopBagArt
        active={active}
        bare={bare}
        sad={bare && showSadFace}
        monochrome={monochrome}
      />
      {text ? <span className="shop-bag-toggle__text">{text}</span> : null}
      <span className="shop-sr-only">{label}</span>
    </ShopPrimaryButton>
  );
}
