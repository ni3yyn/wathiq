import {
  addDoc, collection, deleteDoc, doc, getDocs, onSnapshot, serverTimestamp, updateDoc,
} from 'firebase/firestore';
import { getDownloadURL, ref } from 'firebase/storage';
import { auth, db, storage } from '../../../firebase';
import { supabase } from '../../../supabaseClient';
import { getShopMigrationStatus, mapShopProductFromSupabase } from '../shopBackend';
import { ORDER_STATUSES } from './shopAdminUtils';
import { getShopProductType, resolveShopProductType } from '../shopCatalog';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_LEGACY_IMAGE_BYTES = 15 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const CLOUDINARY_SIGNING_URL = String(import.meta.env.VITE_CLOUDINARY_SIGNING_URL || '').trim().replace(/\/+$/, '');
const SHOP_ADMIN_EMAIL = 'ni3yyn@gmail.com';

const callCloudinarySigner = async (path, body = {}) => {
  if (!CLOUDINARY_SIGNING_URL) throw new Error('SHOP_CLOUDINARY_NOT_CONFIGURED');
  const user = auth.currentUser;
  if (!user) throw new Error('SHOP_CLOUDINARY_AUTH_REQUIRED');

  const token = await user.getIdToken();
  let response;
  try {
    response = await fetch(CLOUDINARY_SIGNING_URL + '/' + path, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + token,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('SHOP_CLOUDINARY_SIGN_FAILED');
  }

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error('SHOP_CLOUDINARY_AUTH_REQUIRED');
    }
    throw new Error('SHOP_CLOUDINARY_SIGN_FAILED');
  }
  return result;
};

