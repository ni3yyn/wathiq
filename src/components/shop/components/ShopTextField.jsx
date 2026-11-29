import { useId } from 'react';

export default function ShopTextField({
  id, label, as = 'input', error, leading, trailing, children,
  className = '', shellClassName = '', controlClassName = '', ...controlProps
}) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const Control = as === 'textarea' ? 'textarea' : 'input';

  return (
    <div className={['shop-form-field', 'shop-input-field', className].filter(Boolean).join(' ')}>
      {label ? <label className="shop-input-label" htmlFor={fieldId}>{label}</label> : null}
      <span className={['shop-input-shell', shellClassName].filter(Boolean).join(' ')}>
        {leading ? <span className="shop-input-affix shop-input-affix--leading" aria-hidden="true">{leading}</span> : null}
        <Control
          {...controlProps}
          id={fieldId}
          className={['shop-text-control', controlClassName].filter(Boolean).join(' ')}
          aria-invalid={error ? 'true' : controlProps['aria-invalid']}
        />
        {trailing ? <span className="shop-input-affix shop-input-affix--trailing" aria-hidden="true">{trailing}</span> : null}
        {children}
      </span>
      {error ? <small className="shop-field-error">{error}</small> : null}
    </div>
  );
}
