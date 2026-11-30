export default function ShopBagArt({ active = false, className = '', bare = false }) {
  return (
    <svg viewBox="0 0 64 64" className={['shop-bag-toggle__art', 'shop-bag-art', active ? 'is-added' : '', className].filter(Boolean).join(' ')} fill="none"
      aria-hidden="true" focusable="false">
      {!bare ? (
        <>
          <path className="shop-bag-toggle__blob"
            d="M12 31C9 20 18 10 31 9C44 7 55 17 55 30C56 43 46 55 32 56C18 57 9 46 12 31Z"
            fill="#deefe6" />
          <path className="shop-bag-toggle__sparkle"
            d="M48 8C48 12 51 14 54 14C51 14 48 17 48 21C48 17 45 14 42 14C45 14 48 12 48 8Z"
            fill="#f2c25b" stroke="#163f33" strokeWidth="1.6" strokeLinejoin="round" />
        </>
      ) : null}
      <path className="shop-bag-toggle__bag"
        d="M20 26H44L46.4 49.5C46.55 51.1 45.3 52.5 43.7 52.5H20.3C18.7 52.5 17.45 51.1 17.6 49.5L20 26Z"
        fill={bare ? 'none' : '#8cb9a5'} stroke="#163f33" strokeWidth="2.7" strokeLinejoin="round" />
      <path className="shop-bag-toggle__handle"
        d="M25 27V22.4C25 17.9 28.1 15 32 15C35.9 15 39 17.9 39 22.4V27"
        stroke="#163f33" strokeWidth="2.7" strokeLinecap="round" />
      <path className="shop-bag-toggle__brand-mark"
        d="M32 34V45M26.5 39.5H37.5"
        stroke="#163f33" strokeWidth="2.7" strokeLinecap="round" />
      <path className="shop-bag-toggle__check"
        d="M23.5 39.3L29.2 45L41.1 32.8"
        pathLength="1" stroke={bare ? '#087b5b' : '#fff'} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