const uploadCloudinaryImage = async (file) => {
  const signed = await callCloudinarySigner('sign');
  if (!signed.cloudName || !signed.apiKey || !signed.signature || !signed.timestamp || !signed.params) {
    throw new Error('SHOP_CLOUDINARY_SIGN_FAILED');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', signed.apiKey);
  formData.append('signature', signed.signature);
  Object.entries(signed.params).forEach(([key, value]) => {
    formData.append(key, String(value));
  });

  let response;
  try {
    response = await fetch(
      'https://api.cloudinary.com/v1_1/' + encodeURIComponent(signed.cloudName) + '/image/upload',
      { method: 'POST', body: formData }
    );
  } catch {
    throw new Error('SHOP_CLOUDINARY_UPLOAD_FAILED');
  }

  const uploaded = await response.json().catch(() => ({}));
  if (!response.ok || !uploaded.secure_url || !uploaded.public_id) {
    throw new Error('SHOP_CLOUDINARY_UPLOAD_FAILED');
  }

  return {
    imageUrl: uploaded.secure_url,
    imagePublicId: uploaded.public_id,
    imageProvider: 'cloudinary',
    imagePath: '',
  };
};

const cleanupFailedUpload = async (image) => {
  if (!image?.imagePublicId) return;
  try {
    await callCloudinarySigner('delete', { publicId: image.imagePublicId });
  } catch (error) {
    console.warn('[Wathiq Shop Admin] Failed upload cleanup skipped:', error);
  }
};

const isCloudinaryUrl = (value) => {
  try {
    const url = new URL(String(value || ''));
    return url.protocol === 'https:' && url.hostname === 'res.cloudinary.com'
      && url.pathname.includes('/image/upload/');
  } catch {
    return false;
  }
};

const normalizeProductPayload = (payload) => {
  const price = Number(payload.price);
  if (!Number.isFinite(price) || price < 0) throw new Error('SHOP_ADMIN_INVALID_PRICE');

  const stock = payload.stock === '' || payload.stock === null || payload.stock === undefined
    ? null
    : Number(payload.stock);
  if (stock !== null && (!Number.isInteger(stock) || stock < 0)) {
    throw new Error('SHOP_ADMIN_INVALID_STOCK');
  }

  const compareAtPrice = payload.compareAtPrice === '' || payload.compareAtPrice == null
    ? null
    : Number(payload.compareAtPrice);
  if (compareAtPrice !== null && (!Number.isFinite(compareAtPrice) || compareAtPrice < 0)) {
    throw new Error('SHOP_ADMIN_INVALID_COMPARE_PRICE');
  }

  const productType = getShopProductType(resolveShopProductType(payload.category));

  return {
    name: {
      ar: String(payload.name?.ar || '').trim().slice(0, 160),
      fr: String(payload.name?.fr || '').trim().slice(0, 160),
      en: String(payload.name?.en || '').trim().slice(0, 160),
    },
    description: {
      ar: String(payload.description?.ar || '').trim().slice(0, 1200),
      fr: String(payload.description?.fr || '').trim().slice(0, 1200),
      en: String(payload.description?.en || '').trim().slice(0, 1200),
    },
    category: productType.id,
    categoryLabel: productType.label,
    brand: String(payload.brand || '').trim().slice(0, 100),
    price,
    compareAtPrice,
    currency: 'DZD',
    imageUrl: String(payload.imageUrl || '').trim(),
    imagePath: String(payload.imagePath || '').trim(),
    imageProvider: String(payload.imageProvider || (payload.imageUrl ? 'external' : '')).trim(),
    imagePublicId: String(payload.imagePublicId || '').trim(),
    sku: String(payload.sku || '').trim().slice(0, 80),
    stock,
    inStock: payload.inStock === true && (stock === null || stock > 0),
    featured: payload.featured === true,
    sortOrder: Number.isFinite(Number(payload.sortOrder)) ? Number(payload.sortOrder) : 1000,
    isActive: payload.isActive === true,
    updatedAt: serverTimestamp(),
    updatedBy: auth.currentUser?.uid || null,
  };
};

const toSupabaseProduct = (data) => ({
  name: data.name,
  description: data.description,
  category: data.category,
  category_label: data.categoryLabel,
  brand: data.brand,
  price: data.price,
  compare_at_price: data.compareAtPrice,
  currency: 'DZD',
  image_url: data.imageUrl || null,
  image_provider: data.imageUrl ? data.imageProvider : null,
  image_public_id: data.imageUrl ? data.imagePublicId : null,
  sku: data.sku || null,
  stock: data.stock,
  in_stock: data.inStock,
  featured: data.featured,
  sort_order: data.sortOrder,
  is_active: data.isActive,
  updated_by: auth.currentUser?.uid || null,
});

const toUiOrder = (row, itemRows) => {
  const customer = row.customer && typeof row.customer === 'object' ? row.customer : {};
  return {
    id: row.id,
    orderNumber: row.order_number,
    status: row.status,
    source: row.source,
    currency: row.currency,
    customer: {
      ...customer,
      fullName: customer.fullName || row.customer_name,
      phone: customer.phone || row.customer_phone,
      wilaya: customer.wilaya || row.wilaya,
      commune: customer.commune || row.commune,
      address: customer.address || row.address,
      deliveryMethod: customer.deliveryMethod || row.delivery_method,
      notes: customer.notes || row.customer_notes,
    },
    items: itemRows.map((item) => ({
      id: item.id,
      productId: item.product_id || item.id,
      name: item.product_name,
      brand: item.brand,
      sku: item.sku,
      imageUrl: item.image_url,
      unitPrice: Number(item.unit_price) || 0,
      quantity: Number(item.quantity) || 1,
      lineTotal: Number(item.line_total) || 0,
    })),
    itemCount: Number(row.item_count) || 0,
    subtotalDzd: Number(row.subtotal_dzd) || 0,
    deliveryFeeDzd: row.delivery_fee_dzd == null ? null : Number(row.delivery_fee_dzd),
    totalDzd: row.total_dzd == null ? null : Number(row.total_dzd),
    deliveryCostStatus: row.delivery_cost_status,
    adminNote: row.admin_note || '',
    statusUpdatedAt: row.status_updated_at,
    statusUpdatedBy: row.status_updated_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

export const subscribeToShopAdminData = (onData, onError) => {
  let disposed = false;
  let mode = null;
  let stopProducts = null;
  let stopOrders = null;
  let realtimeChannel = null;
  let migrationPoll = null;

  const emit = (products, orders, loading, error, isSupabaseMigrated) => {
    if (disposed) return;
    onData({ products, orders, loading, error, isSupabaseMigrated });
  };

  const stopLegacy = () => {
    stopProducts?.();
    stopOrders?.();
    stopProducts = null;
    stopOrders = null;
    if (migrationPoll) window.clearInterval(migrationPoll);
    migrationPoll = null;
  };

  const stopRealtime = async () => {
    if (!realtimeChannel) return;
    const channel = realtimeChannel;
    realtimeChannel = null;
    await supabase.removeChannel(channel);
  };

  const connectLegacy = () => {
    if (disposed || mode === 'firestore') return;
    mode = 'firestore';
    let products = [];
    let orders = [];
    let productsLoaded = false;
    let ordersLoaded = false;
    let failed = false;
    let subscriptionError = null;

    const emitCurrent = () => emit(
      products, orders, !failed && !(productsLoaded && ordersLoaded),
      subscriptionError, false
    );

    const handleError = (error) => {
      failed = true;
      subscriptionError = error;
      emitCurrent();
      onError?.(error);
    };

    stopProducts = onSnapshot(collection(db, 'shop_products'), (snapshot) => {
      products = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
      productsLoaded = true;
      emitCurrent();
    }, handleError);

    stopOrders = onSnapshot(collection(db, 'shop_orders'), (snapshot) => {
      orders = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
      ordersLoaded = true;
      emitCurrent();
    }, handleError);

    migrationPoll = window.setInterval(async () => {
      try {
        if (await getShopMigrationStatus()) {
          stopLegacy();
          mode = null;
          await connectSupabase();
        }
      } catch (error) {
        console.warn('[Wathiq Shop Admin] Migration-state polling failed:', error);
      }
    }, 12000);
  };

  const connectSupabase = async () => {
    if (disposed || mode === 'supabase') return;
    mode = 'supabase';

    const load = async () => {
      const [productsResult, ordersResult, itemsResult] = await Promise.all([
        supabase.from('shop_products').select('*').order('created_at', { ascending: false }),
        supabase.from('shop_orders').select('*').order('created_at', { ascending: false }),
        supabase.from('shop_order_items').select('*').order('created_at', { ascending: true }),
      ]);
      const error = productsResult.error || ordersResult.error || itemsResult.error;
      if (error) throw error;

      const itemsByOrder = new Map();
      (itemsResult.data || []).forEach((item) => {
        const group = itemsByOrder.get(item.order_id) || [];
        group.push(item);
        itemsByOrder.set(item.order_id, group);
      });

      const orders = (ordersResult.data || []).map((order) =>
        toUiOrder(order, itemsByOrder.get(order.id) || [])
      );
      emit(
        (productsResult.data || []).map(mapShopProductFromSupabase),
        orders,
        false,
        null,
        true
      );
    };

    try {
      await load();
      if (disposed || mode !== 'supabase') return;
      realtimeChannel = supabase
        .channel('wathiq-shop-admin')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'shop_products' },
          () => load().catch((error) => { onError?.(error); })
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'shop_orders' },
          () => load().catch((error) => { onError?.(error); })
        )
        .subscribe((status, error) => {
          if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') onError?.(error || new Error('SHOP_REALTIME_UNAVAILABLE'));
        });
    } catch (error) {
      mode = null;
      emit([], [], false, error, true);
      onError?.(error);
    }
  };

  const initialize = async () => {
    emit([], [], true, null, false);
    try {
      if (await getShopMigrationStatus()) await connectSupabase();
      else connectLegacy();
    } catch (error) {
      console.warn('[Wathiq Shop Admin] Supabase migration status unavailable; using Firestore:', error);
      connectLegacy();
    }
  };

  initialize();

  return () => {
    disposed = true;
    stopLegacy();
    stopRealtime();
  };
};

