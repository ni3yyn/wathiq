import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Camera, Cpu, ShieldCheck, BarChart3, BookOpen, Users,
  ArrowRight, CheckCircle2, Zap, AlertTriangle, XCircle,
  FlaskConical, ScanLine, DatabaseZap, Brain, Target, Layers
} from 'lucide-react';
import SEO from './SEO';
import wathiqLogo from '../assets/wathiq-logo.png';
import WathiqFooter from './WathiqFooter';
import '../LandingPage.css';
import './HowItWorks.css';

import { useLang } from '../context/LangContext';
import enLanding from '../data/translations/landing/en';
import frLanding from '../data/translations/landing/fr';
import arLanding from '../data/translations/landing/ar';

const landingTranslations = {
  ar: arLanding,
  fr: frLanding,
  en: enLanding
};

// ─────────────────────────────────────────────
// DATA
// ─────────────────────────────────────────────

const getSteps = (t) => [
  {
    id: '01',
    icon: Camera,
    color: 'mint',
    title: t('hiw_step1_title'),
    subtitle: t('hiw_step1_subtitle'),
    body: t('hiw_step1_body'),
    details: [
      t('hiw_step1_d1'),
      t('hiw_step1_d2'),
      t('hiw_step1_d3'),
    ]
  },
  {
    id: '02',
    icon: Brain,
    color: 'purple',
    title: t('hiw_step2_title'),
    subtitle: t('hiw_step2_subtitle'),
    body: t('hiw_step2_body'),
    details: [
      t('hiw_step2_d1'),
      t('hiw_step2_d2'),
      t('hiw_step2_d3'),
    ]
  },
  {
    id: '03',
    icon: ShieldCheck,
    color: 'gold',
    title: t('hiw_step3_title'),
    subtitle: t('hiw_step3_subtitle'),
    body: t('hiw_step3_body'),
    details: [
      t('hiw_step3_d1'),
      t('hiw_step3_d2'),
      t('hiw_step3_d3'),
    ]
  },
  {
    id: '04',
    icon: Target,
    color: 'danger',
    title: t('hiw_step4_title'),
    subtitle: t('hiw_step4_subtitle'),
    body: t('hiw_step4_body'),
    details: [
      t('hiw_step4_d1'),
      t('hiw_step4_d2'),
      t('hiw_step4_d3'),
    ]
  },
  {
    id: '05',
    icon: BarChart3,
    color: 'mint',
    title: t('hiw_step5_title'),
    subtitle: t('hiw_step5_subtitle'),
    body: t('hiw_step5_body'),
    details: [
      t('hiw_step5_d1'),
      t('hiw_step5_d2'),
      t('hiw_step5_d3'),
    ]
  },
  {
    id: '06',
    icon: Layers,
    color: 'purple',
    title: t('hiw_step6_title'),
    subtitle: t('hiw_step6_subtitle'),
    body: t('hiw_step6_body'),
    details: [
      t('hiw_step6_d1'),
      t('hiw_step6_d2'),
      t('hiw_step6_d3'),
    ]
  },
];

const getSciencePillars = (t) => [
  {
    icon: DatabaseZap,
    title: t('hiw_pillar1_title'),
    desc: t('hiw_pillar1_desc'),
  },
  {
    icon: FlaskConical,
    title: t('hiw_pillar2_title'),
    desc: t('hiw_pillar2_desc'),
  },
  {
    icon: ScanLine,
    title: t('hiw_pillar3_title'),
    desc: t('hiw_pillar3_desc'),
  },
  {
    icon: Zap,
    title: t('hiw_pillar4_title'),
    desc: t('hiw_pillar4_desc'),
  },
];

const getComparison = (t) => [
  { aspect: t('hiw_comp1_aspect'), wathiq: true, others: t('hiw_comp1_others') },
  { aspect: t('hiw_comp2_aspect'), wathiq: true, others: false },
  { aspect: t('hiw_comp3_aspect'), wathiq: true, others: false },
  { aspect: t('hiw_comp4_aspect'), wathiq: true, others: t('hiw_comp4_others') },
  { aspect: t('hiw_comp5_aspect'), wathiq: true, others: false },
  { aspect: t('hiw_comp6_aspect'), wathiq: true, others: t('hiw_comp6_others') },
  { aspect: t('hiw_comp7_aspect'), wathiq: true, others: false },
];

// ─────────────────────────────────────────────
// SUB-COMPONENTS
// ─────────────────────────────────────────────

