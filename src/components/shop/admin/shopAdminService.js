import {
  addDoc, collection, deleteDoc, doc, onSnapshot, serverTimestamp, updateDoc,
} from 'firebase/firestore';
import { deleteObject, ref } from 'firebase/storage';
import { auth, db, storage } from '../../../firebase';
import { SHOP_ORDERS_COLLECTION, SHOP_PRODUCTS_COLLECTION } from '../shopService';
import { ORDER_STATUSES } from './shopAdminUtils';
import { getShopProductType, resolveShopProductType } from '../shopCatalog';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const CLOUDINARY_SIGNING_URL = String(import.meta.env.VITE_CLOUDINARY_SIGNING_URL || '').trim().replace(/\/+$/, '');

export const subscribeToShopAdminData = (onData, onError) => {
  let products = [];
  let orders = [];
  let productsLoaded = false;
  let ordersLoaded = false;
  let failed = false;
  let subscriptionError = null;

  const emit = () => onData({
    products,
    orders,
    loading: !failed && !(productsLoaded && ordersLoaded),
    error: subscriptionError,
  });

  const handleError = (error) => {
    failed = true;
    subscriptionError = error;
    emit();
    if (onError) onError(error);
  };

  const stopProducts = onSnapshot(collection(db, SHOP_PRODUCTS_COLLECTION), (snapshot) => {
    products = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    productsLoaded = true;
    emit();
  }, handleError);

  const stopOrders = onSnapshot(collection(db, SHOP_ORDERS_COLLECTION), (snapshot) => {
    orders = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    ordersLoaded = true;
    emit();
  }, handleError);

  return () => {
    stopProducts();
    stopOrders();
  };
};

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

const cleanupStoredImage = async (image) => {
  if (!image) return;

  if (image.imageProvider === 'cloudinary' && image.imagePublicId) {
    try {
      await callCloudinarySigner('delete', { publicId: image.imagePublicId });
    } catch (error) {
      console.warn('[Wathiq Shop Admin] Cloudinary asset cleanup skipped:', error);
    }
    return;
  }

  if (image.imagePath && String(image.imagePath).startsWith('shop/products/')) {
    try {
      await deleteObject(ref(storage, image.imagePath));
    } catch (error) {
      console.warn('[Wathiq Shop Admin] Legacy Firebase Storage image cleanup skipped:', error);
    }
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
    updatedBy: auth.currentUser?.email || null,
  };
};

export const saveShopProduct = async ({ productId, payload, imageFile, previousImage }) => {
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

  try {
    if (productId) {
      await updateDoc(doc(db, SHOP_PRODUCTS_COLLECTION, productId), data);
    } else {
      await addDoc(collection(db, SHOP_PRODUCTS_COLLECTION), {
        ...data,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    if (uploadedImage) await cleanupStoredImage(uploadedImage);
    throw error;
  }

  const imageChanged = !!uploadedImage
    || String(previousImage?.imageUrl || '') !== data.imageUrl
    || String(previousImage?.imagePublicId || '') !== data.imagePublicId
    || String(previousImage?.imagePath || '') !== data.imagePath;

  if (imageChanged && previousImage) await cleanupStoredImage(previousImage);
  return productId || true;
};

export const setShopProductActive = async (productId, isActive) => {
  await updateDoc(doc(db, SHOP_PRODUCTS_COLLECTION, productId), {
    isActive: isActive === true,
    updatedAt: serverTimestamp(),
    updatedBy: auth.currentUser?.email || null,
  });
};

export const deleteShopProduct = async (product) => {
  await deleteDoc(doc(db, SHOP_PRODUCTS_COLLECTION, product.id));
  await cleanupStoredImage(product);
};

export const updateShopOrder = async ({ orderId, status, deliveryFeeDzd, subtotalDzd }) => {
  if (!ORDER_STATUSES.includes(status)) throw new Error('SHOP_ADMIN_INVALID_ORDER_STATUS');

  const fee = deliveryFeeDzd === '' || deliveryFeeDzd === null || deliveryFeeDzd === undefined
    ? null
    : Number(deliveryFeeDzd);
  if (fee !== null && (!Number.isFinite(fee) || fee < 0)) throw new Error('SHOP_ADMIN_INVALID_DELIVERY_FEE');

  const subtotal = Number(subtotalDzd);
  const normalizedSubtotal = Number.isFinite(subtotal) && subtotal >= 0 ? subtotal : null;
  await updateDoc(doc(db, SHOP_ORDERS_COLLECTION, orderId), {
    status,
    deliveryFeeDzd: fee,
    totalDzd: fee === null || normalizedSubtotal === null ? null : normalizedSubtotal + fee,
    deliveryCostStatus: fee === null ? 'to_be_confirmed' : 'confirmed',
    updatedAt: serverTimestamp(),
    statusUpdatedAt: serverTimestamp(),
    statusUpdatedBy: auth.currentUser?.email || null,
  });
};