const requireShopAdmin = async () => {
  const user = auth.currentUser;
  if (!user || String(user.email || '').toLowerCase() !== SHOP_ADMIN_EMAIL) {
    throw new Error('SHOP_ADMIN_REQUIRED');
  }
  const token = await user.getIdTokenResult(true);
  if (token.claims?.role !== 'authenticated') {
    throw new Error('SHOP_SUPABASE_AUTH_CLAIM_MISSING');
  }
  return user;
};

export const saveShopProduct = async ({ productId, payload, imageFile }) => {
  const isMigrated = await getShopMigrationStatus();
  const data = normalizeProductPayload(payload);
  if (!data.name.ar && !data.name.en && !data.name.fr) throw new Error('SHOP_ADMIN_NAME_REQUIRED');

  if (data.imageUrl && !/^https:\/\//i.test(data.imageUrl)) {
    throw new Error('SHOP_ADMIN_INVALID_IMAGE_URL');
  }

  let uploadedImage = null;
  if (imageFile) {
    if (!ALLOWED_IMAGE_TYPES.has(imageFile.type)) throw new Error('SHOP_ADMIN_INVALID_IMAGE_TYPE');
    if (imageFile.size > MAX_IMAGE_BYTES) throw new Error('SHOP_ADMIN_IMAGE_TOO_LARGE');
    uploadedImage = await uploadCloudinaryImage(imageFile);
    Object.assign(data, uploadedImage);
  }

  if (isMigrated && data.imageUrl && (!isCloudinaryUrl(data.imageUrl)
    || data.imageProvider !== 'cloudinary' || !data.imagePublicId)) {
    throw new Error('SHOP_CLOUDINARY_IMAGE_REQUIRED');
  }

  try {
    if (isMigrated) {
      const user = await requireShopAdmin();
      const row = { ...toSupabaseProduct(data), updated_by: user.uid };
      let result;
      if (productId) {
        result = await supabase.from('shop_products').update(row).eq('id', productId);
      } else {
        result = await supabase.from('shop_products').insert(row).select('id').single();
      }
      if (result.error) throw result.error;
      return productId || result.data?.id || true;
    }

    if (productId) {
      await updateDoc(doc(db, 'shop_products', productId), data);
    } else {
      await addDoc(collection(db, 'shop_products'), {
        ...data,
        createdAt: serverTimestamp(),
      });
    }
    return productId || true;
  } catch (error) {
    if (uploadedImage) await cleanupFailedUpload(uploadedImage);
    throw error;
  }
};

