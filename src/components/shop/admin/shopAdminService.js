import { supabase, SUPABASE_FUNCTIONS_URL, SUPABASE_PUBLISHABLE_KEY } from '../../../supabaseClient';
import { ORDER_STATUSES } from './shopAdminUtils';
import { getShopProductType, resolveShopProductType } from '../shopCatalog';
import { normalizeShopTipsSteps } from '../shopUtils';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const CLOUDINARY_SIGNING_URL = `${SUPABASE_FUNCTIONS_URL}/cloudinary-signer`;
const WATHIQ_ADMIN_UID = 'Nlek1lx0lqUKD5zgWqUdcqacleX2';

const requireShopAdmin = async () => {
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) throw new Error('SHOP_ADMIN_AUTH_REQUIRED');

  const { data: allowed, error: accessError } = await supabase.rpc('is_shop_admin');
  if (accessError) throw new Error('SHOP_ADMIN_AUTH_CHECK_FAILED');
  if (allowed !== true) throw new Error('SHOP_ADMIN_REQUIRED');
  return user;
};

const callCloudinarySigner = async (path, body = {}) => {
  if (!CLOUDINARY_SIGNING_URL) throw new Error('SHOP_CLOUDINARY_NOT_CONFIGURED');
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  if (sessionError || !session?.access_token) throw new Error('SHOP_CLOUDINARY_AUTH_REQUIRED');

  let response;
  try {
    response = await fetch(CLOUDINARY_SIGNING_URL + '/' + path, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: 'Bearer ' + session.access_token,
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

const isCloudinaryUrl = (value) => {
  try {
    const url = new URL(String(value || ''));
    return url.protocol === 'https:'
      && url.hostname === 'res.cloudinary.com'
      && url.pathname.includes('/image/upload/');
  } catch {
    return false;
  }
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
  Object.entries(signed.params).forEach(([key, value]) => formData.append(key, String(value)));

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
  if (!response.ok || !uploaded.secure_url || !uploaded.public_id || !isCloudinaryUrl(uploaded.secure_url)) {
    throw new Error('SHOP_CLOUDINARY_UPLOAD_FAILED');
  }

  return {
    imageUrl: uploaded.secure_url,
    imagePublicId: uploaded.public_id,
    imageProvider: 'cloudinary',
    imagePath: '',
  };
};

export const listShopProductsMissingImages = async () => {
  await requireShopAdmin();

  const { data: products, error: productsError } = await supabase
    .from('shop_products')
    .select('id, name, image_url, created_at')
    .order('created_at', { ascending: true });
  if (productsError) throw productsError;

  let notesByProduct = new Map();
  const { data: notes, error: notesError } = await supabase
    .from('shop_product_image_notes')
    .select('product_id, note');

  // Product rows are the core queue. A notes-table/API issue must never
  // prevent the image list from rendering; note saving will report its own error.
  if (notesError) {
    console.warn('[Wathiq Shop Admin] Image notes could not be loaded:', notesError);
  } else {
    notesByProduct = new Map(
      (notes || []).map((item) => [item.product_id, item.note || ''])
    );
  }

  return (products || [])
    .filter((product) => !String(product.image_url || '').trim())
    .map((product) => ({
      id: product.id,
      name: product.name || {},
      imageSearchNote: notesByProduct.get(product.id) || '',
      createdAt: product.created_at,
    }));
};

export const saveShopProductImageNote = async (productId, note) => {
  const user = await requireShopAdmin();
  if (!productId) throw new Error('SHOP_PRODUCT_NOT_FOUND');
  const normalizedNote = String(note || '').slice(0, 500);

  if (!normalizedNote.trim()) {
    const { error } = await supabase
      .from('shop_product_image_notes')
      .delete()
      .eq('product_id', productId);
    if (error) throw error;
    return;
  }

  const { data, error } = await supabase
    .from('shop_product_image_notes')
    .upsert({
      product_id: productId,
      note: normalizedNote,
      updated_by: user.id,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'product_id' })
    .select('product_id')
    .maybeSingle();
  if (error) throw error;
  if (!data?.product_id) throw new Error('SHOP_PRODUCT_NOTE_SAVE_FAILED');
};

export const uploadShopProductImage = async (productId, imageFile) => {
  const user = await requireShopAdmin();
  if (!productId) throw new Error('SHOP_PRODUCT_NOT_FOUND');
  if (!imageFile || imageFile.type !== 'image/png') {
    throw new Error('SHOP_ADMIN_PNG_REQUIRED');
  }
  if (imageFile.size > MAX_IMAGE_BYTES) throw new Error('SHOP_ADMIN_IMAGE_TOO_LARGE');

  const uploadedImage = await uploadCloudinaryImage(imageFile);
  try {
    const { data, error } = await supabase
      .from('shop_products')
      .update({
        image_url: uploadedImage.imageUrl,
        image_provider: uploadedImage.imageProvider,
        image_public_id: uploadedImage.imagePublicId,
        updated_by: user.id,
      })
      .eq('id', productId)
      .select('id')
      .maybeSingle();
    if (error) throw error;
    if (!data?.id) throw new Error('SHOP_PRODUCT_NOT_FOUND');
    return data.id;
  } catch (error) {
    try {
      await callCloudinarySigner('delete', { publicId: uploadedImage.imagePublicId });
    } catch (cleanupError) {
      console.warn('[Wathiq Shop Admin] Failed image-queue upload cleanup skipped:', cleanupError);
    }
    throw error;
  }
};

const normalizeTipLocale = (value) => {
  let remaining = 4000;
  return normalizeShopTipsSteps(value).slice(0, 20).map((step) => {
    const title = step.title.slice(0, 100);
    const applyTime = step.applyTime.slice(0, 100);
    const description = step.description.slice(0, Math.max(0, Math.min(1000, remaining - title.length - applyTime.length)));
    remaining = Math.max(0, remaining - title.length - applyTime.length - description.length);
    return { title, description, applyTime };
  }).filter((step) => step.title || step.description || step.applyTime);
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
  const imageUrl = String(payload.imageUrl || '').trim();
  const imageProvider = String(payload.imageProvider || '').trim();
  const imagePublicId = String(payload.imagePublicId || '').trim();

  if (imageUrl && (!isCloudinaryUrl(imageUrl) || imageProvider !== 'cloudinary' || !imagePublicId)) {
    throw new Error('SHOP_CLOUDINARY_IMAGE_REQUIRED');
  }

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
    inciList: {
      ar: String(payload.inciList?.ar || '').trim().slice(0, 6000),
      fr: String(payload.inciList?.fr || '').trim().slice(0, 6000),
      en: String(payload.inciList?.en || '').trim().slice(0, 6000),
    },
    tips: {
      ar: normalizeTipLocale(payload.tips?.ar),
      fr: normalizeTipLocale(payload.tips?.fr),
      en: normalizeTipLocale(payload.tips?.en),
    },
    category: productType.id,
    categoryLabel: productType.label,
    brand: String(payload.brand || '').trim().slice(0, 100),
    price,
    compareAtPrice,
    currency: 'DZD',
    imageUrl,
    imagePath: '',
    imageProvider,
    imagePublicId,
    sku: String(payload.sku || '').trim().slice(0, 80),
    stock,
    inStock: payload.inStock === true && (stock === null || stock > 0),
    featured: payload.featured === true,
    sortOrder: Number.isFinite(Number(payload.sortOrder))
      ? Math.max(-2147483648, Math.min(2147483647, Math.floor(Number(payload.sortOrder))))
      : 1000,
    isActive: payload.isActive === true,
  };
};

const toSupabaseProduct = (data, userId) => ({
  name: data.name,
  description: data.description,
  inci_list: Object.values(data.inciList).some(Boolean) ? data.inciList : null,
  tips: Object.values(data.tips).some((steps) => steps.length > 0) ? data.tips : null,
  category: data.category,
  category_label: data.categoryLabel,
  brand: data.brand,
  price: data.price,
  compare_at_price: data.compareAtPrice,
  currency: 'DZD',
  image_url: data.imageUrl || null,
  image_provider: data.imageUrl ? 'cloudinary' : null,
  image_public_id: data.imageUrl ? data.imagePublicId : null,
  sku: data.sku || null,
  stock: data.stock,
  in_stock: data.inStock,
  featured: data.featured,
  sort_order: data.sortOrder,
  is_active: data.isActive,
  updated_by: userId,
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

const mapAdminProduct = (row) => ({
  id: row.id,
  name: row.name || {},
  description: row.description || {},
  inciList: row.inci_list || null,
  tips: row.tips || null,
  category: row.category,
  categoryLabel: row.category_label || {},
  brand: row.brand || '',
  price: Number(row.price) || 0,
  compareAtPrice: row.compare_at_price == null ? null : Number(row.compare_at_price),
  currency: row.currency || 'DZD',
  imageUrl: row.image_url || '',
  imageProvider: row.image_provider || '',
  imagePublicId: row.image_public_id || '',
  sku: row.sku || '',
  stock: row.stock == null ? null : Number(row.stock),
  inStock: row.in_stock !== false,
  featured: row.featured === true,
  sortOrder: Number(row.sort_order) || 0,
  isActive: row.is_active === true,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  updatedBy: row.updated_by || null,
});

export const subscribeToShopAdminData = (onData, onError, initialSnapshot = null) => {
  let disposed = false;
  let channel = null;
  let refreshing = false;
  let refreshQueued = false;
  let hasSnapshot = Boolean(initialSnapshot?.lastUpdated);
  let hasConnectedOnce = false;
  let isRealtimeLive = false;
  let snapshot = {
    ...(hasSnapshot ? initialSnapshot : {}),
    products: hasSnapshot ? initialSnapshot.products : [],
    orders: hasSnapshot ? initialSnapshot.orders : [],
    loading: true,
    error: null,
    isSupabaseMigrated: true,
    realtimeStatus: 'connecting',
    lastUpdated: hasSnapshot ? initialSnapshot.lastUpdated : null,
  };

  const emit = (patch = {}) => {
    if (disposed) return;
    snapshot = { ...snapshot, ...patch };
    onData(snapshot);
  };

  const fail = (error) => {
    if (disposed) return;
    emit({
      loading: false,
      error: hasSnapshot ? null : error,
      realtimeStatus: hasSnapshot ? 'reconnecting' : 'offline',
    });
    onError?.(error);
  };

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

    if (!disposed) {
      hasSnapshot = true;
      emit({
        products: (productsResult.data || []).map(mapAdminProduct),
        orders: (ordersResult.data || []).map((order) => toUiOrder(order, itemsByOrder.get(order.id) || [])),
        loading: false,
        error: null,
        isSupabaseMigrated: true,
        realtimeStatus: isRealtimeLive ? 'live' : 'connecting',
        lastUpdated: Date.now(),
      });
    }
  };

  const refresh = async () => {
    if (refreshing) {
      refreshQueued = true;
      return;
    }
    refreshing = true;
    do {
      refreshQueued = false;
      try {
        await load();
      } catch (error) {
        fail(error);
      }
    } while (refreshQueued && !disposed);
    refreshing = false;
  };

  onData(snapshot);
  refresh().then(() => {
    if (disposed) return;
    channel = supabase
      .channel('wathiq-shop-admin')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'shop_products' }, refresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'shop_orders' }, refresh)
      .subscribe((status, error) => {
        if (disposed) return;
        if (status === 'SUBSCRIBED') {
          const isReconnect = hasConnectedOnce;
          hasConnectedOnce = true;
          isRealtimeLive = true;
          emit({ realtimeStatus: 'live', error: null });
          if (isReconnect) void refresh();
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          isRealtimeLive = false;
          fail(error || new Error('SHOP_REALTIME_UNAVAILABLE'));
        }
      });
  });

  return () => {
    disposed = true;
    if (channel) supabase.removeChannel(channel);
  };
};

