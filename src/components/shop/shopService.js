import { supabase } from '../../supabaseClient';
import { mapShopProductFromSupabase } from './shopBackend';

export const SHOP_PRODUCTS_COLLECTION = 'shop_products';
export const SHOP_ORDERS_COLLECTION = 'shop_orders';

const cleanText = (value, maxLength = 500) => String(value ?? '').trim().slice(0, maxLength);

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
  let channel = null;

  const load = async () => {
    const products = await readSupabaseProducts();
    if (!disposed) onProducts(products);
  };

  const initialize = async () => {
    try {
      await load();
      if (disposed) return;

      channel = supabase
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
      if (!disposed) onError?.(error);
    }
  };

  initialize();

  return () => {
    disposed = true;
    if (channel) supabase.removeChannel(channel);
  };
};

export const createShopOrder = async ({ customer, items }) => {
  if (!Array.isArray(items) || items.length === 0) throw new Error('SHOP_CART_EMPTY');
  if (items.length > 25) throw new Error('SHOP_CART_LIMIT');

  const safeCustomer = {
    fullName: cleanText(customer?.fullName, 120),
    phone: cleanText(customer?.phone, 32),
    wilaya: cleanText(customer?.wilaya, 80),
    commune: cleanText(customer?.commune, 100),
    address: cleanText(customer?.address, 500),
    deliveryMethod: customer?.deliveryMethod === 'office' ? 'office' : 'home',
    notes: cleanText(customer?.notes, 500),
  };

  const safeItems = items.map(({ product, quantity }) => ({
    productId: cleanText(product?.id, 128),
    quantity: Math.max(1, Math.min(99, Math.floor(Number(quantity) || 1))),
  }));

  if (safeCustomer.fullName.length < 2
    || safeCustomer.phone.length < 8
    || safeCustomer.wilaya.length < 1
    || safeCustomer.commune.length < 1
    || (safeCustomer.deliveryMethod === 'home' && !safeCustomer.address)) {
    throw new Error('SHOP_CUSTOMER_VALIDATION_FAILED');
  }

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
