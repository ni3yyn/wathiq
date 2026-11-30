import React, { forwardRef } from 'react';
import './ShopPrimaryButton.css';

const ShopPrimaryButton = forwardRef(function ShopPrimaryButton({
  as: Component = 'button',
  className = '',
  children,
  ...props
}, ref) {
  const classes = ['shop-primary-button', className].filter(Boolean).join(' ');
  return (
    <Component ref={ref} className={classes} {...props}>
      {children}
    </Component>
  );
});

ShopPrimaryButton.displayName = 'ShopPrimaryButton';

export default ShopPrimaryButton;
