import {
  collection, doc, onSnapshot, query, serverTimestamp, setDoc, where,
} from 'firebase/firestore';
import { db } from '../../firebase';
import { supabase } from '../../supabaseClient';
import { getShopMigrationStatus, mapShopProductFromSupabase } from './shopBackend';

export const SHOP_PRODUCTS_COLLECTION = 'shop_products';
export const SHOP_ORDERS_COLLECTION = 'shop_orders';

const legacyProductQuery = query(
  collection(db, SHOP_PRODUCTS_COLLECTION),
  where('isActive', '==', true)
);

const readSupabaseProducts = async () => {
  const { data, error } = await supabase
    .from('shop_products')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data || []).map(mapShopProductFromSupabase);
};

export const subscribeToShopProducts = (onProducts, onError) => {
  let disposed = false;
  let mode = null;
  let stopLegacy = null;
  let realtimeChannel = null;
  let migrationPoll = null;

  const stopRealtime = async () => {
    if (!realtimeChannel) return;
    const channel = realtimeChannel;
    realtimeChannel = null;
    await supabase.removeChannel(channel);
  };

  const connectLegacy = () => {
    if (disposed || mode === 'firestore') return;
    mode = 'firestore';
    stopLegacy = onSnapshot(
      legacyProductQuery,
      (snapshot) => onProducts(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))),
      (error) => onError?.(error)
    );

    migrationPoll = window.setInterval(async () => {
      try {
        if (await getShopMigrationStatus()) {
          window.clearInterval(migrationPoll);
          migrationPoll = null;
          stopLegacy?.();
          stopLegacy = null;
          await connectSupabase();
        }
      } catch (error) {
        // Firestore remains the safe read path until the migration gate confirms cutover.
        console.warn('[Wathiq Shop] Supabase migration status check failed:', error);
      }
    }, 12000);
  };

  const connectSupabase = async () => {
    if (disposed) return;
    mode = 'supabase';
    try {
      const load = async () => {
        const products = await readSupabaseProducts();
        if (!disposed && mode === 'supabase') onProducts(products);
      };
      await load();
      if (disposed || mode !== 'supabase') return;

      realtimeChannel = supabase
        .channel('wathiq-shop-products')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'shop_products' },
          () => load().catch((error) => onError?.(error))
        )
        .subscribe((status, error) => {
          if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
            onError?.(error || new Error('SHOP_REALTIME_UNAVAILABLE'));
          }
        });
    } catch (error) {
      if (!disposed) {
        console.warn('[Wathiq Shop] Supabase catalogue unavailable; keeping Firestore read path:', error);
        mode = null;
        connectLegacy();
      }
    }
  };

  const initialize = async () => {
    try {
      if (await getShopMigrationStatus()) await connectSupabase();
      else connectLegacy();
    } catch (error) {
      console.warn('[Wathiq Shop] Could not read migration state; keeping Firestore read path:', error);
      connectLegacy();
    }
  };

  initialize();

  return () => {
    disposed = true;
    if (migrationPoll) window.clearInterval(migrationPoll);
    stopLegacy?.();
    stopRealtime();
  };
};

const cleanText = (value, maxLength = 500) => String(value || '').trim().slice(0, maxLength);

const createLegacyShopOrder = async ({ customer, items }) => {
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

export const createShopOrder = async ({ customer, items }) => {
  if (!Array.isArray(items) || items.length === 0) throw new Error('SHOP_CART_EMPTY');
  if (items.length > 25) throw new Error('SHOP_CART_LIMIT');

  let isMigrated = false;
  try {
    isMigrated = await getShopMigrationStatus();
  } catch {
    throw new Error('SHOP_BACKEND_UNAVAILABLE');
  }

  if (!isMigrated) return createLegacyShopOrder({ customer, items });

  const safeCustomer = {
    fullName: cleanText(customer.fullName, 120),
    phone: cleanText(customer.phone, 32),
    wilaya: cleanText(customer.wilaya, 80),
    commune: cleanText(customer.commune, 100),
    address: cleanText(customer.address, 500),
    deliveryMethod: customer.deliveryMethod === 'office' ? 'office' : 'home',
    notes: cleanText(customer.notes, 500),
  };

  const safeItems = items.map(({ product, quantity }) => ({
    productId: cleanText(product.id, 128),
    quantity: Math.max(1, Math.min(99, Math.floor(Number(quantity) || 1))),
  }));

  const { data, error } = await supabase.rpc('place_shop_order', {
    p_customer: safeCustomer,
    p_items: safeItems,
  });

  if (error) {
    console.error('[Wathiq Shop] Supabase checkout failed:', error);
    throw new Error(error.message || 'SHOP_ORDER_CREATE_FAILED');
  }
  if (data?.error) throw new Error(String(data.error));
  if (!data?.id || !data?.orderNumber) throw new Error('SHOP_ORDER_CREATE_FAILED');

  return {
    id: data.id,
    orderNumber: data.orderNumber,
    subtotal: Number(data.subtotal) || 0,
  };
};
