import {
  addDoc, collection, deleteDoc, doc, onSnapshot, serverTimestamp, updateDoc,
} from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, db, storage } from '../../../firebase';
import { SHOP_ORDERS_COLLECTION, SHOP_PRODUCTS_COLLECTION } from '../shopService';
import { ORDER_STATUSES } from './shopAdminUtils';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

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

const normalizeProductPayload = (payload) => {
  const price = Number(payload.price);
  if (!Number.isFinite(price) || price < 0) throw new Error('SHOP_ADMIN_INVALID_PRICE');

  const stock = payload.stock === '' || payload.stock === null || payload.stock === undefined
    ? null
    : Number(payload.stock);
  if (stock !== null && (!Number.isFinite(stock) || stock < 0)) {
    throw new Error('SHOP_ADMIN_INVALID_STOCK');
  }

  const compareAtPrice = payload.compareAtPrice === '' || payload.compareAtPrice == null
    ? null
    : Number(payload.compareAtPrice);
  if (compareAtPrice !== null && (!Number.isFinite(compareAtPrice) || compareAtPrice < 0)) {
    throw new Error('SHOP_ADMIN_INVALID_COMPARE_PRICE');
  }

  return {
    name: {
      ar: String(payload.name?.ar || '').trim(),
      fr: String(payload.name?.fr || '').trim(),
      en: String(payload.name?.en || '').trim(),
    },
    description: {
      ar: String(payload.description?.ar || '').trim().slice(0, 1200),
      fr: String(payload.description?.fr || '').trim().slice(0, 1200),
      en: String(payload.description?.en || '').trim().slice(0, 1200),
    },
    categoryLabel: {
      ar: String(payload.categoryLabel?.ar || '').trim(),
      fr: String(payload.categoryLabel?.fr || '').trim(),
      en: String(payload.categoryLabel?.en || '').trim(),
    },
    brand: String(payload.brand || '').trim().slice(0, 100),
    category: String(payload.category || 'care').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-').slice(0, 60),
    price,
    compareAtPrice,
    currency: 'DZD',
    imageUrl: String(payload.imageUrl || '').trim(),
    imagePath: String(payload.imagePath || '').trim(),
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

export const saveShopProduct = async ({ productId, payload, imageFile }) => {
  const data = normalizeProductPayload(payload);
  if (!data.name.ar && !data.name.en && !data.name.fr) throw new Error('SHOP_ADMIN_NAME_REQUIRED');
  if (data.imageUrl && !/^https:\/\//i.test(data.imageUrl)) throw new Error('SHOP_ADMIN_INVALID_IMAGE_URL');

  const previousImagePath = data.imagePath;
  if (imageFile) {
    if (!imageFile.type?.startsWith('image/')) throw new Error('SHOP_ADMIN_INVALID_IMAGE_TYPE');
    if (imageFile.size > MAX_IMAGE_BYTES) throw new Error('SHOP_ADMIN_IMAGE_TOO_LARGE');
    const safeName = String(imageFile.name || 'product-image').replace(/[^a-zA-Z0-9._-]/g, '-').slice(-80);
    const imagePath = 'shop/products/' + Date.now() + '-' + safeName;
    const imageRef = ref(storage, imagePath);
    await uploadBytes(imageRef, imageFile, {
      contentType: imageFile.type,
      cacheControl: 'public,max-age=31536000',
    });
    data.imagePath = imagePath;
    data.imageUrl = await getDownloadURL(imageRef);
  }

  if (productId) {
    await updateDoc(doc(db, SHOP_PRODUCTS_COLLECTION, productId), data);
  } else {
    await addDoc(collection(db, SHOP_PRODUCTS_COLLECTION), {
      ...data,
      createdAt: serverTimestamp(),
    });
  }

  if (imageFile && previousImagePath && previousImagePath !== data.imagePath &&
      previousImagePath.startsWith('shop/products/')) {
    try {
      await deleteObject(ref(storage, previousImagePath));
    } catch (error) {
      console.warn('[Wathiq Shop Admin] Previous product image cleanup skipped:', error);
    }
  }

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
  if (product.imagePath && String(product.imagePath).startsWith('shop/products/')) {
    try {
      await deleteObject(ref(storage, product.imagePath));
    } catch (error) {
      console.warn('[Wathiq Shop Admin] Product image cleanup skipped:', error);
    }
  }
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
