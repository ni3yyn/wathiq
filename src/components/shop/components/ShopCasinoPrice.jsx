import { memo, useEffect, useMemo, useState } from 'react';
import { formatShopPrice } from '../shopUtils';
import { useShopReducedMotion } from '../shopMotion';

function ShopCasinoPrice({ amount, lang = 'ar', className = '' }) {
  const locale = lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-DZ' : 'en-DZ';
  const label = formatShopPrice(amount, lang);
  const digitSymbols = useMemo(() => Array.from({ length: 10 }, (_, digit) => (
    new Intl.NumberFormat(locale, { useGrouping: false, maximumFractionDigits: 0 }).format(digit)
  )), [locale]);
  const prefersReducedMotion = useShopReducedMotion();
  const [isReady, setIsReady] = useState(prefersReducedMotion);

  useEffect(() => {
    if (prefersReducedMotion) {
      setIsReady(true);
      return undefined;
    }
    const frame = window.requestAnimationFrame(() => setIsReady(true));
    return () => window.cancelAnimationFrame(frame);
  }, [prefersReducedMotion]);

  return (
    <span className={['shop-casino-price', className].filter(Boolean).join(' ')} aria-label={label} dir="auto">
      <span className="shop-casino-price-visual" aria-hidden="true">
        {Array.from(label).map((character, index) => {
          const digit = digitSymbols.indexOf(character);
          if (digit < 0) {
            return <span className="shop-casino-price-static" key={index}>{character}</span>;
          }
          return (
            <span className="shop-casino-digit-window" key={index}>
              <span
                className="shop-casino-digit-reel"
                style={{
                  transform: isReady ? `translate3d(0, -${digit}em, 0)` : 'translate3d(0, 0, 0)',
                  transitionDelay: `${Math.min(index, 8) * 18}ms`,
                }}
              >
                {digitSymbols.map((symbol, reelIndex) => <span key={reelIndex}>{symbol}</span>)}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}

export default memo(ShopCasinoPrice);
