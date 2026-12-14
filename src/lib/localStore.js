/**
 * Local-first data store for Vilma Store.
 *
 * All data (products, categories, price history) lives in the browser only —
 * IndexedDB when available, with a localStorage fallback (and for tests/jsdom).
 * Nothing is sent to a server. Backups can be exported/imported as JSON so the
 * same data can be moved to another device.
 */

const DB_NAME = 'vilma-store';
const DB_VERSION = 1;
const STORE_NAME = 'state';
const DOC_KEY = 'catalog';
const LS_KEY = 'vilma-store-data-v1';
export const SCHEMA_VERSION = 1;
export const APP_ID = 'vilma-store';
export const CATALOG_SEED_VERSION = 2;

export function uid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function nowIso() {
  return new Date().toISOString();
}

const PREDEFINED_CATEGORIES = [
  'Canned Goods',
  'Beverages',
  'Snacks',
  'Biscuits and Bread',
  'Instant Noodles',
  'Condiments',
  'Rice and Grains',
  'Personal Care',
  'Household Supplies',
  'Frozen Products',
  'School Supplies',
  'Other Products',
];

function slugify(text) {
  return String(text || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function seedCategories() {
  const createdAt = nowIso();
  return PREDEFINED_CATEGORIES.map((name, index) => ({
    id: uid(),
    name,
    slug: slugify(name),
    sort_order: index + 1,
    created_at: createdAt,
    updated_at: createdAt,
  }));
}

const DEFAULT_PRODUCTS = [
  ['Canned Goods', 'Argentina Corned Beef 150g', 45],
  ['Canned Goods', 'Argentina Corned Beef 260g', 72],
  ['Canned Goods', 'Purefoods Corned Beef 150g', 48],
  ['Canned Goods', 'Purefoods Corned Beef 210g', 65],
  ['Canned Goods', 'CDO Karne Norte 150g', 38],
  ['Canned Goods', '555 Sardines in Tomato Sauce 155g', 25],
  ['Canned Goods', '555 Sardines in Tomato Sauce 425g', 52],
  ['Canned Goods', 'Ligo Sardines in Tomato Sauce 155g', 24],
  ['Canned Goods', 'Ligo Sardines in Tomato Sauce 425g', 50],
  ['Canned Goods', 'Mega Sardines in Tomato Sauce 155g', 25],
  ['Canned Goods', 'Mega Sardines in Tomato Sauce 425g', 52],
  ['Canned Goods', 'Young\'s Town Sardines 155g', 23],
  ['Canned Goods', 'Century Tuna Flakes in Oil 155g', 42],
  ['Canned Goods', 'Century Tuna Flakes in Oil 180g', 48],
  ['Canned Goods', 'Century Tuna Hot & Spicy 155g', 44],
  ['Canned Goods', 'San Marino Tuna Flakes 150g', 38],
  ['Canned Goods', '555 Tuna Flakes 155g', 36],
  ['Canned Goods', 'Fresca Tuna 175g', 35],
  ['Canned Goods', 'Spam Classic 250g', 135],
  ['Canned Goods', 'Spam Classic 340g', 195],
  ['Canned Goods', 'Maling Luncheon Meat 397g', 120],
  ['Canned Goods', 'CDO Meatloaf 150g', 32],
  ['Canned Goods', 'Holiday Beef Loaf 150g', 30],
  ['Canned Goods', 'Argentina Meatloaf 150g', 32],
  ['Canned Goods', 'Wow Ulam Caldereta 155g', 38],
  ['Canned Goods', 'Wow Ulam Mechado 155g', 38],
  ['Canned Goods', 'Wow Ulam Afritada 155g', 38],
  ['Canned Goods', 'Hunt\'s Pork & Beans 175g', 30],
  ['Canned Goods', 'Hunt\'s Pork & Beans 230g', 38],
  ['Canned Goods', 'Reno Liver Spread 85g', 32],
  ['Canned Goods', 'Reno Liver Spread 230g', 72],
  ['Canned Goods', 'Jolly Mushroom Pieces & Stems 115g', 28],

  ['Beverages', 'Coke Sakto 200ml', 15],
  ['Beverages', 'Coke Mismo 290ml', 20],
  ['Beverages', 'Coke 1.5L', 75],
  ['Beverages', 'Coke 1L', 60],
  ['Beverages', 'Coke 8oz (bote)', 12],
  ['Beverages', 'Royal Tru-Orange Mismo 290ml', 20],
  ['Beverages', 'Royal Tru-Orange 1.5L', 75],
  ['Beverages', 'Sprite Mismo 290ml', 20],
  ['Beverages', 'Sprite 1.5L', 75],
  ['Beverages', 'Mountain Dew Mismo 290ml', 20],
  ['Beverages', 'Pepsi 8oz (bote)', 12],
  ['Beverages', 'RC Cola 8oz (bote)', 10],
  ['Beverages', 'Zesto Orange 200ml', 12],
  ['Beverages', 'Zesto Mango 200ml', 12],
  ['Beverages', 'Zesto Apple 200ml', 12],
  ['Beverages', 'Minute Maid Fresh Apple 250ml', 15],
  ['Beverages', 'Tang Orange Sachet 25g', 20],
  ['Beverages', 'Tang Pineapple Sachet 25g', 20],
  ['Beverages', 'Nestea Iced Tea Lemon Sachet 25g', 22],
  ['Beverages', 'Nestea Apple Sachet 25g', 22],
  ['Beverages', 'C2 Apple 355ml', 30],
  ['Beverages', 'C2 Lemon 355ml', 30],
  ['Beverages', 'C2 Solo 230ml', 15],
  ['Beverages', 'Nature\'s Spring Water 350ml', 10],
  ['Beverages', 'Nature\'s Spring Water 500ml', 15],
  ['Beverages', 'Wilkins Distilled Water 500ml', 20],
  ['Beverages', 'Summit Water 500ml', 15],
  ['Beverages', 'Gatorade Blue Bolt 500ml', 45],
  ['Beverages', 'Sting Energy Drink 330ml', 25],
  ['Beverages', 'Cobra Energy Drink 350ml', 30],
  ['Beverages', 'Red Horse 500ml (bote)', 65],
  ['Beverages', 'San Mig Light 330ml', 60],
  ['Beverages', 'San Miguel Pale Pilsen 320ml', 55],
  ['Beverages', 'Emperador Light 350ml', 100],
  ['Beverages', 'Tanduay Ice Red Mirage 330ml', 45],
  ['Beverages', 'Nescafe 3-in-1 Original Twin Pack', 15],
  ['Beverages', 'Nescafe 3-in-1 Original Sachet', 8],
  ['Beverages', 'Nescafe 3-in-1 Creamylatte Sachet', 8],
  ['Beverages', 'Kopiko Brown 3-in-1 Sachet', 8],
  ['Beverages', 'Kopiko Black 3-in-1 Sachet', 10],
  ['Beverages', 'Kopiko Blanca Twin Pack', 15],
  ['Beverages', 'Great Taste White Twin Pack', 15],
  ['Beverages', 'Milo Sachet 22g', 12],
  ['Beverages', 'Bear Brand Swak Pack 33g', 12],
  ['Beverages', 'Energen Vanilla Sachet 40g', 10],
  ['Beverages', 'Alaska Evaporated Milk 154ml', 35],
  ['Beverages', 'Alaska Condensed Milk 168ml', 42],
  ['Beverages', 'Bear Brand Sterilized Milk 200ml', 40],
  ['Beverages', 'Yakult 80ml', 12],
  ['Beverages', 'Dutch Mill Delight 90ml', 12],

  ['Snacks', 'Piattos Cheese 40g', 18],
  ['Snacks', 'Piattos Cheese 85g', 35],
  ['Snacks', 'Nova Multigrain Chips 40g', 18],
  ['Snacks', 'Nova Multigrain Chips 78g', 35],
  ['Snacks', 'Vcut Spicy Barbecue 25g', 17],
  ['Snacks', 'Chippy Barbecue 35g', 10],
  ['Snacks', 'Chippy Chili & Cheese 35g', 10],
  ['Snacks', 'Chippy Red Hot 35g', 10],
  ['Snacks', 'Tortillos Barbecue 25g', 10],
  ['Snacks', 'Clover Chips Cheese 26g', 10],
  ['Snacks', 'Mr. Chips Nacho Cheese 28g', 10],
  ['Snacks', 'Cheese Ring 30g', 10],
  ['Snacks', 'Moby Caramel Puffs 20g', 8],
  ['Snacks', 'Oishi Prawn Crackers 24g', 10],
  ['Snacks', 'Oishi Fish Crackers 25g', 10],
  ['Snacks', 'Mang Juan Chicharon 30g', 10],
  ['Snacks', 'Martys Chicharon 30g', 10],
  ['Snacks', 'Boy Bawang Cornick Garlic 100g', 30],
  ['Snacks', 'Boy Bawang Cornick Chili Cheese 100g', 30],
  ['Snacks', 'Growers Honey Roasted Peanuts 80g', 20],
  ['Snacks', 'Ding Dong Mixed Nuts 100g', 28],
  ['Snacks', 'Nagaraya Cracker Nuts Coated 80g', 25],
  ['Snacks', 'Fish Crackers (Kropek) Pack', 10],
  ['Snacks', 'Kirei Yummy Flakes 20g', 8],
  ['Snacks', 'Roller Coaster 28g', 10],

  ['Biscuits and Bread', 'SkyFlakes Crackers 25g (3pcs)', 8],
  ['Biscuits and Bread', 'SkyFlakes Crackers 32g', 10],
  ['Biscuits and Bread', 'SkyFlakes Garlic 25g', 8],
  ['Biscuits and Bread', 'Fita Crackers 30g', 9],
  ['Biscuits and Bread', 'Rebisco Crackers 32g', 8],
  ['Biscuits and Bread', 'Hansel Sandwich Chocolate 31g', 10],
  ['Biscuits and Bread', 'Hansel Sandwich Milk 31g', 10],
  ['Biscuits and Bread', 'Combi Sandwich Chocolate 30g', 10],
  ['Biscuits and Bread', 'Cream-O Vanilla 30g', 10],
  ['Biscuits and Bread', 'Cream-O Chocolate 30g', 10],
  ['Biscuits and Bread', 'Oreo 3pcs Pack', 12],
  ['Biscuits and Bread', 'Presto Creams Peanut Butter 30g', 10],
  ['Biscuits and Bread', 'Magic Creams Junior Chocolate 28g', 8],
  ['Biscuits and Bread', 'Crix Cinnamon 25g', 8],
  ['Biscuits and Bread', 'Marie Biscuit 30g', 8],
  ['Biscuits and Bread', 'Sunflower Crackers 30g', 8],
  ['Biscuits and Bread', 'Pandesal (per piece)', 3],
  ['Biscuits and Bread', 'Tasty Bread (loaf)', 45],
  ['Biscuits and Bread', 'Mamon (per piece)', 15],
  ['Biscuits and Bread', 'Ensaymada (per piece)', 12],
  ['Biscuits and Bread', 'Nissin Wafer Choco 30g', 10],
  ['Biscuits and Bread', 'Bingo Cookie Sandwich 28g', 9],

  ['Instant Noodles', 'Lucky Me! Pancit Canton Original 60g', 16],
  ['Instant Noodles', 'Lucky Me! Pancit Canton Kalamansi 60g', 16],
  ['Instant Noodles', 'Lucky Me! Pancit Canton Chilimansi 60g', 16],
  ['Instant Noodles', 'Lucky Me! Pancit Canton Extra Hot 60g', 16],
  ['Instant Noodles', 'Lucky Me! Pancit Canton Sweet & Spicy 60g', 16],
  ['Instant Noodles', 'Lucky Me! Instant Mami Beef 55g', 12],
  ['Instant Noodles', 'Lucky Me! Instant Mami Chicken 55g', 12],
  ['Instant Noodles', 'Lucky Me! Supreme La Paz Batchoy 65g', 22],
  ['Instant Noodles', 'Lucky Me! Batchoy 55g', 12],
  ['Instant Noodles', 'Nissin Cup Noodles Beef 40g', 28],
  ['Instant Noodles', 'Nissin Cup Noodles Seafood 40g', 28],
  ['Instant Noodles', 'Quickchow Beef 55g', 10],
  ['Instant Noodles', 'Quickchow Chicken 55g', 10],
  ['Instant Noodles', 'Payless Instant Mami Beef 55g', 9],
  ['Instant Noodles', 'Payless Pancit Canton 60g', 14],
  ['Instant Noodles', 'Ho-Mi Instant Mami Chicken 55g', 9],

  ['Condiments', 'Silver Swan Soy Sauce 100ml Pouch', 10],
  ['Condiments', 'Silver Swan Soy Sauce 385ml', 28],
  ['Condiments', 'Datu Puti Soy Sauce 100ml Pouch', 10],
  ['Condiments', 'Datu Puti Soy Sauce 385ml', 28],
  ['Condiments', 'Datu Puti Vinegar 100ml Pouch', 9],
  ['Condiments', 'Datu Puti Vinegar 385ml', 25],
  ['Condiments', 'Silver Swan Vinegar 385ml', 25],
  ['Condiments', 'UFC Banana Catsup 100g Pouch', 12],
  ['Condiments', 'UFC Banana Catsup 320g', 32],
  ['Condiments', 'Mang Tomas All-Around Sarsa 100g', 18],
  ['Condiments', 'Mang Tomas All-Around Sarsa 325g', 42],
  ['Condiments', 'Del Monte Tomato Ketchup 100g Pouch', 15],
  ['Condiments', 'Magic Sarap 8g Sachet', 5],
  ['Condiments', 'Maggi Magic Sarap 16g', 10],
  ['Condiments', 'Knorr Sinigang sa Sampalok Original 22g', 18],
  ['Condiments', 'Knorr Sinigang sa Sampalok Gabi 22g', 18],
  ['Condiments', 'Knorr Broth Cube Chicken 10g', 6],
  ['Condiments', 'Knorr Broth Cube Pork 10g', 6],
  ['Condiments', 'Ajinomoto Vetsin 11g', 3],
  ['Condiments', 'Cooking Oil (per 100ml takal)', 15],
  ['Condiments', 'Baguio Oil 250ml', 45],
  ['Condiments', 'Minola Cooking Oil 1L', 130],
  ['Condiments', 'Salt 100g Pack', 10],
  ['Condiments', 'Iodized Salt 250g', 15],
  ['Condiments', 'Brown Sugar (per 1/4 kg)', 22],
  ['Condiments', 'White Sugar (per 1/4 kg)', 25],
  ['Condiments', 'Pepper Powder Sachet', 5],
  ['Condiments', 'UFC Fish Sauce (Patis) 100ml', 12],

  ['Rice and Grains', 'Bigas (per kilo) Regular', 55],
  ['Rice and Grains', 'Bigas (per kilo) Sinandomeng', 60],
  ['Rice and Grains', 'Bigas (per kilo) Dinorado', 65],
  ['Rice and Grains', 'Bigas (per 1/4 kilo)', 15],
  ['Rice and Grains', 'Bigas (per 1/2 kilo)', 30],
  ['Rice and Grains', 'Corn Grits (per kilo)', 50],
  ['Rice and Grains', 'Mongo 250g', 35],
  ['Rice and Grains', 'Munggo 500g', 65],
  ['Rice and Grains', 'Dried Tuyo (per 100g)', 25],
  ['Rice and Grains', 'Dried Danggit (per 100g)', 40],
  ['Rice and Grains', 'Egg (per piece)', 9],
  ['Rice and Grains', 'Egg (per tray 30pcs)', 255],

  ['Personal Care', 'Sunsilk Shampoo Pink Sachet 15ml', 7],
  ['Personal Care', 'Sunsilk Shampoo Green Sachet 15ml', 7],
  ['Personal Care', 'Cream Silk Conditioner Pink Sachet 10ml', 8],
  ['Personal Care', 'Head & Shoulders Sachet 12ml', 9],
  ['Personal Care', 'Palmolive Shampoo Sachet 15ml', 8],
  ['Personal Care', 'Pantene Shampoo Sachet 12ml', 8],
  ['Personal Care', 'Rejoice Shampoo Sachet 15ml', 7],
  ['Personal Care', 'Safeguard Soap 60g', 25],
  ['Personal Care', 'Safeguard Soap 135g', 45],
  ['Personal Care', 'Palmolive Soap 55g', 25],
  ['Personal Care', 'Bioderm Soap 60g', 28],
  ['Personal Care', 'Silka Papaya Soap 65g', 25],
  ['Personal Care', 'Kojie San Soap 65g', 50],
  ['Personal Care', 'Colgate Toothpaste Sachet 22g', 10],
  ['Personal Care', 'Colgate Toothpaste 40g', 35],
  ['Personal Care', 'Close-Up Toothpaste 40g', 35],
  ['Personal Care', 'Hapee Toothpaste 30g', 20],
  ['Personal Care', 'Toothbrush', 25],
  ['Personal Care', 'Modess Sanitary Napkin with Wings (2pcs)', 18],
  ['Personal Care', 'Sisters Sanitary Napkin (2pcs)', 10],
  ['Personal Care', 'Whisper Sanitary Napkin (2pcs)', 18],
  ['Personal Care', 'Pampers Baby Dry Diaper (per piece)', 15],
  ['Personal Care', 'EQ Diaper (per piece)', 10],
  ['Personal Care', 'Johnson\'s Baby Powder 25g', 20],
  ['Personal Care', 'Cotton Buds Small Pack', 10],
  ['Personal Care', 'Alcohol 70% 60ml', 20],
  ['Personal Care', 'Alcohol 70% 150ml', 40],
  ['Personal Care', 'Efficascent Oil 25ml', 35],
  ['Personal Care', 'Green Cross Alcohol 250ml', 55],
  ['Personal Care', 'Katinko Ointment 10g', 35],
  ['Personal Care', 'Vicks Vaporub 10g', 45],
  ['Personal Care', 'Betadine 15ml', 45],

  ['Household Supplies', 'Surf Powder Detergent 70g', 10],
  ['Household Supplies', 'Tide Powder Detergent 70g', 12],
  ['Household Supplies', 'Ariel Powder Detergent 70g', 14],
  ['Household Supplies', 'Pride Powder Detergent 70g', 10],
  ['Household Supplies', 'Wings Powder Detergent 70g', 10],
  ['Household Supplies', 'Downy Fabric Conditioner Sachet 23ml', 7],
  ['Household Supplies', 'Zonrox Bleach 100ml Sachet', 12],
  ['Household Supplies', 'Zonrox Bleach 250ml', 25],
  ['Household Supplies', 'Joy Dishwashing Liquid 18ml Sachet', 7],
  ['Household Supplies', 'Joy Dishwashing Liquid 45ml', 15],
  ['Household Supplies', 'Smart Dishwashing Paste Sachet', 7],
  ['Household Supplies', 'Scotch Brite Scrub Pad', 20],
  ['Household Supplies', 'Garbage Bag Small (per piece)', 5],
  ['Household Supplies', 'Garbage Bag Medium (per piece)', 10],
  ['Household Supplies', 'Matchbox (Kahit Ano)', 4],
  ['Household Supplies', 'Lighter (Cricket)', 25],
  ['Household Supplies', 'Candle Small (Esperma)', 5],
  ['Household Supplies', 'Candle Big (Esperma)', 20],
  ['Household Supplies', 'Mosquito Coil (Katol) 3pcs', 15],
  ['Household Supplies', 'Baygon Spray 250ml', 120],
  ['Household Supplies', 'Toilet Paper (per roll)', 15],
  ['Household Supplies', 'Tissue Pack', 10],

  ['Frozen Products', 'Ice Tubig (Ice Candy/Ice) Small', 2],
  ['Frozen Products', 'Ice Bag Small', 5],
  ['Frozen Products', 'Ice Bag Medium', 10],
  ['Frozen Products', 'Hotdog Regular (per piece)', 12],
  ['Frozen Products', 'Tender Juicy Hotdog (per piece)', 15],
  ['Frozen Products', 'Tocino (per 1/4 kg)', 70],
  ['Frozen Products', 'Longganisa (per 1/4 kg)', 65],
  ['Frozen Products', 'Frozen Lumpia Shanghai (per pack)', 60],

  ['School Supplies', 'Bond Paper Short (per piece)', 1],
  ['School Supplies', 'Bond Paper Long (per piece)', 2],
  ['School Supplies', 'Yellow Pad Paper (per sheet)', 2],
  ['School Supplies', 'Notebook Small', 20],
  ['School Supplies', 'Notebook Big (Composition)', 35],
  ['School Supplies', 'Ballpen (HBW/Panda)', 10],
  ['School Supplies', 'Pencil (Mongol)', 10],
  ['School Supplies', 'Eraser', 5],
  ['School Supplies', 'Sharpener', 5],
  ['School Supplies', 'Crayons 8pcs', 35],
  ['School Supplies', 'Ruler 12 inch', 15],
  ['School Supplies', 'Elmer\'s Glue Small', 20],
  ['School Supplies', 'Scotch Tape Small', 15],
  ['School Supplies', 'Brown Envelope Short', 5],
  ['School Supplies', 'Brown Envelope Long', 7],
  ['School Supplies', 'Plastic Cover (per roll/meter)', 20],
  ['School Supplies', 'Index Card 1/2', 2],

  ['Other Products', 'Marlboro Red (per stick)', 10],
  ['Other Products', 'Marlboro Red (per pack)', 180],
  ['Other Products', 'Mighty Red (per stick)', 8],
  ['Other Products', 'Mighty Red (per pack)', 130],
  ['Other Products', 'Fortune (per stick)', 8],
  ['Other Products', 'More Menthol (per stick)', 8],
  ['Other Products', 'Candy (per piece)', 1],
  ['Other Products', 'Maxx Candy (per piece)', 2],
  ['Other Products', 'White Rabbit Candy (per piece)', 2],
  ['Other Products', 'Potchi Gummy (per piece)', 1],
  ['Other Products', 'X.O. Candy (per piece)', 1],
  ['Other Products', 'Menthos (per piece)', 2],
  ['Other Products', 'Fres Candy (per piece)', 1],
  ['Other Products', 'Snow Bear Candy (per piece)', 1],
  ['Other Products', 'VFresh Gum (per piece)', 1],
  ['Other Products', 'Judge Chewing Gum (per piece)', 1],
  ['Other Products', 'Double Mint Gum (per piece)', 2],
  ['Other Products', 'Cellphone Load Smart P30', 32],
  ['Other Products', 'Cellphone Load Globe P30', 32],
  ['Other Products', 'Cellphone Load TNT P30', 32],
  ['Other Products', 'Cellphone Load TM P30', 32],
  ['Other Products', 'Sim Card Smart', 40],
  ['Other Products', 'Sim Card Globe', 40],
  ['Other Products', 'Sim Card TNT', 40],
  ['Other Products', 'Sim Card TM', 40],
  ['Other Products', 'AA Battery (per piece)', 20],
  ['Other Products', 'AAA Battery (per piece)', 18],
  ['Other Products', 'Plastic Sando Bag Small', 1],
  ['Other Products', 'Plastic Sando Bag Medium', 2],
  ['Other Products', 'Hair Tie (Ponytail)', 5],
  ['Other Products', 'Safety Pin (per piece)', 2],
  ['Other Products', 'Rubber Band Small Pack', 10],
];

function productImageUrl(name, categoryName) {
  const label = encodeURIComponent(name.slice(0, 42));
  const palettes = {
    'Canned Goods': 'fef3c7/b45309',
    'Beverages': 'dbeafe/1d4ed8',
    'Snacks': 'ffedd5/c2410c',
    'Biscuits and Bread': 'fef9c3/a16207',
    'Instant Noodles': 'fee2e2/b91c1c',
    'Condiments': 'ecfccb/4d7c0f',
    'Rice and Grains': 'f5f5f4/57534e',
    'Personal Care': 'fce7f3/be185d',
    'Household Supplies': 'e0f2fe/0369a1',
    'Frozen Products': 'cffafe/0e7490',
    'School Supplies': 'ede9fe/6d28d9',
    'Other Products': 'e2e8f0/334155',
  };
  const colors = palettes[categoryName] || 'eef4ff/2563eb';
  return `https://placehold.co/600x600/${colors}?text=${label}&font=source-sans-pro`;
}

function seedProducts(categories) {
  const createdAt = nowIso();
  const byName = new Map(categories.map((category) => [category.name, category.id]));

  return DEFAULT_PRODUCTS.map(([categoryName, name, price], index) => ({
    id: uid(),
    name,
    description: null,
    price: Number(Number(price).toFixed(2)),
    category_id: byName.get(categoryName) || null,
    image_url: productImageUrl(name, categoryName),
    image_path: null,
    is_featured: index < 12,
    is_published: true,
    price_updated_at: createdAt,
    created_at: createdAt,
    updated_at: createdAt,
  })).filter((product) => product.category_id);
}

function emptyDocument() {
  const categories = seedCategories();
  return {
    schemaVersion: SCHEMA_VERSION,
    catalogSeedVersion: CATALOG_SEED_VERSION,
    updatedAt: nowIso(),
    products: seedProducts(categories),
    categories,
    priceHistory: [],
  };
}

function clone(value) {
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(value);
    } catch {
      /* fall through */
    }
  }
  return JSON.parse(JSON.stringify(value));
}

