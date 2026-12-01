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

let shopProductChannelSequence = 0;

export const subscribeToShopProducts = (onProducts, onError) => {
  let disposed = false;
  let channel = null;
  let channelRetryTimer = null;
  let snapshotRetryTimer = null;
  let channelRetryAttempt = 0;
  let snapshotRetryAttempt = 0;
  let snapshotInFlight = false;
  let snapshotQueued = false;
  let hasLoadedSnapshot = false;
  let isSubscribed = false;

  const clearChannelRetry = () => {
    if (channelRetryTimer !== null) {
      window.clearTimeout(channelRetryTimer);
      channelRetryTimer = null;
    }
  };

  const clearSnapshotRetry = () => {
    if (snapshotRetryTimer !== null) {
      window.clearTimeout(snapshotRetryTimer);
      snapshotRetryTimer = null;
    }
  };

  function scheduleSnapshotRetry() {
    if (disposed || snapshotRetryTimer !== null) return;
    const delay = Math.min(60_000, 3_000 * (2 ** Math.min(snapshotRetryAttempt, 4)));
    snapshotRetryAttempt += 1;
    snapshotRetryTimer = window.setTimeout(() => {
      snapshotRetryTimer = null;
      void loadSnapshot();
    }, delay);
  }

  async function loadSnapshot() {
    if (disposed) return;
    if (snapshotInFlight) {
      snapshotQueued = true;
      return;
    }

    snapshotInFlight = true;
    try {
      const products = await readSupabaseProducts();
      if (disposed) return;

      hasLoadedSnapshot = true;
      snapshotRetryAttempt = 0;
      clearSnapshotRetry();
      onProducts(products);
    } catch (error) {
      console.warn('[Wathiq Shop] Product snapshot refresh failed:', error);
      // A transient refresh failure must not replace a usable catalog with an error screen.
      if (!hasLoadedSnapshot) onError?.(error);
      scheduleSnapshotRetry();
    } finally {
      snapshotInFlight = false;
      if (snapshotQueued && !disposed) {
        snapshotQueued = false;
        void loadSnapshot();
      }
    }
  }

  function scheduleChannelRetry(failedChannel, status, error) {
    isSubscribed = false;
    console.warn('[Wathiq Shop] Product realtime status:', status, error || null);
    if (disposed || channelRetryTimer !== null) return;

    // Give supabase-js its built-in reconnect window first; replace the channel only
    // when it has not recovered, avoiding rapid duplicate joins during a network flap.
    const delay = Math.min(30_000, 5_000 * (2 ** Math.min(channelRetryAttempt, 3)));
    channelRetryAttempt += 1;
    channelRetryTimer = window.setTimeout(async () => {
      channelRetryTimer = null;
      if (disposed || channel !== failedChannel) return;

      channel = null;
      try {
        await supabase.removeChannel(failedChannel);
      } catch (removeError) {
        console.warn('[Wathiq Shop] Stale realtime channel cleanup failed:', removeError);
      }
      if (disposed) return;

      // Reconcile from the database before listening again, so changes missed while
      // offline are recovered even though Realtime is only a notification signal.
      await loadSnapshot();
      connect();
    }, delay);
  }

  function connect() {
    if (disposed) return;
    const nextChannel = supabase
      .channel(`wathiq-shop-products:${++shopProductChannelSequence}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'shop_products' },
        () => { void loadSnapshot(); }
      );

    channel = nextChannel;
    nextChannel.subscribe((status, error) => {
      if (disposed || channel !== nextChannel) return;

      if (status === 'SUBSCRIBED') {
        isSubscribed = true;
        channelRetryAttempt = 0;
        clearChannelRetry();
        void loadSnapshot();
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
        scheduleChannelRetry(nextChannel, status, error);
      }
    });
  }

  const handleVisibilityChange = () => {
    if (document.visibilityState !== 'visible') return;
    void loadSnapshot();
    if (!isSubscribed && channel) scheduleChannelRetry(channel, 'VISIBLE_AGAIN');
  };

  const handleOnline = () => {
    void loadSnapshot();
    if (!isSubscribed && channel) {
      clearChannelRetry();
      channelRetryAttempt = 0;
      scheduleChannelRetry(channel, 'NETWORK_RESTORED');
    }
  };

  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('online', handleOnline);

  // Subscribe before the first read so changes committed during the initial query
  // are not lost between the snapshot and channel join.
  connect();
  void loadSnapshot();

  return () => {
    disposed = true;
    clearChannelRetry();
    clearSnapshotRetry();
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    window.removeEventListener('online', handleOnline);
    const activeChannel = channel;
    channel = null;
    if (activeChannel) {
      void supabase.removeChannel(activeChannel).catch((error) => {
        console.warn('[Wathiq Shop] Realtime channel cleanup failed:', error);
      });
    }
  };
};

export const createShopOrder = async ({ customer, items }) => {
  if (!Array.isArray(items) || items.length === 0) throw new Error('SHOP_CART_EMPTY');
  if (items.length > 25) throw new Error('SHOP_CART_LIMIT');

  const deliveryFeeDzd = customer?.deliveryFeeDzd == null ? null : Number(customer.deliveryFeeDzd);
  if (deliveryFeeDzd !== null && (!Number.isInteger(deliveryFeeDzd) || deliveryFeeDzd < 0)) {
    throw new Error('SHOP_CUSTOMER_DELIVERY_FEE_INVALID');
  }

  const safeCustomer = {
    fullName: cleanText(customer?.fullName, 120),
    phone: cleanText(customer?.phone, 32),
    wilaya: cleanText(customer?.wilaya, 80),
    commune: cleanText(customer?.commune, 100),
    address: cleanText(customer?.address, 500),
    deliveryMethod: customer?.deliveryMethod === 'office' ? 'office' : 'home',
    deliveryFeeDzd,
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
    totalDzd: data.total == null ? null : Number(data.total),
  };
};
