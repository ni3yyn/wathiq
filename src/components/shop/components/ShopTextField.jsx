import { memo, useId } from 'react';
import { AlertCircle } from 'lucide-react';

function ShopTextField({
  id, fieldKey, label, as = 'input', error, leading, trailing, children,
  className = '', shellClassName = '', controlClassName = '', ...controlProps
}) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [controlProps['aria-describedby'], errorId].filter(Boolean).join(' ') || undefined;
  const Control = as === 'textarea' ? 'textarea' : 'input';
  const fieldClasses = ['shop-form-field', 'shop-input-field', className, error ? 'has-error' : ''].filter(Boolean).join(' ');
  const shellClasses = ['shop-input-shell', shellClassName, error ? 'has-error' : ''].filter(Boolean).join(' ');

  return (
    <div className={fieldClasses} data-field={fieldKey || undefined}>
      {label ? <label className="shop-input-label" htmlFor={fieldId}>{label}</label> : null}
      <div className={shellClasses}>
        {leading ? <span className="shop-input-affix shop-input-affix--leading" aria-hidden="true">{leading}</span> : null}
        <Control
          {...controlProps}
          id={fieldId}
          className={['shop-text-control', controlClassName].filter(Boolean).join(' ')}
          aria-invalid={error ? 'true' : controlProps['aria-invalid']}
          aria-describedby={describedBy}
        />
        {trailing ? <span className="shop-input-affix shop-input-affix--trailing" aria-hidden="true">{trailing}</span> : null}
        {children}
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

export default memo(ShopTextField);
