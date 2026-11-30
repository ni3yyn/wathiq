import React from 'react';

export default function StatCard({ label, value, detail, tone = 'default' }) {
  return (
    <article className={'shop-admin-stat shop-admin-stat--' + tone}>
      <span className="shop-admin-stat-label">{label}</span>
      <strong>{value}</strong>
      {detail ? <small>{detail}</small> : null}
    </article>
  );
}
