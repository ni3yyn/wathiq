import { supabase } from '../../supabaseClient';

export const getShopMigrationStatus = async () => {
  const { data, error } = await supabase.rpc('shop_migration_status');
  if (error) throw error;
  return data === true;
};

export const mapShopProductFromSupabase = (row) => ({
  id: row.id,
  name: row.name || {},
  description: row.description || {},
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
