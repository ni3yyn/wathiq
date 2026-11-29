import React from 'react';
import { ArrowUpLeft, ArrowUpRight, Package, ShoppingBag, Sparkles, Clock3 } from 'lucide-react';
import StatCard from './StatCard';
import { formatAdminDate, formatAdminMoney, getOrderStatus, productName } from '../shopAdminUtils';

export default function AdminOverview({
  products, orders, stats, lang, copy, onViewProducts, onViewOrders, onSelectOrder,
}) {
  const Arrow = lang === 'ar' ? ArrowLeftIcon : ArrowUpRight;
  const recentOrders = orders.slice(0, 5);
  const recentProducts = products.slice(0, 4);

  return (
    <div className="shop-admin-overview">
      <div className="shop-admin-stats-grid">
        <StatCard label={copy.totalProducts} value={stats.products} detail={copy.liveProducts + ': ' + stats.activeProducts} icon={Package} tone="mint" />
        <StatCard label={copy.liveProducts} value={stats.activeProducts} detail={copy.products} icon={Sparkles} />
        <StatCard label={copy.totalOrders} value={stats.orders} detail={copy.orders} icon={ShoppingBag} tone="blue" />
        <StatCard label={copy.pendingOrders} value={stats.pendingOrders} detail={copy.awaiting_confirmation} icon={Clock3} tone="amber" />
      </div>

      <div className="shop-admin-overview-grid">
        <section className="shop-admin-panel shop-admin-overview-orders">
          <div className="shop-admin-panel-heading">
            <div><p className="shop-admin-kicker">{copy.orders}</p><h2>{copy.recentOrders}</h2></div>
            <button type="button" className="shop-admin-text-action" onClick={onViewOrders}>{copy.viewAll}<Arrow size={15} /></button>
          </div>
          {recentOrders.length ? (
            <div className="shop-admin-recent-list">
              {recentOrders.map((order) => (
                <button type="button" className="shop-admin-recent-order" key={order.id} onClick={() => onSelectOrder(order)}>
                  <span className="shop-admin-recent-order-icon"><ShoppingBag size={17} /></span>
                  <span className="shop-admin-recent-main">
                    <strong>{order.orderNumber || order.id.slice(0, 9).toUpperCase()}</strong>
                    <small>{order.customer?.fullName || '—'} · {formatAdminDate(order.createdAt, lang)}</small>
                  </span>
                  <span className="shop-admin-recent-side">
                    <strong>{formatAdminMoney(order.subtotalDzd, lang)}</strong>
                    <small className={'shop-admin-status shop-admin-status--' + getOrderStatus(order)}>{copy[getOrderStatus(order)]}</small>
                  </span>
                </button>
              ))}
            </div>
          ) : <div className="shop-admin-inline-empty"><ShoppingBag size={22} /><strong>{copy.noOrders}</strong><span>{copy.noOrdersHint}</span></div>}
        </section>

        <section className="shop-admin-panel shop-admin-overview-products">
          <div className="shop-admin-panel-heading">
            <div><p className="shop-admin-kicker">{copy.products}</p><h2>{copy.recentProducts}</h2></div>
            <button type="button" className="shop-admin-text-action" onClick={onViewProducts}>{copy.viewAll}<Arrow size={15} /></button>
          </div>
          {recentProducts.length ? (
            <div className="shop-admin-recent-products">
              {recentProducts.map((product) => (
                <div className="shop-admin-mini-product" key={product.id}>
                  <span className="shop-admin-mini-product-image">
                    {product.imageUrl ? <img src={product.imageUrl} alt="" loading="lazy" /> : <Package size={19} />}
                  </span>
                  <span className="shop-admin-mini-product-copy">
                    <strong>{productName(product, lang)}</strong>
                    <small>{product.brand || product.category || copy.products}</small>
                  </span>
                  <strong className="shop-admin-mini-product-price">{formatAdminMoney(product.price, lang)}</strong>
                </div>
              ))}
            </div>
          ) : <div className="shop-admin-inline-empty"><Package size={22} /><strong>{copy.noProducts}</strong><span>{copy.noProductsHint}</span></div>}
        </section>
      </div>
    </div>
  );
}

function ArrowLeftIcon(props) {
  return <ArrowUpLeft {...props} />;
}
