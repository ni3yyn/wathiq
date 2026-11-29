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

      <style>{`
        .wathiq-global-footer-wrapper {
          /* Inherit the variables from the new homepage design system */
          --footer-ink: var(--ink, #14352b);
          --footer-muted: var(--ink-muted, #4f6d60);
          --footer-border: var(--section-border, rgba(20, 53, 43, 0.12));
          --footer-accent: var(--on-light-primary, #047857);
          
          font-family: "Thmanyah Sans", var(--font-main, sans-serif);
          color: var(--footer-ink);
          padding: 0 24px;
          margin-top: 4rem;
        }

        .wathiq-global-footer-wrapper .container {
          max-width: 1200px;
          margin: 0 auto;
        }

        .wathiq-footer-divider {
          height: 1px;
          background: var(--footer-border);
          width: 100%;
          margin-bottom: 3rem;
        }

        .footer-nav-grid {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 1.5fr;
          gap: 2rem;
          margin-bottom: 3rem;
        }

        @media (max-width: 900px) {
          .footer-nav-grid {
            grid-template-columns: 1fr 1fr;
          }
          .footer-nav-col.about-col {
            grid-column: 1 / -1;
            margin-bottom: 1rem;
          }
        }

        @media (max-width: 600px) {
          .footer-nav-grid {
            grid-template-columns: 1fr;
          }
        }

        .footer-nav-col {
          display: flex;
          flex-direction: column;
        }

        .footer-logo-title {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 1.25rem;
        }

        .footer-logo {
          height: 32px;
          width: auto;
        }

        .footer-title {
          /* Use the Serif font for the brand-defining title */
          font-family: "Thmanyah Serif Display", var(--heading-font, serif);
          font-weight: 700;
          font-size: 1.4rem;
          color: var(--footer-ink);
          font-synthesis: none;
          letter-spacing: -0.01em;
        }

        .footer-about-text {
          color: var(--footer-muted);
          font-size: 0.95rem;
          line-height: 1.6;
          margin: 0;
          max-width: 32ch;
        }

        .footer-col-title {
          /* Section headers use Sans to match the UI, but bold and dark */
          font-family: "Thmanyah Sans", var(--font-main, sans-serif);
          font-weight: 700;
          font-size: 1.05rem;
          color: var(--footer-ink);
          margin: 0 0 1.25rem 0;
        }

        .footer-links-list {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
        }

        .footer-links-list a {
          color: var(--footer-muted);
          text-decoration: none;
          font-size: 0.95rem;
          transition: color 0.2s ease, transform 0.2s ease;
          display: inline-block;
        }

        .footer-links-list a:hover {
          color: var(--footer-accent);
          transform: translateX(${isRtl ? '-4px' : '4px'});
        }

        .footer-contact-text {
          color: var(--footer-muted);
          font-size: 0.95rem;
          line-height: 1.6;
          margin: 0 0 0.75rem 0;
        }

        .footer-contact-email {
          margin: 0 0 1.5rem 0;
        }

        .email-link {
          color: var(--footer-accent);
          text-decoration: none;
          font-size: 0.95rem;
          font-weight: 500;
          transition: opacity 0.2s ease;
        }

        .email-link:hover {
          opacity: 0.8;
        }

        .footer-social-links {
          display: flex;
          gap: 1rem;
        }

        .social-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: var(--section-chip-bg, rgba(200, 240, 215, 0.25));
          color: var(--footer-ink);
          transition: background 0.2s ease, color 0.2s ease, transform 0.2s ease;
        }

        .social-icon:hover {
          background: var(--footer-accent);
          color: #fff;
          transform: translateY(-2px);
        }

        .footer-bottom-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 2rem 0;
          border-top: 1px solid var(--footer-border);
          color: var(--footer-muted);
          font-size: 0.85rem;
        }

        @media (max-width: 600px) {
          .footer-bottom-row {
            flex-direction: column;
            gap: 1rem;
            text-align: center;
          }
        }
      `}</style>
    </div>
  );
};

export default WathiqFooter;