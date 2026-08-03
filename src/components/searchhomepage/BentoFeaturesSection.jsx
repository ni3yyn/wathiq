import React from 'react';
import { 
  CheckCircle2, Target, Droplets, Moon, Sun, FlaskConical, 
  Star, Eye, Activity, BookOpen, Layers, Award, MessageSquare 
} from 'lucide-react';
import { useLang } from '../../context/LangContext';

// Assuming you still need these landing translations
import arLanding from '../../data/translations/landing/ar';
import enLanding from '../../data/translations/landing/en';
import frLanding from '../../data/translations/landing/fr';

const landingTranslations = {
  en: enLanding,
  fr: frLanding,
  ar: arLanding
};

// ══════════════════════════════════════════════════════════════
// DEMO WIDGET COMPONENTS
// ══════════════════════════════════════════════════════════════
const IngredientTruthDemo = ({ t, isRtl }) => (
  <div className="demo-widget truth-widget" style={{ minWidth: '100%', direction: isRtl ? 'rtl' : 'ltr', padding: '16px', background: 'rgba(16, 185, 129, 0.03)', border: '1px solid rgba(16, 185, 129, 0.1)', [isRtl ? 'borderRight' : 'borderLeft']: '2px solid #10b981', borderRadius: '16px' }}>
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      <div className="live-ui-badge"><span className="pulse"></span> {t('demo_truth_badge')}</div>
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexDirection: isRtl ? 'row' : 'row-reverse' }}>
      <div style={{ border: '1px solid #10b981', padding: '8px 12px', borderRadius: '8px', textAlign: 'center' }}>
        <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#10b981' }}>{t('demo_truth_score')}</div>
        <div style={{ fontSize: '0.75rem', color: '#10b981' }}>{t('demo_truth_score_label')}</div>
      </div>
      <div style={{ textAlign: isRtl ? 'right' : 'left' }}>
        <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#fff' }}>{t('demo_truth_title')}</div>
        <div style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>{t('demo_truth_subtitle')}</div>
      </div>
    </div>
    <div style={{ borderRadius: '12px', overflow: 'hidden', marginBottom: '10px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={20} color="#10b981" />
          <div style={{ textAlign: isRtl ? 'right' : 'left' }}>
            <div style={{ fontWeight: 'bold', color: '#fff' }}>{t('demo_truth_claim_title')}</div>
            <div style={{ fontSize: '0.8rem', color: '#10b981' }}>{t('demo_truth_claim_status')}</div>
          </div>
        </div>
      </div>
      <div style={{ paddingBottom: '12px', fontSize: '0.85rem', color: '#cbd5e1', lineHeight: '1.6', textAlign: isRtl ? 'right' : 'left' }}>
        {t('demo_truth_claim_desc_1')}
        <div style={{ marginTop: '10px', color: '#10b981', fontWeight: 'bold' }}>{t('demo_truth_claim_active')}</div>
        <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '6px', borderRadius: '6px', marginTop: '4px', textAlign: 'center', color: '#34d399' }}>
          {t('demo_truth_claim_active_item')}
        </div>
      </div>
    </div>
  </div>
);