/**
 * Make sure a document has every expected array/field without reseeding
 * (so an intentionally emptied catalog stays empty).
 */
function normalize(doc) {
  const base = doc && typeof doc === 'object' ? doc : {};
  return {
    schemaVersion: SCHEMA_VERSION,
    catalogSeedVersion: Number(base.catalogSeedVersion) || 0,
    updatedAt: base.updatedAt || nowIso(),
    products: Array.isArray(base.products) ? base.products : [],
    categories: Array.isArray(base.categories) ? base.categories : [],
    priceHistory: Array.isArray(base.priceHistory) ? base.priceHistory : [],
  };
}

function mergeDefaultCatalog(doc) {
  const next = normalize(doc);
  if (next.catalogSeedVersion >= CATALOG_SEED_VERSION) return { doc: next, changed: false };

  let changed = false;
  const bySlug = new Map(next.categories.map((c) => [c.slug || slugify(c.name), c]));
  const timestamp = nowIso();

  PREDEFINED_CATEGORIES.forEach((name, index) => {
    const slug = slugify(name);
    if (!bySlug.has(slug)) {
      const category = {
        id: uid(),
        name,
        slug,
        sort_order: index + 1,
        created_at: timestamp,
        updated_at: timestamp,
      };
      next.categories.push(category);
      bySlug.set(slug, category);
      changed = true;
    }
  });

  const byCategoryName = new Map(next.categories.map((c) => [c.name, c.id]));
  const byProductName = new Map(next.products.map((p) => [String(p.name || '').trim().toLowerCase(), p]));

  DEFAULT_PRODUCTS.forEach(([categoryName, name, price], index) => {
    const key = name.trim().toLowerCase();
    const categoryId = byCategoryName.get(categoryName);
    if (!categoryId) return;
    const existing = byProductName.get(key);

    if (!existing) {
      const product = {
        id: uid(),
        name,
        description: null,
        price: Number(Number(price).toFixed(2)),
        category_id: categoryId,
        image_url: productImageUrl(name, categoryName),
        image_path: null,
        is_featured: index < 12,
        is_published: true,
        price_updated_at: timestamp,
        created_at: timestamp,
        updated_at: timestamp,
      };
      next.products.push(product);
      byProductName.set(key, product);
      changed = true;
    } else if (!existing.image_url) {
      existing.image_url = productImageUrl(name, categoryName);
      existing.updated_at = timestamp;
      changed = true;
    }
  });

  next.catalogSeedVersion = CATALOG_SEED_VERSION;
  if (changed) next.updatedAt = timestamp;
  return { doc: next, changed: true };
}

