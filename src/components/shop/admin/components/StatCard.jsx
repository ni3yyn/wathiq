import React from 'react';

export default function StatCard({ label, value, detail, icon: Icon, tone = 'default' }) {
  return (
    <article className={'shop-admin-stat shop-admin-stat--' + tone}>
      <div className="shop-admin-stat-top">
        <span>{label}</span>
        {Icon ? <span className="shop-admin-stat-icon"><Icon size={18} strokeWidth={1.7} aria-hidden="true" /></span> : null}
      </div>
      <strong>{value}</strong>
      {detail ? <small>{detail}</small> : null}
    </article>
  );
}