export const setShopProductActive = async (productId, isActive) => {
  if (await getShopMigrationStatus()) {
    const user = await requireShopAdmin();
    const { error } = await supabase.from('shop_products').update({
      is_active: isActive === true,
      updated_by: user.uid,
    }).eq('id', productId);
    if (error) throw error;
    return;
  }

  await updateDoc(doc(db, 'shop_products', productId), {
    isActive: isActive === true,
    updatedAt: serverTimestamp(),
    updatedBy: auth.currentUser?.email || null,
  });
};

export const deleteShopProduct = async (product) => {
  if (await getShopMigrationStatus()) {
    await requireShopAdmin();
    const { error } = await supabase.from('shop_products').delete().eq('id', product.id);
    if (error) throw error;
    // Product image assets are retained because historical order snapshots may use their URLs.
    return;
  }

  await deleteDoc(doc(db, 'shop_products', product.id));
  // Legacy Firebase Storage / Cloudinary assets are intentionally retained during migration.
};

export const updateShopOrder = async ({ orderId, status, deliveryFeeDzd, subtotalDzd }) => {
  if (!ORDER_STATUSES.includes(status)) throw new Error('SHOP_ADMIN_INVALID_ORDER_STATUS');

  const fee = deliveryFeeDzd === '' || deliveryFeeDzd === null || deliveryFeeDzd === undefined
    ? null
    : Number(deliveryFeeDzd);
  if (fee !== null && (!Number.isFinite(fee) || fee < 0)) throw new Error('SHOP_ADMIN_INVALID_DELIVERY_FEE');

  const subtotal = Number(subtotalDzd);
  const normalizedSubtotal = Number.isFinite(subtotal) && subtotal >= 0 ? subtotal : null;

  if (await getShopMigrationStatus()) {
    const user = await requireShopAdmin();
    const { error } = await supabase.from('shop_orders').update({
      status,
      delivery_fee_dzd: fee,
      total_dzd: fee === null || normalizedSubtotal === null ? null : normalizedSubtotal + fee,
      delivery_cost_status: fee === null ? 'to_be_confirmed' : 'confirmed',
      status_updated_at: new Date().toISOString(),
      status_updated_by: user.uid,
    }).eq('id', orderId);
    if (error) throw error;
    return;
  }

  await updateDoc(doc(db, 'shop_orders', orderId), {
    status,
    deliveryFeeDzd: fee,
    totalDzd: fee === null || normalizedSubtotal === null ? null : normalizedSubtotal + fee,
    deliveryCostStatus: fee === null ? 'to_be_confirmed' : 'confirmed',
    updatedAt: serverTimestamp(),
    statusUpdatedAt: serverTimestamp(),
    statusUpdatedBy: auth.currentUser?.email || null,
  });
};

const numeric = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const parsed = typeof value === 'string'
    ? Number(value.replace(/[\s,٬]/g, ''))
    : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const timestampIso = (value, fallback = new Date().toISOString()) => {
  if (!value) return fallback;
  if (value instanceof Date) return value.toISOString();
  if (typeof value?.toDate === 'function') return value.toDate().toISOString();
  if (typeof value?.seconds === 'number') return new Date(value.seconds * 1000).toISOString();
  if (typeof value === 'string') {
    const date = new Date(value);
    if (Number.isFinite(date.getTime())) return date.toISOString();
  }
  return fallback;
};

