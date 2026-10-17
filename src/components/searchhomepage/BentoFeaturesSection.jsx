import React from 'react';
import {
  CheckCircle2,
  Target,
  Droplets,
  Moon,
  Sun,
  FlaskConical,
  Star,
  Eye,
  Activity,
  BookOpen,
  Layers,
  Award,
  MessageSquare,
} from 'lucide-react';
import { useLang } from '../../context/LangContext';
import arLanding from '../../data/translations/landing/ar';
import enLanding from '../../data/translations/landing/en';
import frLanding from '../../data/translations/landing/fr';
import './BentoFeaturesSection.css';

const landingTranslations = { en: enLanding, fr: frLanding, ar: arLanding };

const LiveBadge = ({ children }) => (
  <div className="wathiq-live-badge">
    <span className="wathiq-live-dot" aria-hidden="true" />
    {children}
  </div>
);

const IngredientTruthDemo = ({ t, isRtl }) => (
  <div className="wathiq-demo wathiq-truth-demo" dir={isRtl ? 'rtl' : 'ltr'}>
    <div className="wathiq-demo-center">
      <LiveBadge>{t('demo_truth_badge')}</LiveBadge>
    </div>

    <div className="wathiq-demo-heading-row">
      <div className="wathiq-score-tile">
        <strong>{t('demo_truth_score')}</strong>
        <span>{t('demo_truth_score_label')}</span>
      </div>
      <div className="wathiq-demo-heading-copy">
        <div className="wathiq-demo-title">{t('demo_truth_title')}</div>
        <div className="wathiq-demo-muted">{t('demo_truth_subtitle')}</div>
      </div>
    </div>

    <div className="wathiq-demo-rule">
      <div className="wathiq-claim-row">
        <CheckCircle2
          className="wathiq-status-icon wathiq-status-ok"
          size={20}
          aria-hidden="true"
        />
        <div>
          <div className="wathiq-demo-title">{t('demo_truth_claim_title')}</div>
          <div className="wathiq-status-copy wathiq-status-ok">
            {t('demo_truth_claim_status')}
          </div>
        </div>
      </div>
      <div className="wathiq-demo-description">
        {t('demo_truth_claim_desc_1')}
        <div className="wathiq-demo-label-ok">{t('demo_truth_claim_active')}</div>
        <div className="wathiq-demo-chip-ok">{t('demo_truth_claim_active_item')}</div>
      </div>
    </div>
  </div>
);

const DashboardAlertsDemo = ({ t, isRtl }) => (
  <div className="wathiq-demo wathiq-alert-demo" dir={isRtl ? 'rtl' : 'ltr'}>
    <div className="wathiq-demo-center">
      <LiveBadge>{t('demo_dash_badge')}</LiveBadge>
    </div>

    <div className="wathiq-demo-heading-row wathiq-dashboard-heading">
      <span className="wathiq-demo-title wathiq-greeting">{t('demo_dash_hello')}</span>
      <div className="wathiq-dashboard-tagline">
        <span className="wathiq-demo-muted">{t('demo_dash_tagline')}</span>
        <span className="wathiq-round-icon">
          <Target size={16} aria-hidden="true" />
        </span>
      </div>
    </div>

    <div className="wathiq-demo-alert-banner">
      <span className="wathiq-alert-icon">
        <Droplets size={24} aria-hidden="true" />
      </span>
      <div>
        <h3>{t('demo_dash_alert_title')}</h3>
        <p>{t('demo_dash_alert_desc')}</p>
      </div>
    </div>
  </div>
);

const RoutineManagerDemo = ({ t, isRtl }) => (
  <div className="wathiq-demo wathiq-routine-demo" dir={isRtl ? 'rtl' : 'ltr'}>
    <div className="wathiq-demo-center">
      <LiveBadge>{t('demo_routine_badge')}</LiveBadge>
    </div>

    <div className="wathiq-routine-tabs">
      <div className="wathiq-routine-tab">
        <Moon size={16} aria-hidden="true" />
        {t('demo_routine_tab_eve')}
      </div>
      <div className="wathiq-routine-tab is-active">
        <Sun size={16} aria-hidden="true" />
        {t('demo_routine_tab_morn')}
      </div>
    </div>

    <div className="wathiq-routine-step">
      <div className="wathiq-step-number">1</div>
      <div>
        <h3>{t('demo_routine_step1')}</h3>
        <div className="wathiq-demo-muted">{t('demo_routine_step1_prod')}</div>
      </div>
    </div>
  </div>
);

const IngredientEncyclopediaDemo = ({ t, isRtl }) => (
  <div className="wathiq-demo wathiq-encyclopedia-demo" dir={isRtl ? 'rtl' : 'ltr'}>
    <div className="wathiq-demo-heading-row wathiq-encyclopedia-heading">
      <div className="wathiq-type-chip">
        <FlaskConical size={14} aria-hidden="true" />
        {t('demo_enc_badge_type')}
      </div>
      <div className="wathiq-demo-heading-copy">
        <h2>{t('demo_enc_title')}</h2>
        <div className="wathiq-demo-muted">{t('demo_enc_subtitle')}</div>
      </div>
    </div>

    <div className="wathiq-demo-rule wathiq-benefits-block">
      <div className="wathiq-benefits-heading">
        <span aria-hidden="true" />
        <h3>{t('demo_enc_benefits')}</h3>
      </div>
      <div className="wathiq-benefit-row">
        <span className="wathiq-benefit-score">10/10</span>
        <div className="wathiq-benefit-track" aria-hidden="true">
          <span />
        </div>
        <span className="wathiq-benefit-name">{t('demo_enc_benefit_1')}</span>
      </div>
    </div>
  </div>
);