export const saveShopProduct = async ({ productId, payload, imageFile }) => {
  const user = await requireShopAdmin();
  const data = normalizeProductPayload(payload);
  if (!data.name.ar && !data.name.en && !data.name.fr) throw new Error('SHOP_ADMIN_NAME_REQUIRED');

  let uploadedImage = null;
  if (imageFile) {
    if (!ALLOWED_IMAGE_TYPES.has(imageFile.type)) throw new Error('SHOP_ADMIN_INVALID_IMAGE_TYPE');
    if (imageFile.size > MAX_IMAGE_BYTES) throw new Error('SHOP_ADMIN_IMAGE_TOO_LARGE');
    uploadedImage = await uploadCloudinaryImage(imageFile);
    Object.assign(data, uploadedImage);
  }

  if (data.imageUrl && (!isCloudinaryUrl(data.imageUrl)
    || data.imageProvider !== 'cloudinary' || !data.imagePublicId)) {
    throw new Error('SHOP_CLOUDINARY_IMAGE_REQUIRED');
  }

  try {
    const row = toSupabaseProduct(data, user.id);
    if (productId) {
      const { data: updated, error } = await supabase
        .from('shop_products')
        .update(row)
        .eq('id', productId)
        .select('id')
        .maybeSingle();
      if (error) throw error;
      if (!updated?.id) throw new Error('SHOP_PRODUCT_NOT_FOUND');
      return updated.id;
    }

    const { data: created, error } = await supabase
      .from('shop_products')
      .insert(row)
      .select('id')
      .single();
    if (error) throw error;
    if (!created?.id) throw new Error('SHOP_PRODUCT_CREATE_FAILED');
    return created.id;
  } catch (error) {
    if (uploadedImage?.imagePublicId) {
      try {
        await callCloudinarySigner('delete', { publicId: uploadedImage.imagePublicId });
      } catch (cleanupError) {
        console.warn('[Wathiq Shop Admin] Failed upload cleanup skipped:', cleanupError);
      }
    }
    throw error;
  }
};