const localizedObject = (value) => {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return {
      ar: String(value.ar || '').trim().slice(0, 160),
      fr: String(value.fr || '').trim().slice(0, 160),
      en: String(value.en || '').trim().slice(0, 160),
    };
  }
  return { ar: String(value || '').trim().slice(0, 160), fr: '', en: '' };
};

const isCloudinaryAsset = (url, publicId) => isCloudinaryUrl(url) && Boolean(publicId);

const importLegacyProductImage = async (raw, existingRow, productId) => {
  const existingUrl = String(existingRow?.image_url || raw.imageUrl || raw.image || raw.thumbnailUrl || raw.photoUrl || '').trim();
  const existingPublicId = String(existingRow?.image_public_id || raw.imagePublicId || '').trim();

  if (isCloudinaryAsset(existingUrl, existingPublicId)) {
    return {
      image_url: existingUrl,
      image_provider: 'cloudinary',
      image_public_id: existingPublicId,
    };
  }

  let sourceUrl = existingUrl;
  if (!sourceUrl && raw.imagePath) {
    sourceUrl = await getDownloadURL(ref(storage, String(raw.imagePath)));
  }
  if (!sourceUrl) {
    return { image_url: null, image_provider: null, image_public_id: null };
  }

  let response;
  try {
    response = await fetch(sourceUrl, { method: 'GET', mode: 'cors', credentials: 'omit' });
  } catch {
    throw new Error('SHOP_MIGRATION_IMAGE_FETCH_FAILED:' + productId);
  }
  if (!response.ok) throw new Error('SHOP_MIGRATION_IMAGE_FETCH_FAILED:' + productId);
  const blob = await response.blob();
  if (!blob.size || blob.size > MAX_LEGACY_IMAGE_BYTES) {
    throw new Error('SHOP_MIGRATION_IMAGE_SIZE_INVALID:' + productId);
  }
  if (blob.type && !blob.type.startsWith('image/')) {
    throw new Error('SHOP_MIGRATION_IMAGE_TYPE_INVALID:' + productId);
  }

  const extension = blob.type === 'image/png' ? 'png'
    : blob.type === 'image/webp' ? 'webp'
      : blob.type === 'image/avif' ? 'avif' : 'jpg';
  const file = new File([blob], 'legacy-' + productId + '.' + extension, {
    type: blob.type || 'image/jpeg',
  });
  const uploaded = await uploadCloudinaryImage(file);
  return {
    image_url: uploaded.imageUrl,
    image_provider: 'cloudinary',
    image_public_id: uploaded.imagePublicId,
  };
};

const deterministicUuid = async (value) => {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(String(value))
  );
  const bytes = new Uint8Array(digest).slice(0, 16);
  bytes[6] = (bytes[6] & 0x0f) | 0x50;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16)
    + '-' + hex.slice(16, 20) + '-' + hex.slice(20);
};

