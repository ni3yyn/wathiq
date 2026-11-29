import { collection, doc, onSnapshot, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { db } from '../../firebase';

export const SHOP_PRODUCTS_COLLECTION = 'shop_products';
export const SHOP_ORDERS_COLLECTION = 'shop_orders';

export const subscribeToShopProducts = (onProducts, onError) => {
  const productsQuery = query(collection(db, SHOP_PRODUCTS_COLLECTION), where('isActive', '==', true));
  return onSnapshot(
    productsQuery,
    (snapshot) => onProducts(snapshot.docs.map((productDoc) => ({ id: productDoc.id, ...productDoc.data() }))),
    onError
  );
};

const cleanText = (value, maxLength = 500) => String(value || '').trim().slice(0, maxLength);

export const createShopOrder = async ({ customer, items }) => {
  if (!Array.isArray(items) || items.length === 0) throw new Error('SHOP_CART_EMPTY');
  if (items.length > 25) throw new Error('SHOP_CART_LIMIT');

  const orderRef = doc(collection(db, SHOP_ORDERS_COLLECTION));
  const orderNumber = 'WT-' + orderRef.id.slice(0, 8).toUpperCase();
  const safeItems = items.map(({ product, quantity }) => {
    const safeQuantity = Math.max(1, Math.min(99, Math.floor(Number(quantity) || 1)));
    return {
      productId: cleanText(product.id, 128),
      name: cleanText(product.name, 160),
      brand: cleanText(product.brand, 100),
      sku: cleanText(product.sku, 80),
      imageUrl: cleanText(product.imageUrl, 1000),
      unitPrice: Number(product.price),
      quantity: safeQuantity,
      lineTotal: Number(product.price) * safeQuantity,
    };
  });
  const subtotalDzd = safeItems.reduce((sum, item) => sum + item.lineTotal, 0);
  if (!Number.isFinite(subtotalDzd) || subtotalDzd < 0) throw new Error('SHOP_ORDER_TOTAL_INVALID');

  await setDoc(orderRef, {
    orderNumber,
    status: 'awaiting_confirmation',
    source: 'wathiq_web_shop',
    currency: 'DZD',
    customer: {
      fullName: cleanText(customer.fullName, 120),
      phone: cleanText(customer.phone, 32),
      wilaya: cleanText(customer.wilaya, 80),
      commune: cleanText(customer.commune, 100),
      address: cleanText(customer.address, 500),
      deliveryMethod: customer.deliveryMethod === 'office' ? 'office' : 'home',
      notes: cleanText(customer.notes, 500),
    },
    items: safeItems,
    itemCount: safeItems.reduce((sum, item) => sum + item.quantity, 0),
    subtotalDzd,
    deliveryFeeDzd: null,
    totalDzd: null,
    deliveryCostStatus: 'to_be_confirmed',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return { id: orderRef.id, orderNumber, subtotal: subtotalDzd };
};
