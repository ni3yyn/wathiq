import { motion, useReducedMotion } from 'framer-motion';

export default function ShopBagToggle({
  active = false,
  disabled = false,
  label,
  onClick,
  className = '',
  variant = 'card',
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      className={[
        'shop-bag-toggle',
        active ? 'is-added' : '',
        variant === 'detail' ? 'shop-bag-toggle--detail' : '',
        className,
      ].filter(Boolean).join(' ')}
      aria-label={label}
      aria-pressed={active}
      title={label}
      disabled={disabled}
      onClick={onClick}
      whileTap={disabled || prefersReducedMotion ? undefined : { scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 520, damping: 25, mass: 0.55 }}
    >
      <svg viewBox="0 0 32 32" width="25" height="25" fill="none"
        stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
        aria-hidden="true" focusable="false">
        <path className="shop-bag-toggle__body" d="M8.1 12.2h15.8l1.15 13.1H6.95L8.1 12.2Z" />
        <path className="shop-bag-toggle__handle" d="M11.4 12.2V8.9a4.6 4.6 0 0 1 9.2 0v3.3" />
        <path className="shop-bag-toggle__mark" d="m11.2 17.4 2.2 4.1 2.7-3.1 2.7 3.1 2.1-4.1" />
        <path className="shop-bag-toggle__check" d="m11.1 19.6 3.3 3.1 6.8-7.1" />
      </svg>
      <span className="shop-sr-only">{label}</span>
    </motion.button>
  );
}
