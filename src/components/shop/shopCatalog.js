export const SHOP_PRODUCT_TYPES = [
  { id: 'mask', label: { ar: 'قناع', fr: 'Masque', en: 'Mask' } },
  { id: 'hair_mask', label: { ar: 'قناع الشعر', fr: 'Masque capillaire', en: 'Hair mask' } },
  { id: 'lotion_cream', label: { ar: 'كريم أو لوشن', fr: 'Crème ou lotion', en: 'Cream or lotion' } },
  { id: 'scrub', label: { ar: 'مقشّر', fr: 'Gommage', en: 'Scrub' } },
  { id: 'skin_serum', label: { ar: 'سيروم البشرة', fr: 'Sérum visage', en: 'Face serum' } },
  { id: 'shampoo', label: { ar: 'شامبو', fr: 'Shampooing', en: 'Shampoo' } },
  { id: 'hair_serum', label: { ar: 'سيروم الشعر', fr: 'Sérum capillaire', en: 'Hair serum' } },
  { id: 'cleanser', label: { ar: 'منظّف البشرة', fr: 'Nettoyant', en: 'Cleanser' } },
  { id: 'soap', label: { ar: 'صابون', fr: 'Savon', en: 'Soap' } },
  { id: 'eye_cream', label: { ar: 'كريم العين', fr: 'Crème contour des yeux', en: 'Eye cream' } },
  { id: 'sunscreen', label: { ar: 'واقي الشمس', fr: 'Protection solaire', en: 'Sunscreen' } },
  { id: 'oil_replacement', label: { ar: 'بديل الزيت للشعر', fr: 'Soin capillaire sans rinçage', en: 'Oil replacement' } },
  { id: 'conditioner', label: { ar: 'بلسم الشعر', fr: 'Après-shampoing', en: 'Conditioner' } },
  { id: 'toner', label: { ar: 'تونر', fr: 'Lotion tonique', en: 'Toner' } },
  { id: 'facial_oil', label: { ar: 'زيت الوجه', fr: 'Huile visage', en: 'Facial oil' } },
];

export const resolveShopProductType = (value) => {
  const candidate = String(value || '').trim().toLowerCase().replace(/\\s+/g, '_');
  return /^[a-z][a-z0-9_-]{0,63}$/.test(candidate) ? candidate : 'lotion_cream';
};

export const getShopProductType = (value) => {
  const id = resolveShopProductType(value);
  const matched = SHOP_PRODUCT_TYPES.find((type) => type.id === id);
  if (matched) return matched;

  const fallback = id.replace(/[_-]+/g, ' ').replace(/\\b\\w/g, (letter) => letter.toUpperCase());
  return { id, label: { ar: fallback, fr: fallback, en: fallback } };
};

export const SHOP_BRANDS = [
  'ACM', 'Adidas', 'Afnan', 'Ajmal', 'Albi', 'Alvira', 'Anua', 'Armaf', 'Avène', 'Axis-Y',
  'Beauty of Joseon', 'Bee Beauty', 'Benri', 'Bioderma', 'Biolila', 'Bioxcin', 'Buhar Terapist', 'Bourjois', 'Catrice', 'CeraVe', 'Cetaphil',
  'Caliderm', 'Calliderm', 'Chanel', 'Claderm', 'COSRX', 'Cosrx', 'Dior', 'Diadermine', 'Dermactive', 'Dexeryl', 'Dove', 'Ducray', 'Essence', 'Eucerin',
  'Garnier', 'Garnier Fructis', 'Glysolid', 'Head & Shoulders', 'Huda Beauty',
  "Isispharma", "Johnson's", 'Kérastase', 'Klorane', 'La Roche-Posay',
  "L'Oréal Paris", "L'Oréal Professionnel", 'Lattafa', 'MAC', 'Maybelline New York',
  'Maneva', 'Mary & May', 'Medicube', 'Mixa', 'Novobac', 'ORYAGE', 'PanOxyl', 'Polasmar', 'Mustela', 'Neutrogena', 'Nivea', 'NYX Professional Makeup',
  'OGX', "Palmer's", 'Pantene', 'Rasasi', 'Rimmel London', 'Schwarzkopf',
  'SADOER', 'Sebamed', 'SheaMoisture', 'Some By Mi', 'Stridex', 'SVR', 'The Ordinary', 'Topicrem', 'Uriage',
  'Vaseline', 'Vichy', 'Zorah', 'Yves Rocher', 'Zara',
].sort((a, b) => a.localeCompare(b, 'en'));