/* -------------------------------------------------------------------------- */
/* Storage backend (IndexedDB with localStorage fallback)                     */
/* -------------------------------------------------------------------------- */

let dbPromise = null;

function getDatabase() {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

function readFromIndexedDb(db) {
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const request = tx.objectStore(STORE_NAME).get(DOC_KEY);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function writeToIndexedDb(db, doc) {
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(doc, DOC_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Could not save data.'));
      tx.onabort = () => reject(tx.error || new Error('Could not save data.'));
    } catch (err) {
      reject(err);
    }
  });
}

function readFromLocalStorage() {
  try {
    const raw = window.localStorage.getItem(LS_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeToLocalStorage(doc) {
  try {
    window.localStorage.setItem(LS_KEY, JSON.stringify(doc));
  } catch (err) {
    throw new Error(
      'Could not save data to browser storage. It may be full — try removing large images or exporting a backup.'
    );
  }
}

/* -------------------------------------------------------------------------- */
/* Public API                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Read the whole catalog document. Seeds default categories on first run.
 */
export async function readDocument() {
  const existing = await readRawDocument();
  if (!existing) {
    const seeded = emptyDocument();
    await writeDocument(seeded);
    return seeded;
  }

  const { doc, changed } = mergeDefaultCatalog(existing);
  if (changed || (existing.catalogSeedVersion || 0) !== doc.catalogSeedVersion) {
    await writeDocument(doc);
  }
  return doc;
}

async function writeDocument(doc) {
  const payload = { ...normalize(doc), updatedAt: nowIso() };
  const db = await getDatabase();
  if (db) {
    await writeToIndexedDb(db, payload);
  } else {
    writeToLocalStorage(payload);
  }
  if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
    navigator.storage.persist().catch(() => {});
  }
  return payload;
}

async function readRawDocument() {
  const db = await getDatabase();
  if (db) {
    const existing = await readFromIndexedDb(db);
    return existing ? normalize(existing) : null;
  }
  const existing = readFromLocalStorage();
  return existing ? normalize(existing) : null;
}

/**
 * Read, mutate, and persist the document in one step.
 * `mutator` receives a writable copy and its return value is passed back.
 */
export async function updateDocument(mutator) {
  const current = await readDocument();
  const draft = clone(current);
  const result = await mutator(draft);
  await writeDocument(draft);
  return result;
}

/**
 * A frozen snapshot of the catalog for rendering.
 */
export async function readSnapshot() {
  return readDocument();
}

/**
 * Build a portable backup object.
 */
export async function buildBackup() {
  const doc = await readDocument();
  return {
    app: APP_ID,
    schemaVersion: SCHEMA_VERSION,
    exportedAt: nowIso(),
    categories: doc.categories,
    products: doc.products,
    priceHistory: doc.priceHistory,
  };
}

function extractPayload(input) {
  if (!input || typeof input !== 'object') {
    throw new Error('That backup file is not valid JSON data.');
  }
  const source = input.data && typeof input.data === 'object' ? input.data : input;
  const products = Array.isArray(source.products) ? source.products : null;
  const categories = Array.isArray(source.categories) ? source.categories : null;
  const priceHistory = Array.isArray(source.priceHistory)
    ? source.priceHistory
    : Array.isArray(source.price_history)
      ? source.price_history
      : [];

  if (!products && !categories) {
    throw new Error(
      'This backup is missing products and categories. Make sure you selected a Vilma Store backup file.'
    );
  }

  return {
    products: products || [],
    categories: categories || [],
    priceHistory,
  };
}

/**
 * Import a backup object. mode = 'replace' (default) or 'merge'.
 * Returns the counts that were written.
 */
export async function importBackup(input, mode = 'replace') {
  const incoming = extractPayload(input);

  const result = await updateDocument((doc) => {
    if (mode === 'merge') {
      const categoryMap = new Map(doc.categories.map((c) => [c.id, c]));
      incoming.categories.forEach((cat) => {
        if (cat && cat.id) categoryMap.set(cat.id, cat);
      });
      doc.categories = Array.from(categoryMap.values());
      doc.categories.sort(
        (a, b) => (a.sort_order ?? 999) - (b.sort_order ?? 999)
      );

      const productMap = new Map(doc.products.map((p) => [p.id, p]));
      incoming.products.forEach((product) => {
        if (product && product.id) productMap.set(product.id, product);
      });
      doc.products = Array.from(productMap.values());

      const historyMap = new Map(doc.priceHistory.map((h) => [h.id, h]));
      incoming.priceHistory.forEach((entry) => {
        if (entry && entry.id) historyMap.set(entry.id, entry);
      });
      doc.priceHistory = Array.from(historyMap.values());
    } else {
      doc.categories = incoming.categories;
      doc.products = incoming.products;
      doc.priceHistory = incoming.priceHistory;
    }
    return {
      products: doc.products.length,
      categories: doc.categories.length,
      priceHistory: doc.priceHistory.length,
    };
  });

  return result;
}

/**
 * Wipe everything and start again with the default categories.
 */
export async function clearAllData() {
  const fresh = emptyDocument();
  await writeDocument(fresh);
  return fresh;
}
