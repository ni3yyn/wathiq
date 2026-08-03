import React from 'react';
import { FlaskConical } from 'lucide-react';
import { useLang } from '../../context/LangContext';
import './ScientificCitationsSection.css';

export default function ScientificCitationsSection({ t, isRtl }) {
  return (
    <section className="landing-citations-section" style={{ direction: isRtl ? 'rtl' : 'ltr' }}>
      <div className="container">
        <div className="citations-header">
          <FlaskConical className="citations-icon" size={24} style={{ color: 'var(--primary)' }} />
          <h3 className="citations-title-text">{t('citations_title')}</h3>
        </div>
        <p className="citations-subtitle">{t('citations_sub')}</p>
        <ul className="citations-list">
          <li>
            <cite>
              <a href="https://www.fda.gov/" target="_blank" rel="noopener noreferrer" className="citation-link">
                FDA (U.S. Food and Drug Administration)
              </a>
            </cite>
            <span className="citation-desc"> {t('citation_fda_desc')}</span>
          </li>
          <li>
            <cite>
              <a href="https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32009R1223" target="_blank" rel="noopener noreferrer" className="citation-link">
                European Commission (Regulation EC 1223/2009)
              </a>
            </cite>
            <span className="citation-desc"> {t('citation_ec_desc')}</span>
          </li>
          <li>
            <cite>
              <a href="https://pubmed.ncbi.nlm.nih.gov/" target="_blank" rel="noopener noreferrer" className="citation-link">
                PubMed (National Institutes of Health)
              </a>
            </cite>
            <span className="citation-desc"> {t('citation_pubmed_desc')}</span>
          </li>
          <li>
            <cite>
              <a href="https://echa.europa.eu/" target="_blank" rel="noopener noreferrer" className="citation-link">
                ECHA (European Chemicals Agency)
              </a>
            </cite>
            <span className="citation-desc"> {t('citation_echa_desc')}</span>
          </li>
        </ul>
      </div>
    </section>
  );
}