const CatalogBountyDemo = ({ t, isRtl }) => (
  <div className="wathiq-demo wathiq-catalog-demo" dir={isRtl ? 'rtl' : 'ltr'}>
    <div className="wathiq-demo-center">
      <h2>{t('demo_cat_title')}</h2>
    </div>
    <div className="wathiq-catalog-balance">
      <div className="wathiq-type-chip wathiq-type-chip-purple">
        <FlaskConical size={14} aria-hidden="true" />
        {t('demo_cat_role')}
      </div>
      <div className="wathiq-catalog-score">
        <span>{t('demo_cat_balance')}</span>
        <strong>
          965 <Star size={18} aria-hidden="true" />
        </strong>
      </div>
    </div>
  </div>
);

const CommunityDemo = ({ t, isRtl }) => (
  <div className="wathiq-demo wathiq-community-demo" dir={isRtl ? 'rtl' : 'ltr'}>
    <div className="wathiq-demo-center">
      <h2>{t('demo_com_title')}</h2>
      <p className="wathiq-demo-muted">{t('demo_com_subtitle')}</p>
    </div>
  </div>
);

export default function BentoFeaturesSection() {
  const { lang } = useLang();
  const t = (key) => landingTranslations[lang]?.[key] ?? landingTranslations.ar?.[key] ?? key;
  const isRtl = lang === 'ar';

  return (
    <section className="container wathiq-bento-section" dir={isRtl ? 'rtl' : 'ltr'}>
      <header className="wathiq-section-header">
        <h2 className="wathiq-section-title">
          {t('bento_title_1')}
          <span className="wathiq-section-gold">{t('bento_title_gold')}</span>
        </h2>
        <p className="wathiq-section-subtitle">{t('bento_subtitle')}</p>
      </header>

      <div className="wathiq-bento-grid">
        <div className="wathiq-bento-row wathiq-bento-row--truth">
          <article className="wathiq-bento-card wathiq-span-7" style={{ '--card-index': 0 }}>
            <div className="wathiq-card-heading">
              <div className="wathiq-card-icon wathiq-icon-gold">
                <Eye aria-hidden="true" />
              </div>
              <div className="wathiq-card-heading-copy">
                <div className="wathiq-card-eyebrow">
                  <Star size={12} aria-hidden="true" />
                  {t('card1_badge')}
                </div>
                <h3>{t('card1_title')}</h3>
              </div>
            </div>
            <p className="wathiq-bento-description">{t('card1_desc')}</p>
            <IngredientTruthDemo t={t} isRtl={isRtl} />
          </article>

          <article className="wathiq-bento-card wathiq-span-5" style={{ '--card-index': 1 }}>
            <div className="wathiq-card-heading">
              <div className="wathiq-card-icon wathiq-icon-mint">
                <Activity aria-hidden="true" />
              </div>
              <h3>{t('card2_title')}</h3>
            </div>
            <p className="wathiq-bento-description">{t('card2_desc')}</p>
            <DashboardAlertsDemo t={t} isRtl={isRtl} />
          </article>
        </div>

        <div className="wathiq-bento-row wathiq-bento-row--knowledge">
          <article className="wathiq-bento-card wathiq-span-5" style={{ '--card-index': 2 }}>
            <div className="wathiq-card-heading">
              <div className="wathiq-card-icon wathiq-icon-mint">
                <BookOpen aria-hidden="true" />
              </div>
              <h3>{t('card3_title')}</h3>
            </div>
            <p className="wathiq-bento-description">{t('card3_desc')}</p>
            <IngredientEncyclopediaDemo t={t} isRtl={isRtl} />
          </article>

          <article className="wathiq-bento-card wathiq-span-7" style={{ '--card-index': 3 }}>
            <div className="wathiq-card-heading">
              <div className="wathiq-card-icon wathiq-icon-mint">
                <Layers aria-hidden="true" />
              </div>
              <h3>{t('card4_title')}</h3>
            </div>
            <p className="wathiq-bento-description">{t('card4_desc')}</p>
            <RoutineManagerDemo t={t} isRtl={isRtl} />
          </article>
        </div>

        <div className="wathiq-bento-row wathiq-bento-row--community">
          <article className="wathiq-bento-card wathiq-span-8" style={{ '--card-index': 4 }}>
            <div className="wathiq-card-heading">
              <div className="wathiq-card-icon wathiq-icon-gold">
                <Award aria-hidden="true" />
              </div>
              <h3>{t('card5_title')}</h3>
            </div>
            <p className="wathiq-bento-description">{t('card5_desc')}</p>
            <CatalogBountyDemo t={t} isRtl={isRtl} />
          </article>

          <article className="wathiq-bento-card wathiq-span-4" style={{ '--card-index': 5 }}>
            <div className="wathiq-card-heading">
              <div className="wathiq-card-icon wathiq-icon-purple">
                <MessageSquare aria-hidden="true" />
              </div>
              <h3>{t('card6_title')}</h3>
            </div>
            <p className="wathiq-bento-description">{t('card6_desc')}</p>
            <CommunityDemo t={t} isRtl={isRtl} />
          </article>
        </div>
      </div>
    </section>
  );
}
