import React, { useRef, useEffect, useCallback } from 'react';
import { useLang } from '../../context/LangContext';
import articlesAr from '../../data/articles/ar/index';
import articlesFr from '../../data/articles/fr/index';
import articlesEn from '../../data/articles/en/index';
import arLanding from '../../data/translations/landing/ar';
import enLanding from '../../data/translations/landing/en';
import frLanding from '../../data/translations/landing/fr';
import './EditorialBlogSection.css';

const landingTranslations = { en: enLanding, fr: frLanding, ar: arLanding };
const allArticles = { ar: articlesAr, fr: articlesFr, en: articlesEn };

export default function EditorialBlogSection({ t: parentT, isRtl: parentIsRtl }) {
  const { lang } = useLang();
  const t = parentT || ((key) => landingTranslations[lang]?.[key] ?? landingTranslations.ar?.[key] ?? key);
  const isRtl = parentIsRtl !== undefined ? parentIsRtl : lang === 'ar';

  const articlesList = allArticles[lang] || articlesAr;
  const marqueeArticles = [...articlesList, ...articlesList];

  const trackRef = useRef(null);
  const rafRef = useRef(0);

  // ── دالة التباطؤ والتسارع الفيزيائي بالقصور الذاتي (Inertial Glide) ──
  const animatePlaybackRate = useCallback((targetRate, duration = 850) => {
    cancelAnimationFrame(rafRef.current);
    const track = trackRef.current;
    if (!track) return;

    // جلب كائن الأنيميشن الأصلي للـ CSS من المتصفح مباشرة
    const anim = track.getAnimations?.()[0];
    if (!anim) return;

    const startRate = anim.playbackRate;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      
      // منحنى تخميد تدريجي ناعم (Cubic Ease-Out)
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = startRate + (targetRate - startRate) * ease;
      
      anim.playbackRate = current;

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, []);

  // التباطؤ بسلاسة عند دخول الفأرة
  const handleMouseEnter = () => animatePlaybackRate(0, 900);

  // التسارع بنعومة واستئناف الدوران عند خروج الفأرة
  const handleMouseLeave = () => animatePlaybackRate(1, 800);

  // تنظيف الـ Animation Frame عند تفكيك المكون
  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return (
    <section className="editorial-blog-section reveal reveal--blog" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="container">
        <header className="editorial-blog-header">
          <h2 className="editorial-blog-title">
            {t('blog_title_1')}
            <span className="editorial-blog-accent">{t('blog_title_mint')}</span>
          </h2>
          <p className="editorial-blog-subtitle">{t('blog_subtitle')}</p>
        </header>
      </div>

      {/* الشريط المربوط بدوال التباطؤ الانسيابي */}
      <div 
        className="editorial-marquee-wrap" 
        aria-label={t('blog_title_1')}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleMouseEnter}
        onTouchEnd={handleMouseLeave}
      >
        <div 
          ref={trackRef} 
          className={`editorial-marquee-track ${isRtl ? 'track-rtl' : 'track-ltr'}`}
        >
          {marqueeArticles.map((article, idx) => (
            <a
              href={`/blog/${article.slug}`}
              key={`${article.slug}-${idx}`}
              className="editorial-compact-card"
              dir={isRtl ? 'rtl' : 'ltr'}
            >
              <div className="compact-card-meta">
                <span className={`compact-card-tag ${article.category === 'claims' ? 'tag--claims' : 'tag--science'}`}>
                  {article.category === 'claims' ? t('blog_cat_claims') : t('blog_cat_science')}
                </span>
                <span className="compact-card-read">
                  {article.readTime} {t('blog_read_min')}
                </span>
              </div>

              <h3 className="compact-card-title">
                {article.seo?.title ? article.seo.title.split(' | ')[0] : article.title}
              </h3>

              <p className="compact-card-desc">
                {article.seo?.description || article.excerpt}
              </p>

              <div className="compact-card-footer">
                <span className="compact-card-link">
                  {t('blog_read_btn')}
                  <span className="compact-card-arrow" aria-hidden="true">
                    {isRtl ? '←' : '→'}
                  </span>
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>

      <div className="container">
        <div className="editorial-blog-cta">
          <a href="/blog" className="editorial-all-btn">
            {t('blog_cta_btn')}
          </a>
        </div>
      </div>
    </section>
  );
}