export const setShopProductActive = async (productId, isActive) => {
  const user = await requireShopAdmin();
  const { data, error } = await supabase
    .from('shop_products')
    .update({ is_active: isActive === true, updated_by: user.id })
    .eq('id', productId)
    .select('id')
    .maybeSingle();
  if (error) throw error;
  if (!data?.id) throw new Error('SHOP_PRODUCT_NOT_FOUND');
};

export const deleteShopProduct = async (product) => {
  await requireShopAdmin();
  const { data, error } = await supabase
    .from('shop_products')
    .delete()
    .eq('id', product.id)
    .select('id')
    .maybeSingle();
  if (error) throw error;
  if (!data?.id) throw new Error('SHOP_PRODUCT_NOT_FOUND');
  // Keep Cloudinary images so order snapshots remain usable.
};

export const updateShopOrder = async ({ orderId, status, totalDzd, adminNote }) => {
  const user = await requireShopAdmin();
  if (!ORDER_STATUSES.includes(status)) throw new Error('SHOP_ADMIN_INVALID_ORDER_STATUS');

  const total = Number(totalDzd);
  if (totalDzd === '' || totalDzd === null || totalDzd === undefined
    || !Number.isFinite(total) || total < 0) {
    throw new Error('SHOP_ADMIN_INVALID_ORDER_TOTAL');
  }

  const update = {
    status,
    total_dzd: total,
    status_updated_at: new Date().toISOString(),
    status_updated_by: user.id,
  };
  if (adminNote !== undefined) update.admin_note = String(adminNote || '').trim().slice(0, 1000) || null;

  const { data, error } = await supabase
    .from('shop_orders')
    .update(update)
    .eq('id', orderId)
    .select('id')
    .maybeSingle();
  if (error) throw error;
  if (!data?.id) throw new Error('SHOP_ORDER_NOT_FOUND');
};
