import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram } from 'lucide-react';
import { useLang } from '../context/LangContext';
import wathiqLogo from '../assets/wathiq-logo.png';
import enLanding from '../data/translations/landing/en';
import frLanding from '../data/translations/landing/fr';
import arLanding from '../data/translations/landing/ar';

const landingTranslations = {
  ar: arLanding,
  fr: frLanding,
  en: enLanding
};

const WathiqFooter = () => {
  const { lang } = useLang();
  const t = (key) => landingTranslations[lang]?.[key] ?? landingTranslations['ar']?.[key] ?? key;
  const isRtl = lang === 'ar';

  const FB_PAGE_URL = "https://www.facebook.com/wathiqai";
  const INSTA_PAGE_URL = "https://www.instagram.com/wathiq.ai";

  return (
    <div className="wathiq-global-footer-wrapper" style={{ direction: isRtl ? 'rtl' : 'ltr' }}>
      <div className="container">
        <div className="wathiq-footer-divider" />
        <footer className="wathiq-footer-nav">
          <div className="footer-nav-grid">
            {/* Column 1: About & Credibility */}
            <div className="footer-nav-col about-col">
              <div className="footer-logo-title">
                <img src={wathiqLogo} alt="Wathiq" className="footer-logo" />
                <span className="footer-title">
                  {lang === 'ar' ? 'وثيق - محلل المكونات' : lang === 'fr' ? "Wathiq - Analyseur d'ingrédients" : 'Wathiq - Ingredient Analyst'}
                </span>
              </div>
              <p className="footer-about-text">{t('footer_col_about_desc')}</p>
            </div>

            {/* Column 2: Platform Links */}
            <div className="footer-nav-col">
              <h4 className="footer-col-title">{t('footer_col_platform')}</h4>
              <ul className="footer-links-list">
                <li>
                  <Link to="/blog">{t('footer_nav_blog')}</Link>
                </li>
                <li>
                  <Link to="/how-it-works">{t('footer_nav_hiw')}</Link>
                </li>
                <li>
                  <Link to="/research">{t('footer_nav_research')}</Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Legal & Trust */}
            <div className="footer-nav-col">
              <h4 className="footer-col-title">{t('footer_col_legal')}</h4>
              <ul className="footer-links-list">
                <li>
                  <Link to="/faq">{t('footer_nav_faq')}</Link>
                </li>
                <li>
                  <Link to="/privacy">{t('footer_nav_privacy')}</Link>
                </li>
                <li>
                  <Link to="/terms">{t('footer_nav_terms')}</Link>
                </li>
              </ul>
            </div>

            {/* Column 4: Contact & Social */}
            <div className="footer-nav-col">
              <h4 className="footer-col-title">{t('footer_col_connect')}</h4>
              <p className="footer-contact-text">{t('footer_col_about_org')}</p>
              <p className="footer-contact-email">
                <a href="mailto:ni3yyn@gmail.com" className="email-link">
                  ni3yyn@gmail.com
                </a>
              </p>
              <div className="footer-social-links">
                <a href={FB_PAGE_URL} target="_blank" rel="noreferrer" className="social-icon" aria-label="Facebook"><Facebook size={20} /></a>
                <a href={INSTA_PAGE_URL} target="_blank" rel="noreferrer" className="social-icon" aria-label="Instagram"><Instagram size={20} /></a>
              </div>
            </div>
          </div>

          <div className="footer-bottom-row">
            <span className="footer-author-text">{t('footer_author')}</span>
            <span className="footer-copyright-text">© {new Date().getFullYear()} {t('footer_copyright')}</span>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default WathiqFooter;
