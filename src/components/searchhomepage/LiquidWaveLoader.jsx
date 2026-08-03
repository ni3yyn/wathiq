import React from 'react';
import { FlaskConical } from 'lucide-react';
import './LiquidWaveLoader.css';

export default function LiquidWaveLoader({ t, loadingStages, stageIndex }) {
  return (
    <div className="analyzing-state-container animate-fade-in" role="status" aria-live="polite">
      <div className="liquid-circle-container">
        <div className="liquid-circle-bg" />
        
        <div className="liquid-mask">
          <div className="liquid-wave wave-back" />
          <div className="liquid-wave wave-middle" />
          <div className="liquid-wave wave-front" />

          <div className="liquid-bubble b1" />
          <div className="liquid-bubble b2" />
          <div className="liquid-bubble b3" />
          <div className="liquid-bubble b4" />
          <div className="liquid-bubble b5" />
        </div>

        <div className="liquid-icon-layer">
          <FlaskConical size={38} color="#f1f5f9" strokeWidth={2} aria-hidden="true" />
        </div>

        <div className="liquid-outer-ring" />
      </div>

      <div className="analyzing-text-block">
        <h3 className="analyzing-title">{t('demo_scan_analyzing')}</h3>
        <p className="analyzing-sub animate-fade-in" key={stageIndex}>
          {loadingStages[stageIndex]}
        </p>
      </div>
    </div>
  );
}