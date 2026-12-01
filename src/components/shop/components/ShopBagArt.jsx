export default function ShopBagArt({ active = false, className = '', bare = false, sad = false, monochrome = false }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={[
        'shop-bag-toggle__art',
        'shop-bag-art',
        active ? 'is-added' : '',
        bare && sad ? 'is-sad' : '',
        className,
      ].filter(Boolean).join(' ')}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {bare ? (
        monochrome ? (
          <g className="shop-bag-press-motion">
            <g className="shop-bag-outline">
              <path
                d="M20 26H44L46.4 49.5C46.55 51.1 45.3 52.5 43.7 52.5H20.3C18.7 52.5 17.45 51.1 17.6 49.5L20 26Z"
                stroke="#fffefa" strokeWidth="3.5" strokeLinejoin="round"
              />
              <path
                d="M25 27V22.4C25 17.9 28.1 15 32 15C35.9 15 39 17.9 39 22.4V27"
                stroke="#fffefa" strokeWidth="3.5" strokeLinecap="round"
              />
              <g className="shop-bag-mark shop-bag-plus">
                <path d="M32 34V45M26.5 39.5H37.5" stroke="#fffefa" strokeWidth="3.4" strokeLinecap="round" />
              </g>
              <g className="shop-bag-mark shop-bag-check">
                <path d="M23.5 39.3L29.2 45L41.1 32.8" stroke="#fffefa" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </g>
            <g className="shop-bag-sad-face">
              <circle cx="32" cy="32" r="18.5" stroke="#fffefa" strokeWidth="3.4" />
              <circle cx="25" cy="27.5" r="2.1" fill="#fffefa" />
              <circle cx="39" cy="27.5" r="2.1" fill="#fffefa" />
              <path d="M23.5 43.5C26 37.2 38 37.2 40.5 43.5" stroke="#fffefa" strokeWidth="3.4" strokeLinecap="round" />
            </g>
          </g>
        ) : (
          <g className="shop-bag-press-motion">
            <g className="shop-bag-outline">
              <path
                d="M20 26H44L46.4 49.5C46.55 51.1 45.3 52.5 43.7 52.5H20.3C18.7 52.5 17.45 51.1 17.6 49.5L20 26Z"
                stroke="#fffefa" strokeWidth="7" strokeLinejoin="round"
              />
              <path
                d="M20 26H44L46.4 49.5C46.55 51.1 45.3 52.5 43.7 52.5H20.3C18.7 52.5 17.45 51.1 17.6 49.5L20 26Z"
                stroke="#14352b" strokeWidth="3.25" strokeLinejoin="round"
              />
              <path
                d="M25 27V22.4C25 17.9 28.1 15 32 15C35.9 15 39 17.9 39 22.4V27"
                stroke="#fffefa" strokeWidth="7" strokeLinecap="round"
              />
              <path
                d="M25 27V22.4C25 17.9 28.1 15 32 15C35.9 15 39 17.9 39 22.4V27"
                stroke="#14352b" strokeWidth="3.25" strokeLinecap="round"
              />
              <g className="shop-bag-mark shop-bag-plus">
                <path d="M32 34V45M26.5 39.5H37.5" stroke="#fffefa" strokeWidth="5.6" strokeLinecap="round" />
                <path d="M32 34V45M26.5 39.5H37.5" stroke="#087b5b" strokeWidth="2.8" strokeLinecap="round" />
              </g>
              <g className="shop-bag-mark shop-bag-check">
                <path d="M23.5 39.3L29.2 45L41.1 32.8" stroke="#fffefa" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M23.5 39.3L29.2 45L41.1 32.8" stroke="#087b5b" strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </g>
            <g className="shop-bag-sad-face">
              <circle cx="32" cy="32" r="19" stroke="#fffefa" strokeWidth="7" />
              <circle cx="32" cy="32" r="19" stroke="#14352b" strokeWidth="3.2" />
              <circle cx="25" cy="27.5" r="3.1" fill="#fffefa" />
              <circle cx="39" cy="27.5" r="3.1" fill="#fffefa" />
              <circle cx="25" cy="27.5" r="1.65" fill="#14352b" />
              <circle cx="39" cy="27.5" r="1.65" fill="#14352b" />
              <path d="M23.5 44C26 37.5 38 37.5 40.5 44" stroke="#fffefa" strokeWidth="6.2" strokeLinecap="round" />
              <path d="M23.5 44C26 37.5 38 37.5 40.5 44" stroke="#14352b" strokeWidth="3.1" strokeLinecap="round" />
            </g>
          </g>
        )
      ) : (
        <>
          <path className="shop-bag-toggle__blob"
            d="M12 31C9 20 18 10 31 9C44 7 55 17 55 30C56 43 46 55 32 56C18 57 9 46 12 31Z"
            fill="#deefe6" />
          <path className="shop-bag-toggle__sparkle"
            d="M16 8C16 12 19 14 22 14C19 14 16 17 16 21C16 17 13 14 10 14C13 14 16 12 16 8Z"
            fill="#f2c25b" stroke="#163f33" strokeWidth="1.6" strokeLinejoin="round" />
          <path className="shop-bag-toggle__bag"
            d="M20 26H44L46.4 49.5C46.55 51.1 45.3 52.5 43.7 52.5H20.3C18.7 52.5 17.45 51.1 17.6 49.5L20 26Z"
            fill="#8cb9a5" stroke="#163f33" strokeWidth="2.7" strokeLinejoin="round" />
          <path className="shop-bag-toggle__handle"
            d="M25 27V22.4C25 17.9 28.1 15 32 15C35.9 15 39 17.9 39 22.4V27"
            stroke="#163f33" strokeWidth="2.7" strokeLinecap="round" />
          <path className="shop-bag-toggle__brand-mark"
            d="M32 34V45M26.5 39.5H37.5"
            stroke="#163f33" strokeWidth="2.7" strokeLinecap="round" />
          <path className="shop-bag-toggle__check"
            d="M23.5 39.3L29.2 45L41.1 32.8"
            pathLength="1" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}