const mapLegacyOrder = async (orderDoc, productIds) => {
  const raw = orderDoc.data() || {};
  const sourceCustomer = raw.customer && typeof raw.customer === 'object' ? raw.customer : {};
  const fullName = String(sourceCustomer.fullName || raw.customerName || 'غير محدد').trim().slice(0, 120);
  const phone = String(sourceCustomer.phone || raw.customerPhone || '00000000').trim().slice(0, 32);
  const wilaya = String(sourceCustomer.wilaya || raw.wilaya || 'غير محدد').trim().slice(0, 80);
  const commune = String(sourceCustomer.commune || raw.commune || 'غير محدد').trim().slice(0, 100);
  const address = String(sourceCustomer.address || raw.address || '').trim().slice(0, 500);
  const deliveryMethod = sourceCustomer.deliveryMethod === 'office' || raw.deliveryMethod === 'office' ? 'office' : 'home';
  const notes = String(sourceCustomer.notes || raw.customerNotes || '').trim().slice(0, 500);
  const customer = {
    ...sourceCustomer,
    fullName: fullName.length >= 2 ? fullName : 'غير محدد',
    phone: phone.length >= 8 ? phone : '00000000',
    wilaya,
    commune,
    address,
    deliveryMethod,
    notes,
  };

  const sourceItems = Array.isArray(raw.items) ? raw.items : [];
  const itemRows = [];
  let computedItemCount = 0;
  let computedSubtotal = 0;

  for (let index = 0; index < sourceItems.length; index += 1) {
    const item = sourceItems[index] || {};
    const quantity = Math.max(1, Math.min(99, Math.floor(numeric(item.quantity) || 1)));
    const unitPrice = Math.max(0, numeric(item.unitPrice ?? item.price) || 0);
    const lineTotal = Math.max(0, numeric(item.lineTotal) ?? unitPrice * quantity);
    const rawProductId = String(item.productId || '').trim();
    itemRows.push({
      id: await deterministicUuid(orderDoc.id + ':' + index),
      order_id: orderDoc.id,
      product_id: rawProductId && productIds.has(rawProductId) ? rawProductId : null,
      product_name: String(item.name || item.productName || 'Product').trim().slice(0, 160) || 'Product',
      brand: String(item.brand || '').trim().slice(0, 100),
      sku: String(item.sku || '').trim().slice(0, 80) || null,
      image_url: String(item.imageUrl || '').trim() || null,
      unit_price: unitPrice,
      quantity,
      line_total: lineTotal,
      created_at: timestampIso(raw.createdAt),
    });
    computedItemCount += quantity;
    computedSubtotal += lineTotal;
  }

  const status = ORDER_STATUSES.includes(raw.status) ? raw.status : 'awaiting_confirmation';
  const subtotal = numeric(raw.subtotalDzd) ?? computedSubtotal;
  const deliveryFee = numeric(raw.deliveryFeeDzd);
  const total = numeric(raw.totalDzd);
  const orderNumber = String(raw.orderNumber || ('WT-' + orderDoc.id.slice(0, 8).toUpperCase())).slice(0, 64);

  return {
    order: {
      id: orderDoc.id,
      order_number: orderNumber,
      status,
      source: String(raw.source || 'wathiq_web_shop').slice(0, 80),
      currency: 'DZD',
      customer,
      customer_name: customer.fullName,
      customer_phone: customer.phone,
      wilaya: customer.wilaya,
      commune: customer.commune,
      address,
      delivery_method: deliveryMethod,
      customer_notes: notes,
      item_count: Math.max(1, Math.floor(numeric(raw.itemCount) || computedItemCount || 1)),
      subtotal_dzd: Math.max(0, subtotal),
      delivery_fee_dzd: deliveryFee === null ? null : Math.max(0, deliveryFee),
      total_dzd: total === null ? null : Math.max(0, total),
      delivery_cost_status: raw.deliveryCostStatus === 'confirmed' ? 'confirmed' : 'to_be_confirmed',
      admin_note: String(raw.adminNote || '').trim().slice(0, 1000) || null,
      status_updated_at: raw.statusUpdatedAt ? timestampIso(raw.statusUpdatedAt) : null,
      status_updated_by: raw.statusUpdatedBy ? String(raw.statusUpdatedBy).slice(0, 128) : null,
      created_at: timestampIso(raw.createdAt),
      updated_at: timestampIso(raw.updatedAt || raw.createdAt),
    },
    items: itemRows,
  };
};

const upsertBatches = async (table, rows, batchSize = 75) => {
  for (let index = 0; index < rows.length; index += batchSize) {
    const { error } = await supabase.from(table).upsert(rows.slice(index, index + batchSize), { onConflict: 'id' });
    if (error) throw error;
  }
};

const readLegacyShopDocuments = async () => {
  const [productsSnapshot, ordersSnapshot] = await Promise.all([
    getDocs(collection(db, 'shop_products')),
    getDocs(collection(db, 'shop_orders')),
  ]);
  return {
    products: productsSnapshot.docs,
    orders: ordersSnapshot.docs,
  };
};

