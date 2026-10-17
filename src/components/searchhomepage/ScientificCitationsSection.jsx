import React from 'react';
import { FlaskConical, ArrowUpRight } from 'lucide-react';
import './ScientificCitationsSection.css';

export default function ScientificCitationsSection({ t, isRtl }) {
  return (
    <section className="wathiq-citations-section" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="container">
        <div className="wathiq-citations-heading">
          <span className="wathiq-citations-mark"><FlaskConical size={21} aria-hidden="true" /></span>
          <div>
            <h2 className="wathiq-citations-title">{t('citations_title')}</h2>
            <p className="wathiq-citations-subtitle">{t('citations_sub')}</p>
          </div>
        </div>
        <ul className="wathiq-citations-list">
          <li>
            <div className="wathiq-citation-copy">
              <cite><a href="https://www.fda.gov/" target="_blank" rel="noopener noreferrer" className="wathiq-citation-link">FDA (U.S. Food and Drug Administration)</a></cite>
              <span className="wathiq-citation-desc"> {t('citation_fda_desc')}</span>
            </div>
            <ArrowUpRight className="wathiq-citation-arrow" size={17} aria-hidden="true" />
          </li>
          <li>
            <div className="wathiq-citation-copy">
              <cite><a href="https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32009R1223" target="_blank" rel="noopener noreferrer" className="wathiq-citation-link">European Commission (Regulation EC 1223/2009)</a></cite>
              <span className="wathiq-citation-desc"> {t('citation_ec_desc')}</span>
            </div>
            <ArrowUpRight className="wathiq-citation-arrow" size={17} aria-hidden="true" />
          </li>
          <li>
            <div className="wathiq-citation-copy">
              <cite><a href="https://pubmed.ncbi.nlm.nih.gov/" target="_blank" rel="noopener noreferrer" className="wathiq-citation-link">PubMed (National Institutes of Health)</a></cite>
              <span className="wathiq-citation-desc"> {t('citation_pubmed_desc')}</span>
            </div>
            <ArrowUpRight className="wathiq-citation-arrow" size={17} aria-hidden="true" />
          </li>
          <li>
            <div className="wathiq-citation-copy">
              <cite><a href="https://echa.europa.eu/" target="_blank" rel="noopener noreferrer" className="wathiq-citation-link">ECHA (European Chemicals Agency)</a></cite>
              <span className="wathiq-citation-desc"> {t('citation_echa_desc')}</span>
            </div>
            <ArrowUpRight className="wathiq-citation-arrow" size={17} aria-hidden="true" />
          </li>
        </ul>
      </div>
    </section>
  );
}
