import { memo, useMemo } from 'react';
import { formatShopPrice } from '../shopUtils';

function ShopCasinoPrice({ amount, lang = 'ar', className = '' }) {
  const locale = lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-DZ' : 'en-DZ';
  const numberLabel = useMemo(() => (
    new Intl.NumberFormat(locale, {
      maximumFractionDigits: 0,
      minimumFractionDigits: 0,
    }).format(Number(amount) || 0)
  ), [amount, locale]);
  const label = formatShopPrice(amount, lang);
  const digitSymbols = useMemo(() => Array.from({ length: 10 }, (_, digit) => (
    new Intl.NumberFormat(locale, { useGrouping: false, maximumFractionDigits: 0 }).format(digit)
  )), [locale]);

  return (
    <span className={['shop-casino-price', className].filter(Boolean).join(' ')} aria-label={label}>
      <span className="shop-casino-price-visual" aria-hidden="true">
        <bdi className="shop-casino-price-number" dir="ltr">
          {Array.from(numberLabel).map((character, index) => {
            const digit = digitSymbols.indexOf(character);
            if (digit < 0) {
              return <span className="shop-casino-price-static" key={index}>{character}</span>;
            }
            return (
              <span className="shop-casino-digit-window" key={index}>
                <span
                  className="shop-casino-digit-reel"
                  key={`${index}-${digit}`}
                  style={{
                    '--shop-casino-target': `translate3d(0, -${digit}em, 0)`,
                    '--shop-casino-stagger': `${Math.min(index, 8) * 18}ms`,
                  }}
                >
                  {digitSymbols.map((symbol, reelIndex) => <span key={reelIndex}>{symbol}</span>)}
                </span>
              </span>
            );
          })}
        </bdi>
        <bdi className="shop-casino-price-currency" dir="rtl">دج</bdi>
      </span>
    </span>
  );
}

export default memo(ShopCasinoPrice);