const DashboardAlertsDemo = ({ t, isRtl }) => (
  <div className="demo-widget routine-widget" style={{ minWidth: '100%', direction: isRtl ? 'rtl' : 'ltr', padding: '16px', background: 'rgba(16, 185, 129, 0.03)', border: '1px solid rgba(16, 185, 129, 0.1)', [isRtl ? 'borderRight' : 'borderLeft']: '2px solid #10b981', borderRadius: '16px' }}>
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      <div className="live-ui-badge"><span className="pulse"></span> {t('demo_dash_badge')}</div>
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexDirection: isRtl ? 'row' : 'row-reverse' }}>
      <span style={{ fontSize: '1.2rem', color: '#fff', fontWeight: 'bold' }}>{t('demo_dash_hello')}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>{t('demo_dash_tagline')}</span>
        <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '6px', borderRadius: '50%' }}>
          <Target size={16} color="#10b981" />
        </div>
      </div>
    </div>
    <div style={{ background: 'linear-gradient(to right, #ea580c, #f97316)', padding: '16px', borderRadius: '16px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexDirection: isRtl ? 'row' : 'row-reverse' }}>
      <div style={{ width: '40px', height: '40px', background: 'rgba(255,255,255,0.2)', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <Droplets color="#fff" size={24} />
      </div>
      <div style={{ textAlign: isRtl ? 'right' : 'left' }}>
        <h3 style={{ margin: 0, color: '#fff', fontSize: '1.1rem' }}>{t('demo_dash_alert_title')}</h3>
        <p style={{ margin: 0, color: 'rgba(255,255,255,0.8)', fontSize: '0.85rem' }}>{t('demo_dash_alert_desc')}</p>
      </div>
    </div>
  </div>
);

const RoutineManagerDemo = ({ t, isRtl }) => (
  <div className="demo-widget routine-app-ui" style={{ minWidth: '100%', direction: isRtl ? 'rtl' : 'ltr', padding: '0', background: 'transparent', border: 'none', color: '#fff' }}>
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      <div className="live-ui-badge"><span className="pulse"></span> {t('demo_routine_badge')}</div>
    </div>
    <div style={{ padding: '0 0 16px' }}>
      <div style={{ display: 'flex', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '16px', overflow: 'hidden', padding: '4px', flexDirection: isRtl ? 'row' : 'row-reverse' }}>
        <div style={{ flex: 1, color: '#cbd5e1', padding: '10px 0', fontSize: '0.9rem', textAlign: 'center', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px' }}>
          <Moon size={16} /> {t('demo_routine_tab_eve')}
        </div>
        <div style={{ flex: 1, background: '#10b981', color: '#14201d', padding: '10px 0', borderRadius: '12px', fontSize: '0.9rem', fontWeight: 'bold', textAlign: 'center', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px' }}>
          <Sun size={16} fill="#14201d" /> {t('demo_routine_tab_morn')}
        </div>
      </div>
    </div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ background: 'rgba(16, 185, 129, 0.03)', border: '1px solid rgba(16, 185, 129, 0.1)', [isRtl ? 'borderRight' : 'borderLeft']: '2px solid #10b981', borderRadius: '16px', padding: '16px' }}>
        <div style={{ display: 'flex', gap: '12px', flexDirection: isRtl ? 'row' : 'row-reverse' }}>
          <div style={{ width: '36px', height: '40px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: '900', color: '#10b981', fontSize: '1.2rem' }}>1</div>
          <div style={{ textAlign: isRtl ? 'right' : 'left' }}>
            <h3 style={{ margin: 0, color: '#fff', fontSize: '1.05rem', fontWeight: 'bold' }}>{t('demo_routine_step1')}</h3>
            <div style={{ color: '#cbd5e1', fontSize: '0.8rem', marginTop: '2px' }}>{t('demo_routine_step1_prod')}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const IngredientEncyclopediaDemo = ({ t, isRtl }) => (
  <div className="demo-widget routine-widget" style={{ minWidth: '100%', direction: isRtl ? 'rtl' : 'ltr', padding: '16px', background: 'rgba(16, 185, 129, 0.03)', border: '1px solid rgba(16, 185, 129, 0.1)', [isRtl ? 'borderRight' : 'borderLeft']: '2px solid #10b981', borderRadius: '16px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '20px', flexDirection: isRtl ? 'row' : 'row-reverse' }}>
      <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '4px 12px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '6px', color: '#10b981', fontSize: '0.85rem', fontWeight: 'bold' }}>
        <FlaskConical size={14} /> {t('demo_enc_badge_type')}
      </div>
      <div style={{ textAlign: isRtl ? 'left' : 'right' }}>
        <h2 style={{ margin: 0, color: '#fff', fontSize: '1.5rem' }}>{t('demo_enc_title')}</h2>
        <div style={{ color: '#cbd5e1', fontSize: '0.9rem' }}>{t('demo_enc_subtitle')}</div>
      </div>
    </div>
    <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '16px', marginBottom: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
        <div style={{ width: '3px', height: '16px', background: '#10b981' }}></div>
        <h3 style={{ margin: 0, fontSize: '1rem', color: '#fff' }}>{t('demo_enc_benefits')}</h3>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexDirection: isRtl ? 'row' : 'row-reverse' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#fff', width: '40px', textAlign: isRtl ? 'left' : 'right' }}>10/10</span>
          <div style={{ flex: 1, height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', transform: isRtl ? 'none' : 'scaleX(-1)' }}>
            <div style={{ width: '100%', height: '100%', background: '#10b981', borderRadius: '3px' }}></div>
          </div>
          <span style={{ fontSize: '0.85rem', color: '#cbd5e1', width: '100px', textAlign: isRtl ? 'right' : 'left' }}>{t('demo_enc_benefit_1')}</span>
        </div>
      </div>
    </div>
  </div>
);

const CatalogBountyDemo = ({ t, isRtl }) => (
  <div className="demo-widget personal-widget" style={{ minWidth: '100%', direction: isRtl ? 'rtl' : 'ltr', padding: '16px', background: 'transparent' }}>
    <div style={{ textAlign: 'center', marginBottom: '20px' }}>
      <h2 style={{ margin: 0, color: '#fff', fontSize: '1.4rem' }}>{t('demo_cat_title')}</h2>
    </div>
    <div style={{ background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(139, 92, 246, 0.05))', border: '1px solid rgba(139, 92, 246, 0.3)', padding: '16px', borderRadius: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexDirection: isRtl ? 'row' : 'row-reverse' }}>
        <div style={{ background: 'rgba(168, 85, 247, 0.2)', color: '#c084fc', padding: '6px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold' }}>
          <FlaskConical size={14} /> {t('demo_cat_role')}
        </div>
        <div style={{ textAlign: isRtl ? 'right' : 'left' }}>
          <div style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>{t('demo_cat_balance')}</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#fbbf24' }}>965 <Star fill="#fbbf24" size={20} /></div>
        </div>
      </div>
    </div>
  </div>
);

const CommunityDemo = ({ t, isRtl }) => (
  <div className="demo-widget truth-widget" style={{ minWidth: '100%', direction: isRtl ? 'rtl' : 'ltr', padding: '16px', background: 'rgba(16, 185, 129, 0.03)', border: '1px solid rgba(16, 185, 129, 0.1)', [isRtl ? 'borderRight' : 'borderLeft']: '2px solid #10b981', borderRadius: '16px' }}>
    <div style={{ textAlign: 'center', marginBottom: '15px' }}>
      <h2 style={{ margin: 0, color: '#fff', fontSize: '1.4rem' }}>{t('demo_com_title')}</h2>
      <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.85rem' }}>{t('demo_com_subtitle')}</p>
    </div>
  </div>
);


// ══════════════════════════════════════════════════════════════
// MAIN BENTO FEATURES SECTION
// ══════════════════════════════════════════════════════════════
export default function BentoFeaturesSection() {
  const { lang } = useLang();
  const t = (key) => landingTranslations[lang]?.[key] ?? landingTranslations['ar']?.[key] ?? key;
  const isRtl = lang === 'ar';

  return (
    <section className="container section-padding">
      <div className="section-header" style={{ direction: isRtl ? 'rtl' : 'ltr', textAlign: 'center' }}>
        <h2 className="section-title" style={{ color: '#fff' }}>
          {t('bento_title_1')}<span className="text-gold">{t('bento_title_gold')}</span>
        </h2>
        <p className="section-subtitle">{t('bento_subtitle')}</p>
      </div>

      <div className="bento-grid">
        {/* Feature Card 1: Marketing Claims */}
        <div className="bento-card col-span-7 animate-fade-in-up" style={{ direction: isRtl ? 'rtl' : 'ltr', textAlign: isRtl ? 'right' : 'left' }}>
          <div className="card-top" style={{ marginBottom: '15px', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div className="card-icon gold" style={{ boxShadow: '0 0 15px rgba(251, 191, 36, 0.3)' }}><Eye /></div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#fbbf24', fontSize: '0.75rem', fontWeight: 'bold', marginBottom: '4px' }}>
                  <Star size={12} fill="#fbbf24" /> {t('card1_badge')}
                </div>
                <h3 style={{ margin: 0, color: '#e2e8f0' }}>{t('card1_title')}</h3>
              </div>
            </div>
          </div>
          <p className="bento-desc">{t('card1_desc')}</p>
          <div className="demo-stage"><IngredientTruthDemo t={t} isRtl={isRtl} /></div>
        </div>

        {/* Feature Card 2: Environmental Alerts */}
        <div className="bento-card col-span-5 animate-fade-in-up delay-200" style={{ direction: isRtl ? 'rtl' : 'ltr', textAlign: isRtl ? 'right' : 'left' }}>
          <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '15px', marginBottom: '15px', flexWrap: 'nowrap' }}>
            <div className="card-icon mint" style={{ flexShrink: 0 }}><Activity /></div>
            <h3 style={{ margin: 0, color: '#e2e8f0' }}>{t('card2_title')}</h3>
          </div>
          <p className="bento-desc">{t('card2_desc')}</p>
          <DashboardAlertsDemo t={t} isRtl={isRtl} />
        </div>

        {/* Feature Card 3: Ingredient Encyclopedia */}
        <div className="bento-card col-span-5 animate-fade-in-up delay-200" style={{ direction: isRtl ? 'rtl' : 'ltr', textAlign: isRtl ? 'right' : 'left' }}>
          <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '15px', marginBottom: '15px', flexWrap: 'nowrap' }}>
            <div className="card-icon mint" style={{ flexShrink: 0 }}><BookOpen /></div>
            <h3 style={{ margin: 0, color: '#e2e8f0' }}>{t('card3_title')}</h3>
          </div>
          <p className="bento-desc">{t('card3_desc')}</p>
          <IngredientEncyclopediaDemo t={t} isRtl={isRtl} />
        </div>

        {/* Feature Card 4: Routine Manager */}
        <div className="bento-card col-span-7 animate-fade-in-up delay-300" style={{ direction: isRtl ? 'rtl' : 'ltr', textAlign: isRtl ? 'right' : 'left' }}>
          <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '15px', marginBottom: '15px', flexWrap: 'nowrap' }}>
            <div className="card-icon blue" style={{ flexShrink: 0 }}><Layers /></div>
            <h3 style={{ margin: 0, color: '#e2e8f0' }}>{t('card4_title')}</h3>
          </div>
          <p className="bento-desc">{t('card4_desc')}</p>
          <RoutineManagerDemo t={t} isRtl={isRtl} />
        </div>

        {/* Feature Card 5: Catalog Bounty */}
        <div className="bento-card col-span-8 animate-fade-in-up delay-300" style={{ direction: isRtl ? 'rtl' : 'ltr', textAlign: isRtl ? 'right' : 'left' }}>
          <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '15px', marginBottom: '15px', flexWrap: 'nowrap' }}>
            <div className="card-icon gold" style={{ flexShrink: 0 }}><Award /></div>
            <h3 style={{ margin: 0, color: '#e2e8f0' }}>{t('card5_title')}</h3>
          </div>
          <p className="bento-desc">{t('card5_desc')}</p>
          <CatalogBountyDemo t={t} isRtl={isRtl} />
        </div>

        {/* Feature Card 6: Community */}
        <div className="bento-card col-span-4 animate-fade-in-up delay-300" style={{ direction: isRtl ? 'rtl' : 'ltr', textAlign: isRtl ? 'right' : 'left' }}>
          <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '15px', marginBottom: '15px', flexWrap: 'nowrap' }}>
            <div className="card-icon purple" style={{ flexShrink: 0 }}><MessageSquare /></div>
            <h3 style={{ margin: 0, color: '#e2e8f0' }}>{t('card6_title')}</h3>
          </div>
          <p className="bento-desc">{t('card6_desc')}</p>
          <CommunityDemo t={t} isRtl={isRtl} />
        </div>
      </div>
    </section>
  );
}