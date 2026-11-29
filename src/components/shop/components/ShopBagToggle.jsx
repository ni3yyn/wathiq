import { motion, useReducedMotion } from 'framer-motion';
import ShopBagArt from './ShopBagArt';

export default function ShopBagToggle({
  active = false,
  disabled = false,
  label,
  text,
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
      whileTap={disabled || prefersReducedMotion ? undefined : { scale: 0.93 }}
      transition={{ type: 'spring', stiffness: 480, damping: 24, mass: 0.58 }}
    >
      <ShopBagArt active={active} />
      {text ? <span className="shop-bag-toggle__text">{text}</span> : null}
      <span className="shop-sr-only">{label}</span>
    </motion.button>
  );
}
