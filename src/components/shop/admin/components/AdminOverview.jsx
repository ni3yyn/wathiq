import React from 'react';
import {
  ArrowUpLeft, ArrowUpRight, Clock3, Package, Plus, ShoppingBag,
  Sparkles, TrendingUp, Truck,
} from 'lucide-react';
import StatCard from './StatCard';
import {
  formatAdminDate, formatAdminMoney, getOrderStatus, productName, ORDER_STATUSES,
} from '../shopAdminUtils';

export default function AdminOverview({
  products, orders, stats, inventory, lang, copy,
  onViewProducts, onViewOrders, onCreateProduct, onSelectOrder, onEditProduct,
}) {
  const Arrow = lang === 'ar' ? ArrowUpLeft : ArrowUpRight;
  const recentOrders = orders.slice(0, 5);
  const recentProducts = products.slice(0, 4);
  const inventoryAlerts = [...inventory.unavailable, ...inventory.lowStock].slice(0, 5);
  const orderPipeline = ORDER_STATUSES.map((status) => ({
    status,
    count: orders.filter((order) => getOrderStatus(order) === status).length,
  }));
  const maxPipelineCount = Math.max(1, ...orderPipeline.map((item) => item.count));

  return (
    <div className="shop-admin-overview">
      <section className="shop-admin-welcome">
        <div>
          <p className="shop-admin-kicker">{copy.overview}</p>
          <h2>{copy.welcome}</h2>
          <p>{copy.subtitle}</p>
        </div>
        <div className="shop-admin-quick-actions">
          <button type="button" className="shop-admin-primary-button" onClick={onCreateProduct}>
            <Plus size={16} aria-hidden="true" /><span>{copy.quickAddProduct}</span>
          </button>
          <button type="button" className="shop-admin-secondary-button" onClick={onViewOrders}>
            <ShoppingBag size={16} aria-hidden="true" /><span>{copy.reviewOrders}</span>
          </button>
        </div>
      </section>

      <div className="shop-admin-stats-grid">
        <StatCard label={copy.totalProducts} value={stats.products}
          detail={copy.liveProducts + ': ' + stats.activeProducts} icon={Package} tone="mint" />
        <StatCard label={copy.liveProducts} value={stats.activeProducts}
          detail={stats.products ? Math.round((stats.activeProducts / stats.products) * 100) + '% ' + copy.active : copy.products}
          icon={Sparkles} />
        <StatCard label={copy.totalOrders} value={stats.orders}
          detail={stats.pendingOrders + ' ' + copy.awaiting} icon={ShoppingBag} tone="blue" />
        <StatCard label={copy.pendingOrders} value={stats.pendingOrders}
          detail={stats.pendingOrders ? copy.attention : copy.noOrders} icon={Clock3} tone="amber" />
        <StatCard label={copy.orderSubtotal} value={formatAdminMoney(stats.orderSubtotal, lang)}
          detail={copy.notRevenue} icon={TrendingUp} tone="subtle" />
      </div>

      <div className="shop-admin-overview-grid shop-admin-overview-grid--primary">
        <section className="shop-admin-panel shop-admin-overview-orders">
          <div className="shop-admin-panel-heading">
            <div><p className="shop-admin-kicker">{copy.orders}</p><h2>{copy.recentOrders}</h2></div>
            <button type="button" className="shop-admin-text-action" onClick={onViewOrders}>
              {copy.viewAll}<Arrow size={15} aria-hidden="true" />
            </button>
          </div>
          {recentOrders.length ? (
            <div className="shop-admin-recent-list">
              {recentOrders.map((order) => (
                <button type="button" className={'shop-admin-recent-order' + (getOrderStatus(order) === 'awaiting_confirmation' ? ' is-priority' : '')}
                  key={order.id} onClick={() => onSelectOrder(order)}>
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

        <section className="shop-admin-panel shop-admin-pipeline-panel">
          <div className="shop-admin-panel-heading">
            <div><p className="shop-admin-kicker">{copy.orders}</p><h2>{copy.orderPipeline}</h2></div>
            <span className="shop-admin-panel-count">{stats.orders}</span>
          </div>
          <p className="shop-admin-panel-hint">{copy.pipelineHint}</p>
          <div className="shop-admin-pipeline">
            {orderPipeline.map(({ status, count }) => (
              <div className="shop-admin-pipeline-row" key={status}>
                <div className="shop-admin-pipeline-label">
                  <span>{copy[status]}</span><strong>{count}</strong>
                </div>
                <div className="shop-admin-pipeline-track" aria-label={copy[status] + ': ' + count}>
                  <span className={'shop-admin-pipeline-fill shop-admin-pipeline-fill--' + status}
                    style={{ width: (count / maxPipelineCount) * 100 + '%' }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="shop-admin-overview-grid shop-admin-overview-grid--secondary">
        <section className="shop-admin-panel shop-admin-inventory-panel">
          <div className="shop-admin-panel-heading">
            <div><p className="shop-admin-kicker">{copy.inventory}</p><h2>{copy.inventoryOverview}</h2></div>
            <span className={'shop-admin-panel-count' + (inventoryAlerts.length ? ' is-warning' : '')}>
              {inventory.unavailable.length + inventory.lowStock.length}
            </span>
          </div>
          {inventoryAlerts.length ? (
            <>
              <div className="shop-admin-inventory-summary">
                <span><strong>{inventory.unavailable.length}</strong>{copy.outOfStock}</span>
                <span><strong>{inventory.lowStock.length}</strong>{copy.lowStock}</span>
              </div>
              <div className="shop-admin-inventory-list">
                {inventoryAlerts.map((product) => {
                  const unavailable = product.inStock === false || (typeof product.stock === 'number' && product.stock <= 0);
                  return (
                    <button type="button" className="shop-admin-inventory-item" key={product.id}
                      onClick={() => onEditProduct(product)}>
                      <span className="shop-admin-inventory-product">
                        <span className="shop-admin-mini-product-image">
                          {product.imageUrl ? <img src={product.imageUrl} alt="" loading="lazy" /> : <Package size={18} />}
                        </span>
                        <span><strong>{productName(product, lang)}</strong><small>{product.brand || product.category || copy.products}</small></span>
                      </span>
                      <span className={'shop-admin-inventory-quantity' + (unavailable ? ' is-empty' : '')}>
                        {unavailable ? copy.outOfStock : String(product.stock) + ' ' + copy.stock.toLocaleLowerCase()}
                      </span>
                      <Arrow size={15} aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
              <button type="button" className="shop-admin-text-action" onClick={onViewProducts}>
                {copy.viewAll}<Arrow size={15} aria-hidden="true" />
              </button>
            </>
          ) : (
            <div className="shop-admin-inventory-healthy">
              <span><Truck size={20} aria-hidden="true" /></span>
              <strong>{copy.stockHealthy}</strong>
              <small>{copy.noLowStock}</small>
            </div>
          )}
        </section>

        <section className="shop-admin-panel shop-admin-overview-products">
          <div className="shop-admin-panel-heading">
            <div><p className="shop-admin-kicker">{copy.products}</p><h2>{copy.recentProducts}</h2></div>
            <button type="button" className="shop-admin-text-action" onClick={onViewProducts}>
              {copy.viewAll}<Arrow size={15} aria-hidden="true" />
            </button>
          </div>
          {recentProducts.length ? (
            <div className="shop-admin-recent-products">
              {recentProducts.map((product) => (
                <button type="button" className="shop-admin-mini-product" key={product.id}
                  onClick={() => onEditProduct(product)}>
                  <span className="shop-admin-mini-product-image">
                    {product.imageUrl ? <img src={product.imageUrl} alt="" loading="lazy" /> : <Package size={19} />}
                  </span>
                  <span className="shop-admin-mini-product-copy">
                    <strong>{productName(product, lang)}</strong>
                    <small>{product.brand || product.category || copy.products}</small>
                  </span>
                  <strong className="shop-admin-mini-product-price">{formatAdminMoney(product.price, lang)}</strong>
                </button>
              ))}
            </div>
          ) : <div className="shop-admin-inline-empty"><Package size={22} /><strong>{copy.noProducts}</strong><span>{copy.noProductsHint}</span></div>}
        </section>
      </div>
    </div>
  );
}
