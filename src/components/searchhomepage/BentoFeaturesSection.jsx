import React from 'react';
import { useLang } from '../../context/LangContext';
import arLanding from '../../data/translations/landing/ar';
import enLanding from '../../data/translations/landing/en';
import frLanding from '../../data/translations/landing/fr';
import './BentoFeaturesSection.css';

const landingTranslations = { en: enLanding, fr: frLanding, ar: arLanding };

const INK = '#163f33';
const DEEP = '#3d6759';
const SAGE = '#8cb9a5';
const PALE = '#deefe6';
const PAPER = '#edf6f1';
const MINT = '#35b98d';
const GOLD = '#f2c25b';

/* ── 1. مخصص لك — a profile surrounded by what it adapts to:
      skin (drop), hair (strands) and goals (target). ── */
const CustomizedSvg = () => (
  <svg viewBox="0 0 120 120" fill="none" className="wathiq-direct-svg" aria-hidden="true">
    <path
      d="M32 40C26 22 48 14 68 18C88 22 102 36 98 56C94 78 80 96 58 98C36 100 28 82 24 64C20 48 36 50 32 40Z"
      fill={PALE}
      className="wathiq-svg-blob"
    />
    {/* slowly turning orbit */}
    <circle className="wathiq-orbit" cx="60" cy="60" r="38" stroke="#94baa8" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="2 5" />

    {/* the person */}
    <path d="M37 80C37 67 46 61 60 61C74 61 83 67 83 80Z" fill={DEEP} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
    <circle cx="60" cy="44" r="13" fill={SAGE} stroke={INK} strokeWidth="2.4" />

    {/* skin */}
    <circle cx="24" cy="44" r="11" fill="#fff" stroke={INK} strokeWidth="2.2" />
    <path d="M24 36.5C24 36.5 18.5 42.5 18.5 46C18.5 49 21 51.5 24 51.5C27 51.5 29.5 49 29.5 46C29.5 42.5 24 36.5 24 36.5Z" fill={MINT} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />

    {/* hair */}
    <circle cx="96" cy="44" r="11" fill="#fff" stroke={INK} strokeWidth="2.2" />
    <path d="M90 38C93 41 87 47 90 50" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    <path d="M96 37C99 40.5 93 47.5 96 51" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    <path d="M102 38C105 41 99 47 102 50" stroke={INK} strokeWidth="2" strokeLinecap="round" />

    {/* goals */}
    <circle cx="60" cy="98" r="11" fill="#fff" stroke={INK} strokeWidth="2.2" />
    <circle cx="60" cy="98" r="6.5" stroke={INK} strokeWidth="1.8" />
    <circle cx="60" cy="98" r="2.6" fill={MINT} stroke={INK} strokeWidth="1.4" />
    <path d="M60 98L68 90M68 90H64.5M68 90V93.5" stroke={INK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />

    <path
      d="M90 14C90 19 94 21 94 21C94 21 90 23 90 28C90 23 86 21 86 21C86 21 90 19 90 14Z"
      fill={GOLD}
      stroke={INK}
      strokeWidth="1.4"
      strokeLinejoin="round"
      className="wathiq-sparkle-star"
    />
  </svg>
);

/* ── 2. المجتمع — a question from one member, a caring answer from another. ── */
const CommunitySvg = () => (
  <svg viewBox="0 0 120 120" fill="none" className="wathiq-direct-svg" aria-hidden="true">
    <path
      d="M34 32C52 18 82 20 94 38C106 56 100 80 80 92C60 104 36 98 24 82C12 66 18 44 34 32Z"
      fill={PALE}
      className="wathiq-svg-blob"
    />

    {/* side members */}
    <path d="M18 100C18 90 25 84 33 84C41 84 48 90 48 100Z" fill={SAGE} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
    <circle cx="33" cy="72" r="9" fill="#bcd8cb" stroke={INK} strokeWidth="2.2" />
    <path d="M72 100C72 90 79 84 87 84C95 84 102 90 102 100Z" fill={SAGE} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
    <circle cx="87" cy="72" r="9" fill="#bcd8cb" stroke={INK} strokeWidth="2.2" />

    {/* centre member */}
    <path d="M41 102C41 89 49 82 60 82C71 82 79 89 79 102Z" fill={DEEP} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
    <circle cx="60" cy="66" r="11" fill={SAGE} stroke={INK} strokeWidth="2.4" />

    {/* question */}
    <g className="wathiq-chat-bubble-group">
      <path
        d="M33 14H49A9 9 0 0 1 58 23A9 9 0 0 1 49 32H42L34 39V32A9 9 0 0 1 24 23A9 9 0 0 1 33 14Z"
        fill="#fff"
        stroke={INK}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M38.2 20.6C38.2 17.6 44 17.6 44 21C44 23.2 41.2 23.2 41.2 25.6" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <circle cx="41.2" cy="28.3" r="1.2" fill={INK} />
    </g>

    {/* caring answer */}
    <g className="wathiq-chat-bubble-group wathiq-chat-bubble-group--b">
      <path
        d="M71 24H87A9 9 0 0 1 96 33A9 9 0 0 1 87 42V49L78 42H71A9 9 0 0 1 62 33A9 9 0 0 1 71 24Z"
        fill={DEEP}
        stroke={INK}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M79 38C79 38 72.5 34 72.5 30.2C72.5 28.2 74 27 75.7 27C77.2 27 78.3 27.8 79 29C79.7 27.8 80.8 27 82.3 27C84 27 85.5 28.2 85.5 30.2C85.5 34 79 38 79 38Z"
        fill="#fff"
      />
    </g>
  </svg>
);

/* ── 3. فحص الادعاءات التسويقية — a product, the claim it makes,
      and a magnifier that checks it against the facts. ── */
const MarketingClaimsSvg = () => (
  <svg viewBox="0 0 120 120" fill="none" className="wathiq-direct-svg" aria-hidden="true">
    <path
      d="M26 46C20 26 44 14 68 16C92 18 106 38 102 64C98 90 76 102 54 98C32 94 28 66 26 46Z"
      fill={PALE}
      className="wathiq-svg-blob"
    />

    {/* pump bottle */}
    <rect x="40" y="14" width="20" height="7" rx="3" fill={DEEP} stroke={INK} strokeWidth="2.2" />
    <rect x="47" y="21" width="6" height="7" fill={PAPER} stroke={INK} strokeWidth="2" />
    <rect x="34" y="28" width="32" height="50" rx="9" fill={SAGE} stroke={INK} strokeWidth="2.4" />
    <rect x="40" y="40" width="20" height="22" rx="3" fill="#fff" stroke={INK} strokeWidth="2" />
    <line x1="44" y1="47" x2="56" y2="47" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    <line x1="44" y1="53" x2="52" y2="53" stroke={INK} strokeWidth="2" strokeLinecap="round" />

    {/* the marketing claim */}
    <g className="wathiq-claim-badge">
      <polygon
        points="39,32 34.8,35.6 35.2,41.2 29.6,40.8 26,45 22.4,40.8 16.8,41.2 17.2,35.6 13,32 17.2,28.4 16.8,22.8 22.4,23.2 26,19 29.6,23.2 35.2,22.8 34.8,28.4"
        fill={GOLD}
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <line x1="26" y1="26" x2="26" y2="33.5" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="26" cy="37.6" r="1.3" fill={INK} />
    </g>

    {/* the check */}
    <g className="wathiq-magnifier-unit">
      <line x1="87.5" y1="79.5" x2="99" y2="91" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <circle cx="76" cy="68" r="16" fill="#fff" fillOpacity="0.9" stroke={INK} strokeWidth="2.6" />
      <path d="M68 68.5L74 74.5L85 61.5" pathLength="1" className="wathiq-check-draw" stroke={MINT} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>
);

/* ── 4. بناء روتينك — cleanser, serum and cream in order, joined by a path. ── */
const RoutineBuilderSvg = () => (
  <svg viewBox="0 0 120 120" fill="none" className="wathiq-direct-svg" aria-hidden="true">
    <path
      d="M38 24C60 14 88 22 98 44C108 66 94 92 72 98C50 104 26 92 20 68C14 44 16 34 38 24Z"
      fill={PALE}
      className="wathiq-svg-blob"
    />

    {/* the order of use */}
    <path className="wathiq-routine-arc" d="M31 34C38 12 80 12 92 50" stroke={MINT} strokeWidth="2.2" strokeLinecap="round" strokeDasharray="3 4" />
    <path d="M88 45.5L92 50.5L96 45.5" stroke={MINT} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />

    {/* shelf */}
    <path d="M16 84H104" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />

    {/* 1 · cleanser tube */}
    <g className="wathiq-routine-tube">
      <path d="M21 42H41L38 73H24Z" fill={SAGE} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <line x1="20" y1="42" x2="42" y2="42" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      <rect x="26" y="73" width="10" height="9" rx="2" fill={DEEP} stroke={INK} strokeWidth="2" />
    </g>

    {/* 2 · serum */}
    <g className="wathiq-routine-serum">
      <path d="M57 46V38C57 32 65 32 65 38V46" fill={SAGE} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <rect x="56" y="46" width="10" height="6" rx="1.5" fill={DEEP} stroke={INK} strokeWidth="2" />
      <rect x="50" y="52" width="22" height="30" rx="6" fill={PAPER} stroke={INK} strokeWidth="2.4" />
      <rect x="55" y="62" width="12" height="11" rx="2" fill="#fff" stroke={INK} strokeWidth="1.8" />
      <path d="M61 64.5C59.5 66.5 59.5 68 61 69C62.5 68 62.5 66.5 61 64.5Z" fill={MINT} />
    </g>

    {/* 3 · moisturiser jar */}
    <g className="wathiq-routine-jar">
      <rect x="78" y="56" width="28" height="8" rx="3" fill={DEEP} stroke={INK} strokeWidth="2.2" />
      <rect x="80" y="64" width="24" height="18" rx="5" fill={SAGE} stroke={INK} strokeWidth="2.4" />
      <line x1="86" y1="73" x2="98" y2="73" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    </g>

    <path
      d="M101 16C101 21 105 23 105 23C105 23 101 25 101 30C101 25 97 23 97 23C97 23 101 21 101 16Z"
      fill={GOLD}
      stroke={INK}
      strokeWidth="1.4"
      strokeLinejoin="round"
      className="wathiq-sparkle-star"
    />
  </svg>
);

/* ── 5. التطبيق — a phone with a live smart card, surrounded by extra features. ── */
const PhoneSparkleSvg = () => (
  <svg viewBox="0 0 100 100" fill="none" className="wathiq-direct-phone" aria-hidden="true">
    <path
      d="M26 34C44 18 76 20 88 38C100 56 94 80 76 92C58 104 34 96 24 80C14 64 12 50 26 34Z"
      fill={PALE}
      className="wathiq-svg-blob"
    />

    {/* phone */}
    <rect x="30" y="10" width="36" height="76" rx="9" fill={PAPER} stroke={INK} strokeWidth="2.4" />
    <rect x="42" y="14" width="12" height="3" rx="1.5" fill={INK} />
    <rect x="37" y="24" width="22" height="22" rx="5" fill={PALE} stroke={INK} strokeWidth="1.6" />
    <path
      d="M48 28C48 33 53 35 53 35C53 35 48 37 48 42C48 37 43 35 43 35C43 35 48 33 48 28Z"
      fill={INK}
      className="wathiq-phone-star"
    />
    <rect x="37" y="52" width="22" height="4" rx="2" fill={SAGE} />
    <rect x="37" y="60" width="15" height="4" rx="2" fill="#bcd8cb" />
    <circle cx="40" cy="74" r="2.2" fill={INK} />
    <circle cx="48" cy="74" r="2.2" fill={INK} fillOpacity="0.3" />
    <circle cx="56" cy="74" r="2.2" fill={INK} fillOpacity="0.3" />

    {/* extra features floating around it */}
    <g className="wathiq-app-tile wathiq-app-tile--a">
      <circle cx="15" cy="38" r="9" fill="#fff" stroke={INK} strokeWidth="2.2" />
      <path d="M15 43C15 43 9 39.5 9 35.6C9 33.8 10.4 32.6 12 32.6C13.3 32.6 14.4 33.3 15 34.4C15.6 33.3 16.7 32.6 18 32.6C19.6 32.6 21 33.8 21 35.6C21 39.5 15 43 15 43Z" fill={MINT} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
    </g>
    <g className="wathiq-app-tile wathiq-app-tile--b">
      <circle cx="85" cy="26" r="9" fill="#fff" stroke={INK} strokeWidth="2.2" />
      <path d="M80.5 26.5L83.7 29.7L89.5 22.8" stroke={INK} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    <g className="wathiq-app-tile wathiq-app-tile--c">
      <circle cx="84" cy="64" r="8" fill="#fff" stroke={INK} strokeWidth="2.2" />
      <path d="M84 58C84 58 79 63 79 66.2C79 69 81.2 71 84 71C86.8 71 89 69 89 66.2C89 63 84 58 84 58Z" fill={SAGE} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
    </g>
  </svg>
);

export default function BentoFeaturesSection() {
  const { lang } = useLang();
  const t = (key) => landingTranslations[lang]?.[key] ?? landingTranslations.ar?.[key] ?? key;
  const isRtl = lang === 'ar';

  return (
    <section className="container wathiq-direct-section" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* الترويسة الرئيسية والفرعية */}
      <header className="wathiq-section-header">
        <h2 className="wathiq-section-title">
          {t('bento_title_1')}
          <span className="wathiq-section-accent">{t('bento_title_gold')}</span>
        </h2>
        <p className="wathiq-section-subtitle">{t('bento_subtitle')}</p>
      </header>

      {/* العناصر الأربعة */}
      <div className="wathiq-direct-grid">

        {/* 1. مخصص لك */}
        <div className="wathiq-direct-item" style={{ '--item-index': 0 }}>
          <div className="wathiq-direct-visual">
            <CustomizedSvg />
          </div>
          <h3 className="wathiq-direct-title">مخصص لك</h3>
          <p className="wathiq-direct-desc">
            نأخذ في الاعتبار نوع بشرتك، فروتك، وأهدافك الخاصة لإعطائك تقييمات خاصة بك
          </p>
        </div>

        {/* 2. المجتمع */}
        <div className="wathiq-direct-item" style={{ '--item-index': 1 }}>
          <div className="wathiq-direct-visual">
            <CommunitySvg />
          </div>
          <h3 className="wathiq-direct-title">المجتمع</h3>
          <p className="wathiq-direct-desc">
            انضم إلى مجتمع يشبهك، وشارك تجربتك مع المنتجات، واطرح أسئلتك.
          </p>
        </div>

        {/* 3. فحص الادعاءات التسويقية */}
        <div className="wathiq-direct-item" style={{ '--item-index': 2 }}>
          <div className="wathiq-direct-visual">
            <MarketingClaimsSvg />
          </div>
          <h3 className="wathiq-direct-title">فحص الادعاءات التسويقية</h3>
          <p className="wathiq-direct-desc">
            نحلل ما إذا كانت ادعاءات المنتج مدعومة بمكوناته، بواسطة محركنا الخاص وقاعدة بياناتنا عن المكونات
          </p>
        </div>

        {/* 4. بناء روتينك */}
        <div className="wathiq-direct-item" style={{ '--item-index': 3 }}>
          <div className="wathiq-direct-visual">
            <RoutineBuilderSvg />
          </div>
          <h3 className="wathiq-direct-title">بناء روتينك</h3>
          <p className="wathiq-direct-desc">
            احصل على روتين عناية مرتب بعناية مع نصائح تطبيق، مخصص لبشرتك أو شعرك، بناءً على احتياجاتك وأهدافك.
          </p>
        </div>

      </div>

      {/* الشريط السفلي العريض */}
      <div className="wathiq-direct-banner" style={{ '--item-index': 4 }}>
        <div className="wathiq-direct-banner-visual">
          <PhoneSparkleSvg />
        </div>
        <div className="wathiq-direct-banner-content">
          <h3 className="wathiq-direct-banner-title">والمزيد لاكتشافه في التطبيق</h3>
          <p className="wathiq-direct-banner-desc">
            مزايا إضافية بانتظارك في التطبيق، لتجربة أكثر ذكاءً وراحة في روتين العناية الخاص بك!
          </p>
        </div>
      </div>
    </section>
  );
}