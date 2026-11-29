export default function ShopSectionHeading({ eyebrow, title, description }) {
  return (
    <header className="shop-section-heading">
      {eyebrow && <p className="shop-eyebrow">{eyebrow}</p>}
      <h1 className="shop-page-title">{title}</h1>
      {description && <p className="shop-page-description">{description}</p>}
    </header>
  );
}