export const migrateShopDataToSupabase = async (onProgress = () => {}) => {
  const user = await requireShopAdmin();
  const isMigrated = await getShopMigrationStatus();
  if (isMigrated) return { alreadyMigrated: true };

  const { data: existingProducts, error: existingError } = await supabase
    .from('shop_products')
    .select('id,image_url,image_public_id,image_provider');
  if (existingError) throw existingError;
  const existingProductMap = new Map((existingProducts || []).map((row) => [row.id, row]));

  const legacy = await readLegacyShopDocuments();
  onProgress({ phase: 'products', completed: 0, total: legacy.products.length });

  const productRows = [];
  const productIds = new Set(legacy.products.map((item) => item.id));

  for (let index = 0; index < legacy.products.length; index += 1) {
    const productDoc = legacy.products[index];
    const raw = productDoc.data() || {};
    const nameValue = raw.name || raw.title || raw.nameAr || raw.nameEn || '';
    const name = localizedObject(nameValue);
    if (!name.ar && !name.en && !name.fr) {
      throw new Error('SHOP_MIGRATION_PRODUCT_NAME_MISSING:' + productDoc.id);
    }

    const categorySource = raw.category?.slug || raw.category?.id || raw.category || 'other';
    const category = resolveShopProductType(categorySource);
    const productType = getShopProductType(category);
    const price = numeric(raw.price ?? raw.priceDzd ?? raw.price_da);
    if (price === null || price < 0) throw new Error('SHOP_MIGRATION_PRODUCT_PRICE_INVALID:' + productDoc.id);

    const stockValue = numeric(raw.stock ?? raw.quantityAvailable);
    const image = await importLegacyProductImage(raw, existingProductMap.get(productDoc.id), productDoc.id);

    productRows.push({
      id: productDoc.id,
      name,
      description: localizedObject(raw.description || raw.shortDescription || ''),
      category,
      category_label: productType.label,
      brand: String(raw.brand || raw.brandName || '').trim().slice(0, 100),
      price,
      compare_at_price: numeric(raw.compareAtPrice ?? raw.originalPrice),
      currency: 'DZD',
      image_url: image.image_url,
      image_provider: image.image_provider,
      image_public_id: image.image_public_id,
      sku: String(raw.sku || '').trim().slice(0, 80) || null,
      stock: stockValue === null ? null : Math.max(0, Math.floor(stockValue)),
      in_stock: raw.inStock !== false && (stockValue === null || stockValue > 0),
      featured: raw.featured === true,
      sort_order: Math.floor(numeric(raw.sortOrder) ?? 1000),
      is_active: raw.isActive === true,
      updated_by: String(raw.updatedBy || user.uid).slice(0, 128),
      created_at: timestampIso(raw.createdAt),
      updated_at: timestampIso(raw.updatedAt || raw.createdAt),
    });
    onProgress({ phase: 'products', completed: index + 1, total: legacy.products.length });
  }

  onProgress({ phase: 'orders', completed: 0, total: legacy.orders.length });
  const orderRows = [];
  const itemRows = [];
  for (let index = 0; index < legacy.orders.length; index += 1) {
    const mapped = await mapLegacyOrder(legacy.orders[index], productIds);
    orderRows.push(mapped.order);
    itemRows.push(...mapped.items);
    onProgress({ phase: 'orders', completed: index + 1, total: legacy.orders.length });
  }

  onProgress({ phase: 'writing', completed: 0, total: 3 });
  await upsertBatches('shop_products', productRows);
  onProgress({ phase: 'writing', completed: 1, total: 3 });
  await upsertBatches('shop_orders', orderRows);
  onProgress({ phase: 'writing', completed: 2, total: 3 });
  await upsertBatches('shop_order_items', itemRows);
  onProgress({ phase: 'writing', completed: 3, total: 3 });

  const [productCountResult, orderCountResult, itemCountResult] = await Promise.all([
    supabase.from('shop_products').select('id', { count: 'exact', head: true }),
    supabase.from('shop_orders').select('id', { count: 'exact', head: true }),
    supabase.from('shop_order_items').select('id', { count: 'exact', head: true }),
  ]);
  const countError = productCountResult.error || orderCountResult.error || itemCountResult.error;
  if (countError) throw countError;

  const productCount = productCountResult.count || 0;
  const orderCount = orderCountResult.count || 0;
  const itemCount = itemCountResult.count || 0;
  if (productCount !== productRows.length || orderCount !== orderRows.length || itemCount !== itemRows.length) {
    throw new Error('SHOP_MIGRATION_COUNT_MISMATCH');
  }

  const { data: cutover, error: cutoverError } = await supabase.rpc('complete_shop_migration', {
    p_product_count: productRows.length,
    p_order_count: orderRows.length,
    p_item_count: itemRows.length,
  });
  if (cutoverError) throw cutoverError;

  return {
    alreadyMigrated: false,
    products: productRows.length,
    orders: orderRows.length,
    items: itemRows.length,
    cutover,
  };
};