// ─── Glowing SVG Arrow (Desktop, between steps) ───────────────────────
const HiwArrowDesktop = ({ id, direction }) => {
  const isRight = direction === 'down-right';
  const d = isRight
    ? 'M 20 10 C 20 80, 130 70, 130 140'
    : 'M 130 10 C 130 80, 20 70, 20 140';

  return (
    <svg
      className="hiw-arrow-desktop"
      viewBox="0 0 150 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={`hiw-grad-${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="1" />
        </linearGradient>
        <marker id={`hiw-head-${id}`} markerWidth="16" markerHeight="16" refX="8" refY="8" orient="auto" markerUnits="userSpaceOnUse" overflow="visible">
          <path d="M 0 0 L 16 8 L 0 16 z" fill="#10b981" />
        </marker>
        <filter id={`hiw-glow-${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
      <motion.path
        d={d}
        stroke={`url(#hiw-grad-${id})`}
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        markerEnd={`url(#hiw-head-${id})`}
        filter={`url(#hiw-glow-${id})`}
        initial={{ pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 1.4, ease: 'easeInOut' }}
      />
    </svg>
  );
};

// ─── Glowing SVG Arrow (Mobile, alternating curve) ────────────────────
const HiwArrowMobile = ({ id, direction }) => {
  const isRight = direction === 'down-right';
  const d = isRight
    ? 'M 40 5 C 55 30, 55 50, 40 75'
    : 'M 20 5 C 5 30, 5 50, 20 75';

  return (
    <svg
      className="hiw-arrow-mobile"
      viewBox="0 0 60 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={`hiw-mob-grad-${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="1" />
        </linearGradient>
        <marker id={`hiw-mob-head-${id}`} markerWidth="16" markerHeight="16" refX="8" refY="8" orient="auto" markerUnits="userSpaceOnUse" overflow="visible">
          <path d="M 0 0 L 16 8 L 0 16 z" fill="#10b981" />
        </marker>
        <filter id={`hiw-mob-glow-${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
      <motion.path
        d={d}
        stroke={`url(#hiw-mob-grad-${id})`}
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        markerEnd={`url(#hiw-mob-head-${id})`}
        filter={`url(#hiw-mob-glow-${id})`}
        initial={{ pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true, margin: '-30px' }}
        transition={{ duration: 1.1, ease: 'easeInOut' }}
      />
    </svg>
  );
};

// ─── Step Item ──────────────────────────────────────────────────────────
const StepItem = ({ step, index }) => {
  const isEven = index % 2 === 0;

  return (
    <div className={`hiw-step-item ${isEven ? 'hiw-step-right' : 'hiw-step-left'}`}>
      <div className="hiw-step-badge">
        <span className="hiw-step-badge-num">{step.id}</span>
      </div>
      <div className={`hiw-step-item-card bento-card hiw-card-${step.color}`}>
        <div className="hiw-step-item-header">
          <span className="hiw-step-badge-num hiw-step-badge-num-mobile">{step.id}</span>
          <span className="hiw-step-subtitle">{step.subtitle}</span>
        </div>
        <h2 className="hiw-step-title">{step.title}</h2>
        <p className="hiw-step-desc">{step.body}</p>
        <ul className="hiw-step-list" aria-label="تفاصيل الخطوة">
          {step.details.map((d, i) => (
            <li key={i} className="hiw-step-list-item">
              <CheckCircle2 size={15} className="hiw-check-icon" />
              <span>{d}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

// ─── Science Pillar Card ────────────────────────────────────────────────
const SciencePillar = ({ pillar, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.5, delay: index * 0.12 }}
    className="hiw-pillar-card bento-card"
  >
    <h3>{pillar.title}</h3>
    <p className="bento-desc" style={{ marginTop: '0.75rem' }}>{pillar.desc}</p>
  </motion.div>
);

// ─────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────

const HowItWorks = () => {
  const { lang } = useLang();
  
  const tLanding = (key) => {
    return landingTranslations[lang]?.[key] || landingTranslations['ar'][key] || key;
  };

  const STEPS = getSteps(tLanding);
  const SCIENCE_PILLARS = getSciencePillars(tLanding);
  const COMPARISON = getComparison(tLanding);

  // ── Schema.org: HowTo ──────────────────────
  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "name": tLanding('hiw_page_title'),
    "description": tLanding('hiw_page_desc'),
    "image": "https://wathiq.web.app/og-image.png",
    "totalTime": "PT3M",
    "tool": [{ "@type": "HowToTool", "name": "Wathiq App" }],
    "step": STEPS.map((s, i) => ({
      "@type": "HowToStep",
      "position": i + 1,
      "name": s.title,
      "text": s.body,
      "url": `https://wathiq.web.app/how-it-works#step-${s.id}`
    }))
  };

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "وثيق",
    "alternateName": "Wathiq",
    "operatingSystem": "Android",
    "applicationCategory": "HealthApplication",
    "offers": { "@type": "Offer", "price": "0", "priceCurrency": "DZD" },
    "description": tLanding('hiw_page_desc'),
    "url": "https://wathiq.web.app",
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "reviewCount": "324"
    }
  };

  return (
    <div className="landing-wrapper hiw-wrapper" style={{ minHeight: '100vh' }}>
      <SEO
        title={tLanding('hiw_page_title')}
        description={tLanding('hiw_page_desc')}
        keywords="كيف يعمل وثيق, تحليل مكونات مستحضرات التجميل, فحص ادعاءات تسويقية, OilGuard, تطبيق عناية بشرة, ذكاء اصطناعي تجميل, الجزائر"
        schema={[howToSchema, softwareSchema]}
        lastUpdated="2026-06-12T00:00:00Z"
      />
      <div className="grid-overlay" />

      {/* ── Hero ── */}
      <header className="hiw-hero container" role="banner">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="hiw-hero-inner"
        >

          <h1 className="hiw-hero-title">
            {tLanding('hiw_hero_title_1')} <span className="text-mint">{tLanding('hiw_hero_title_mint')}</span><br />{tLanding('hiw_hero_title_2')}
          </h1>
          <p className="hiw-hero-sub">
            {tLanding('hiw_hero_sub')}
          </p>
          <div className="hiw-hero-stats">
            <div className="hiw-stat">
              <span className="hiw-stat-num text-mint">{tLanding('hiw_stat1_num')}</span>
              <span className="hiw-stat-label">{tLanding('hiw_stat1_label')}</span>
            </div>
            <div className="hiw-stat-divider" />
            <div className="hiw-stat">
              <span className="hiw-stat-num text-mint">{tLanding('hiw_stat2_num')}</span>
              <span className="hiw-stat-label">{tLanding('hiw_stat2_label')}</span>
            </div>
            <div className="hiw-stat-divider" />
            <div className="hiw-stat">
              <span className="hiw-stat-num text-mint">{tLanding('hiw_stat3_num')}</span>
              <span className="hiw-stat-label">{tLanding('hiw_stat3_label')}</span>
            </div>
          </div>
        </motion.div>
      </header>

      {/* ── Steps ── */}
      <main>
        <section className="container hiw-steps-section" aria-labelledby="steps-heading">
          <h2 id="steps-heading" className="section-title" style={{ marginBottom: '0.5rem' }}>
            {tLanding('hiw_steps_heading_1')} <span className="text-mint">{tLanding('hiw_steps_heading_mint')}</span>
          </h2>
          <p className="section-subtitle" style={{ marginBottom: '4rem' }}>
            {tLanding('hiw_steps_subtitle')}
          </p>

          <div className="hiw-steps-list" role="list" aria-label="خطوات عمل وثيق">
            {STEPS.map((step, i) => {
              const arrowDir = i % 2 === 0 ? 'down-right' : 'down-left';
              return (
                <div key={step.id} id={`step-${step.id}`} role="listitem">
                  <StepItem step={step} index={i} />
                  {i < STEPS.length - 1 && (
                    <div className="hiw-arrow-connector" aria-hidden="true">
                      <HiwArrowDesktop id={`${i}-${i+1}`} direction={arrowDir} />
                      <HiwArrowMobile id={`mob-${i}-${i+1}`} direction={arrowDir} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* ── Science Pillars ── */}
        <section className="hiw-pillars-section section-padding" aria-labelledby="science-heading">
          <div className="container">
            <h2 id="science-heading" className="section-title">
              {tLanding('hiw_science_heading_1')} <span className="text-mint">{tLanding('hiw_science_heading_mint')}</span>
            </h2>
            <p className="section-subtitle" style={{ marginBottom: '3rem' }}>
              {tLanding('hiw_science_subtitle')}
            </p>
            <div className="bento-grid hiw-pillars-grid">
              {SCIENCE_PILLARS.map((p, i) => (
                <div key={i} className="col-span-6" style={{ gridColumn: 'span 6' }}>
                  <SciencePillar pillar={p} index={i} />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Comparison Table ── */}
        <section className="container hiw-compare-section section-padding" aria-labelledby="compare-heading">
          <h2 id="compare-heading" className="section-title">
            {tLanding('hiw_compare_heading_1')} <span className="text-mint">{tLanding('hiw_compare_heading_mint')}</span>
          </h2>
          <p className="section-subtitle" style={{ marginBottom: '3rem' }}>
            {tLanding('hiw_compare_subtitle')}
          </p>
          <div className="hiw-compare-table-wrap">
            <table className="hiw-compare-table" aria-label="مقارنة بين وثيق والتطبيقات الأخرى">
              <thead>
                <tr>
                  <th scope="col" style={{ textAlign: lang === 'ar' ? 'right' : 'left' }}>{tLanding('hiw_compare_th_feature')}</th>
                  <th scope="col" className="hiw-col-wathiq">
                    <img src={wathiqLogo} alt="وثيق" style={{ height: '24px', verticalAlign: 'middle', marginLeft: '6px', marginRight: '6px' }} />
                    {tLanding('hiw_compare_th_wathiq')}
                  </th>
                  <th scope="col" className="hiw-col-others">{tLanding('hiw_compare_th_others')}</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((row, i) => (
                  <tr key={i}>
                    <td style={{ textAlign: lang === 'ar' ? 'right' : 'left' }}>{row.aspect}</td>
                    <td className="hiw-col-wathiq">
                      <CheckCircle2 size={20} color="#10b981" aria-label="نعم" />
                    </td>
                    <td className="hiw-col-others">
                      {row.others === false
                        ? <AlertTriangle size={18} color="#f43f5e" aria-label="لا" />
                        : <span style={{ color: '#fbbf24', fontSize: '0.85rem' }}>{row.others}</span>
                      }
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ── Trust Section ── */}
        <section className="container hiw-trust-section section-padding" aria-labelledby="trust-heading">
          <h2 id="trust-heading" className="section-title">
            {tLanding('hiw_trust_heading_1')} <span className="text-mint">{tLanding('hiw_trust_heading_mint')}</span>{tLanding('hiw_trust_heading_2')}
          </h2>
          <p className="section-subtitle" style={{ marginBottom: '1.5rem' }}>
            {tLanding('hiw_trust_subtitle')}
          </p>
          <div className="hiw-trust-grid">
            {[
              { type: 'no',  text: tLanding('hiw_trust1') },
              { type: 'no',  text: tLanding('hiw_trust2') },
              { type: 'no',  text: tLanding('hiw_trust3') },
              { type: 'no',  text: tLanding('hiw_trust4') },
              { type: 'yes', text: tLanding('hiw_trust5') },
              { type: 'yes', text: tLanding('hiw_trust6') },
            ].map((item, i) => (
              <div key={i} className="hiw-trust-item">
                <span className="hiw-trust-icon">
                  {item.type === 'no'
                    ? <XCircle size={18} color="#f43f5e" />
                    : <CheckCircle2 size={18} color="#10b981" />
                  }
                </span>
                <span className="hiw-trust-text">{item.text}</span>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* ── CTA ── */}
      <section className="footer-cta" aria-labelledby="cta-heading">
        <div className="top-fade" />
          <div className="brand-logo-large">
            <img src={wathiqLogo} alt="تطبيق وثيق" />
          </div>
          <h2 id="cta-heading" className="cta-headline">
            {tLanding('hiw_cta_headline')}
          </h2>
          <p className="cta-sub">
            {tLanding('hiw_cta_sub')}
          </p>
          <div className="cta-group-modern" style={{ justifyContent: 'center' }}>
            <Link to="/" className="btn-primary large cta-btn-glow" style={{ textDecoration: 'none', display: 'inline-flex' }}>
              <span className="shine-effect" />
              {tLanding('hiw_cta_btn')}
              <span className="icon-bounce">↓</span>
            </Link>
          </div>
          <div className="trust-badges">
            <span className="badge">
              <CheckCircle2 size={14} color="#10b981" />
              {tLanding('hiw_badge_free')}
            </span>
            <span className="badge">
              <CheckCircle2 size={14} color="#10b981" />
              {tLanding('hiw_badge_noads')}
            </span>
            <span className="badge">
              <CheckCircle2 size={14} color="#10b981" />
              {tLanding('hiw_badge_android')}
            </span>
          </div>
          <WathiqFooter />
      </section>
    </div>
  );
};

export default HowItWorks;
