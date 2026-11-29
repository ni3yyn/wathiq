export const SHOP_PRODUCT_TYPES = [
  { id: 'skincare', label: { ar: 'العناية بالبشرة', fr: 'Soin du visage', en: 'Skincare' } },
  { id: 'haircare', label: { ar: 'العناية بالشعر', fr: 'Soins capillaires', en: 'Hair care' } },
  { id: 'bodycare', label: { ar: 'العناية بالجسم', fr: 'Soins du corps', en: 'Body care' } },
  { id: 'makeup', label: { ar: 'المكياج', fr: 'Maquillage', en: 'Makeup' } },
  { id: 'fragrance', label: { ar: 'العطور', fr: 'Parfums', en: 'Fragrance' } },
  { id: 'personal-care', label: { ar: 'العناية الشخصية', fr: 'Hygiène et soins personnels', en: 'Personal care' } },
  { id: 'sun-care', label: { ar: 'الحماية من الشمس', fr: 'Protection solaire', en: 'Sun protection' } },
  { id: 'baby-care', label: { ar: 'العناية بالأطفال', fr: 'Soins pour bébé', en: 'Baby care' } },
  { id: 'oral-care', label: { ar: 'العناية بالفم والأسنان', fr: 'Hygiène bucco-dentaire', en: 'Oral care' } },
  { id: 'tools', label: { ar: 'أدوات وإكسسوارات', fr: 'Accessoires et outils', en: 'Tools & accessories' } },
  { id: 'other', label: { ar: 'منتجات أخرى', fr: 'Autres produits', en: 'Other products' } },
];

const LEGACY_PRODUCT_TYPES = {
  skin: 'skincare', face: 'skincare', hair: 'haircare', body: 'bodycare',
  care: 'personal-care', hygiene: 'personal-care', perfume: 'fragrance',
  perfumes: 'fragrance', accessories: 'tools',
};

export const resolveShopProductType = (value) => {
  const candidate = String(value || '').trim().toLowerCase();
  if (SHOP_PRODUCT_TYPES.some((type) => type.id === candidate)) return candidate;
  return LEGACY_PRODUCT_TYPES[candidate] || 'other';
};

export const getShopProductType = (value) => (
  SHOP_PRODUCT_TYPES.find((type) => type.id === resolveShopProductType(value))
  || SHOP_PRODUCT_TYPES[SHOP_PRODUCT_TYPES.length - 1]
);

export const SHOP_BRANDS = [
  'ACM', 'Adidas', 'Afnan', 'Ajmal', 'Anua', 'Armaf', 'Avène', 'Axis-Y',
  'Beauty of Joseon', 'Bioderma', 'Bourjois', 'Catrice', 'CeraVe', 'Cetaphil',
  'Chanel', 'COSRX', 'Dior', 'Dove', 'Ducray', 'Essence', 'Eucerin',
  'Garnier', 'Garnier Fructis', 'Head & Shoulders', 'Huda Beauty',
  "Isispharma", "Johnson's", 'Kérastase', 'Klorane', 'La Roche-Posay',
  "L'Oréal Paris", "L'Oréal Professionnel", 'Lattafa', 'MAC', 'Maybelline New York',
  'Mixa', 'Mustela', 'Neutrogena', 'Nivea', 'NYX Professional Makeup',
  'OGX', "Palmer's", 'Pantene', 'Rasasi', 'Rimmel London', 'Schwarzkopf',
  'Sebamed', 'Some By Mi', 'SVR', 'The Ordinary', 'Topicrem', 'Uriage',
  'Vaseline', 'Vichy', 'Yves Rocher', 'Zara',
].sort((a, b) => a.localeCompare(b, 'en'));
