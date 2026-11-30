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
  return (
    <ShopPrimaryButton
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
    >
      <ShopBagArt active={active} bare={bare} />
      {text ? <span className="shop-bag-toggle__text">{text}</span> : null}
      <span className="shop-sr-only">{label}</span>
    </ShopPrimaryButton>
  );
}
