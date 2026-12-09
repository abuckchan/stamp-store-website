// ================================================================
// GLOBAL STATE
// ================================================================
let currentTheme = 'all';
let currentDenom = 'all';
let currentSort = 'default';
let priceMin = null;
let priceMax = null;
let currentShipLocation = 'cn'; // 'cn' or 'us'
let currentPage = 1;
let pageSize = 10;
let totalProducts = [];
let searchQuery = '';

// ================================================================
// THEME LABELS
// ================================================================
const THEME_LABELS = {
  all: 'All Stamps',
  patriotic: '🇺🇸 Patriotic',
  holiday: '🎄 Holiday',
  wedding: '💍 Wedding',
  animals: '🐾 Animals & Nature',
  commemorative: '🏅 Commemorative',
  history: '🏛️ History & Heritage',
  science: '🔭 Science & Space',
  kids: '🧒 Kids',
  love: '❤️ Love',
  celebrations: '🎉 Celebrations',
  'fruits-flowers': '🌸 Fruits & Flowers',
  fundraising: '💜 Fundraising',
  sports: '⚽ Sports',
  people: '👤 People & Figures',
  landmarks: '🏰 Landmarks',
  floral: '🌺 Floral',
  popculture: '🎮 Pop Culture',
  other: '📛 Other',
};

const DENOM_LABELS = {
  all: 'All Values',
  forever: '⭐ Forever ($0.73)',
  'two-oz': '✉️ Two-Ounce ($0.92)',
  'three-oz': '📨 Three-Ounce ($1.16)',
  postcard: '📬 Postcard ($0.53)',
  priority: '📦 Priority Mail',
  semipostal: '💜 Semi-Postal ($0.85)',
  international: '🌍 International ($1.55)',
  'nonmachinable': '✉️ Non-Machinable ($1.12)',
};

// ================================================================
// PRODUCT DATA — 200 products from CSV
// ================================================================
// 商品规格模板：每种产品的可选档位（label 显示用，qty 用于按比例算价）
const VARIANT_SETS = {
  'sheets_100_500_1000': [{ label: '100 Stamps (5 Sheets)', qty: 100 }, { label: '500 Stamps (25 Sheets)', qty: 500 }, { label: '1000 Stamps (50 Sheets)', qty: 1000 }],
  'rolls_1_5_10': [{ label: '1 Roll (100 Stamps)', qty: 100 }, { label: '5 Rolls (500 Stamps)', qty: 500 }, { label: '10 Rolls (1000 Stamps)', qty: 1000 }],
  'sheets_90_450_900': [{ label: '90 Stamps (5 Sheets)', qty: 90 }, { label: '450 Stamps (25 Sheets)', qty: 450 }, { label: '900 Stamps (50 Sheets)', qty: 900 }],
  'sheets_100_250_500': [{ label: '100 Stamps (10 Sheets)', qty: 100 }, { label: '250 Stamps (25 Sheets)', qty: 250 }, { label: '500 Stamps (50 Sheets)', qty: 500 }],
  'sheets_20_60_200': [{ label: '20 Stamps (5 Sheets)', qty: 20 }, { label: '60 Stamps (15 Sheets)', qty: 60 }, { label: '200 Stamps (50 Sheets)', qty: 200 }],
  'sheets_20_200_2000': [{ label: '20 Stamps (5 Sheets)', qty: 20 }, { label: '200 Stamps (50 Sheets)', qty: 200 }, { label: '2000 Stamps (500 Sheets)', qty: 2000 }],
  'sheets_75_750_7500': [{ label: '75 Stamps (5 Sheets)', qty: 75 }, { label: '750 Stamps (50 Sheets)', qty: 750 }, { label: '7500 Stamps (500 Sheets)', qty: 7500 }],
  'sheets_20_100_200': [{ label: '20 Stamps (5 Sheets)', qty: 20 }, { label: '100 Stamps (25 Sheets)', qty: 100 }, { label: '200 Stamps (50 Sheets)', qty: 200 }],
  'sheets_20_200': [{ label: '20 Stamps (5 Sheets)', qty: 20 }, { label: '200 Stamps (50 Sheets)', qty: 200 }],
  'sheets_20_40_200': [{ label: '20 Stamps (5 Sheets)', qty: 20 }, { label: '40 Stamps (10 Sheets)', qty: 40 }, { label: '200 Stamps (50 Sheets)', qty: 200 }],
  'sheets_4_8_20': [{ label: '4 Stamps (1 Sheet)', qty: 4 }, { label: '8 Stamps (2 Sheets)', qty: 8 }, { label: '20 Stamps (5 Sheets)', qty: 20 }],
  'sheets_100_500_1000_b': [{ label: '100 Stamps (10 Sheets)', qty: 100 }, { label: '500 Stamps (50 Sheets)', qty: 500 }, { label: '1000 Stamps (100 Sheets)', qty: 1000 }],
  'books_100_500_1000': [{ label: '100 Stamps (5 Books)', qty: 100 }, { label: '500 Stamps (25 Books)', qty: 500 }, { label: '1000 Stamps (50 Books)', qty: 1000 }],
  'sheets_120_300_600': [{ label: '120 Stamps (10 Sheets)', qty: 120 }, { label: '300 Stamps (25 Sheets)', qty: 300 }, { label: '600 Stamps (50 Sheets)', qty: 600 }],
  'sheets_60_300_600': [{ label: '60 Stamps (5 Sheets)', qty: 60 }, { label: '300 Stamps (25 Sheets)', qty: 300 }, { label: '600 Stamps (50 Sheets)', qty: 600 }],
  'sheets_80_400_800': [{ label: '80 Stamps (5 Sheets)', qty: 80 }, { label: '400 Stamps (25 Sheets)', qty: 400 }, { label: '800 Stamps (50 Sheets)', qty: 800 }],
  'sheets_50_250_500': [{ label: '50 Stamps (5 Sheets)', qty: 50 }, { label: '250 Stamps (25 Sheets)', qty: 250 }, { label: '500 Stamps (50 Sheets)', qty: 500 }],
  'sheets_75_375_750': [{ label: '75 Stamps (5 Sheets)', qty: 75 }, { label: '375 Stamps (25 Sheets)', qty: 375 }, { label: '750 Stamps (50 Sheets)', qty: 750 }],
};

// 起始价（$5 中国仓 / $15 美国仓）默认对应每个模板的第一档，即 5 sheets。
// 个别模板第一档不足 5 sheets（如小版张 1 Sheet），需显式指定“5 sheets 档”作为定价基准，
// 保证票价按 5 sheets 起算，而不是按 1 sheet。
const PRICE_BASE_INDEX = {
  'sheets_4_8_20': 2   // 20 Stamps (5 Sheets) → $5 / $15
};
function getPriceBaseIndex(vs) { return PRICE_BASE_INDEX[vs] ?? 0; }

const PRODUCTS = [
  { id: 1, theme: 'people', denom: 'forever', img: 'images/001.jpg', name: '2025 First-Class Forever Stamp – Betty White', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-25-001-CN', price: '5.00' }, us: { sku: 'STAMP-25-001-US', price: '15.00' } },
  { id: 2, theme: 'holiday', denom: 'forever', img: 'images/002.jpg', name: '2024 First-Class Forever Stamps – Holiday Joy', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-24-003-CN', price: '5.00' }, us: { sku: 'STAMP-24-003-US', price: '15.00' } },
  { id: 3, theme: 'holiday', denom: 'forever', img: 'images/003.webp', name: '2025 Holiday Cheer – Cardinals, Wreath, Holly & Poinsettia Designs, First-Class Postage', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-25-005-CN', price: '5.00' }, us: { sku: 'STAMP-25-005-US', price: '15.00' } },
  { id: 4, theme: 'patriotic', denom: 'forever', img: 'images/004.webp', name: '2025 U.S. Flag – Patriotic Symbol, First-Class Postage', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-25-007-CN', price: '5.00' }, us: { sku: 'STAMP-25-007-US', price: '15.00' } },
  { id: 5, theme: 'patriotic', denom: 'forever', img: 'images/005.webp', name: '2025 U.S. Flags Forever First Class Postage Stamps', desc: '', vs: 'rolls_1_5_10', cn: { sku: 'STAMP-25-009-CN', price: '5.00' }, us: { sku: 'STAMP-25-009-US', price: '15.00' } },
  { id: 6, theme: 'holiday', denom: 'forever', img: 'images/006.webp', name: '2024 Kwanzaa Forever First Class Postage Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-24-011-CN', price: '5.00' }, us: { sku: 'STAMP-24-011-US', price: '15.00' } },
  { id: 7, theme: 'holiday', denom: 'forever', img: 'images/007.webp', name: '2024 Carnival Nights Forever First Class Postage Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-24-013-CN', price: '5.00' }, us: { sku: 'STAMP-24-013-US', price: '15.00' } },
  { id: 8, theme: 'popculture', denom: 'forever', img: 'images/008.webp', name: '2024 Dungeons & Dragons Stamps Forever First Class Postage Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-24-015-CN', price: '5.00' }, us: { sku: 'STAMP-24-015-US', price: '15.00' } },
  { id: 9, theme: 'animals', denom: 'forever', img: 'images/009.webp', name: '2024 Protect Sea Turtles Forever First Class Postage Stamps', desc: '', vs: 'sheets_90_450_900', cn: { sku: 'STAMP-24-017-CN', price: '5.00' }, us: { sku: 'STAMP-24-017-US', price: '15.00' } },
  { id: 10, theme: 'animals', denom: 'forever', img: 'images/010.webp', name: '2024 Horses Forever First Class Postage Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-24-019-CN', price: '5.00' }, us: { sku: 'STAMP-24-019-US', price: '15.00' } },
  { id: 11, theme: 'patriotic', denom: 'forever', img: 'images/011.webp', name: '2024 U.S. Flags Forever First Class Postage Stamps', desc: '', vs: 'rolls_1_5_10', cn: { sku: 'STAMP-24-021-CN', price: '5.00' }, us: { sku: 'STAMP-24-021-US', price: '15.00' } },
  { id: 12, theme: 'patriotic', denom: 'forever', img: 'images/012.webp', name: '2024 U.S. Flags Forever First Class Postage Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-24-023-CN', price: '5.00' }, us: { sku: 'STAMP-24-023-US', price: '15.00' } },
  { id: 13, theme: 'landmarks', denom: 'forever', img: 'images/013.webp', name: '2021 Mid Atlantic Lighthouses Forever First Class Postage Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-21-025-CN', price: '5.00' }, us: { sku: 'STAMP-21-025-US', price: '15.00' } },
  { id: 14, theme: 'wedding', denom: 'two-oz', img: 'images/014.jpg', name: '2024 Wedding Blooms Two Ounce Forever First Class Postage Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-24-027-CN', price: '5.00' }, us: { sku: 'STAMP-24-027-US', price: '15.00' } },
  { id: 15, theme: 'wedding', denom: 'two-oz', img: 'images/015.webp', name: 'Two-Ounce Stamps 2015 Yes, I Do – Wedding Invitation, First-Class Postage', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-15-029-CN', price: '5.00' }, us: { sku: 'STAMP-15-029-US', price: '15.00' } },
  { id: 16, theme: 'animals', denom: 'forever', img: 'images/016.webp', name: '2006 Common Buckeye Butterfly First Class Postage Stamps', desc: '', vs: 'sheets_100_250_500', cn: { sku: 'STAMP-06-031-CN', price: '5.00' }, us: { sku: 'STAMP-06-031-US', price: '15.00' } },
  { id: 17, theme: 'patriotic', denom: 'forever', img: 'images/017.webp', name: '2013 A Flag for All Seasons Forever First Class Postage Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-13-033-CN', price: '5.00' }, us: { sku: 'STAMP-13-033-US', price: '15.00' } },
  { id: 18, theme: 'science', denom: 'priority', img: 'images/018.webp', name: '2024 Pillars of Creation and Cosmic Priority Mail Postage Stamps', desc: '', vs: 'sheets_20_60_200', cn: { sku: 'STAMP-24-035-CN', price: '5.00' }, us: { sku: 'STAMP-24-035-US', price: '15.00' } },
  { id: 19, theme: 'floral', denom: 'forever', img: 'images/019.webp', name: '2023 $10 Floral Geometry Forever First Class Postage Stamp', desc: '', vs: 'sheets_20_200_2000', cn: { sku: 'STAMP-23-037-CN', price: '5.00' }, us: { sku: 'STAMP-23-037-US', price: '15.00' } },
  { id: 20, theme: 'people', denom: 'forever', img: 'images/020.webp', name: '2023 John Lewis Forever First Class Postage Stamps', desc: '', vs: 'sheets_75_750_7500', cn: { sku: 'STAMP-23-039-CN', price: '5.00' }, us: { sku: 'STAMP-23-039-US', price: '15.00' } },
  { id: 21, theme: 'commemorative', denom: 'forever', img: 'images/021.webp', name: '2022 Palace of Fine Arts Express Priority Stamps', desc: '', vs: 'sheets_20_100_200', cn: { sku: 'STAMP-22-041-CN', price: '5.00' }, us: { sku: 'STAMP-22-041-US', price: '15.00' } },
  { id: 22, theme: 'floral', denom: 'forever', img: 'images/022.webp', name: '2022 $2 Floral Geometry Forever First Class Postage Stamp', desc: '', vs: 'sheets_100_250_500', cn: { sku: 'STAMP-22-043-CN', price: '5.00' }, us: { sku: 'STAMP-22-043-US', price: '15.00' } },
  { id: 23, theme: 'floral', denom: 'forever', img: 'images/023.webp', name: '2022 $5 Floral Geometry Forever First Class Postage Stamp', desc: '', vs: 'sheets_20_200', cn: { sku: 'STAMP-22-045-CN', price: '5.00' }, us: { sku: 'STAMP-22-045-US', price: '15.00' } },
  { id: 24, theme: 'commemorative', denom: 'priority', img: 'images/024.webp', name: '2021 USPS Castillo de San Marcos Priority Mail Postage Stamps', desc: '', vs: 'sheets_20_40_200', cn: { sku: 'STAMP-21-047-CN', price: '5.00' }, us: { sku: 'STAMP-21-047-US', price: '15.00' } },
  { id: 25, theme: 'holiday', denom: 'forever', img: 'images/025.webp', name: '2020 Kwanzaa Forever First Class Postage Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-20-049-CN', price: '5.00' }, us: { sku: 'STAMP-20-049-US', price: '15.00' } },
  { id: 26, theme: 'commemorative', denom: 'forever', img: 'images/026.webp', name: '2020 Grand Island Ice Cave Express Priority Stamps', desc: '', vs: 'sheets_4_8_20', cn: { sku: 'STAMP-20-051-CN', price: '5.00' }, us: { sku: 'STAMP-20-051-US', price: '15.00' } },
  { id: 27, theme: 'wedding', denom: 'forever', img: 'images/027.jpg', name: '2017 Wedding Series Celebration Boutonniere Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-17-053-CN', price: '5.00' }, us: { sku: 'STAMP-17-053-US', price: '15.00' } },
  { id: 28, theme: 'commemorative', denom: 'other', img: 'images/028.webp', name: '2017 Global Green Succulent Stamps', desc: '', vs: 'sheets_100_250_500', cn: { sku: 'STAMP-17-055-CN', price: '5.00' }, us: { sku: 'STAMP-17-055-US', price: '15.00' } },
  { id: 29, theme: 'commemorative', denom: 'forever', img: 'images/029.webp', name: '2016 EID Greetings Forever First Class Postage Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-16-057-CN', price: '5.00' }, us: { sku: 'STAMP-16-057-US', price: '15.00' } },
  { id: 30, theme: 'patriotic', denom: 'forever', img: 'images/030.webp', name: '2016 Patriotic Spiral Forever First Class Forever Stamps', desc: '', vs: 'sheets_100_500_1000_b', cn: { sku: 'STAMP-16-059-CN', price: '5.00' }, us: { sku: 'STAMP-16-059-US', price: '15.00' } },
  { id: 31, theme: 'wedding', denom: 'forever', img: 'images/031.webp', name: '2014 Wedding Series: Wedding Cake First Class Postage Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-14-061-CN', price: '5.00' }, us: { sku: 'STAMP-14-061-US', price: '15.00' } },
  { id: 32, theme: 'animals', denom: 'forever', img: 'images/032.webp', name: 'BIRDS OF PREY 2012  Postage Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-12-063-CN', price: '5.00' }, us: { sku: 'STAMP-12-063-US', price: '15.00' } },
  { id: 33, theme: 'holiday', denom: 'forever', img: 'images/033.webp', name: '2010 Holiday Evergreens Forever First Class Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-10-065-CN', price: '5.00' }, us: { sku: 'STAMP-10-065-US', price: '15.00' } },
  { id: 34, theme: 'wedding', denom: 'forever', img: 'images/034.webp', name: '2010 Love stamp – Purple Orchid – 44 cents', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-10-067-CN', price: '5.00' }, us: { sku: 'STAMP-10-067-US', price: '15.00' } },
  { id: 35, theme: 'floral', denom: 'forever', img: 'images/035.jpg', name: 'Four Flowers Stamps 2000', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-069-CN', price: '5.00' }, us: { sku: 'STAMP-00-069-US', price: '15.00' } },
  { id: 36, theme: 'patriotic', denom: 'forever', img: 'images/036.webp', name: '2001 US America Responds First Class Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-01-071-CN', price: '5.00' }, us: { sku: 'STAMP-01-071-US', price: '15.00' } },
  { id: 37, theme: 'patriotic', denom: 'forever', img: 'images/037.webp', name: '2002 Night Friends American Bats First Class Postage Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-02-073-CN', price: '5.00' }, us: { sku: 'STAMP-02-073-US', price: '15.00' } },
  { id: 38, theme: 'commemorative', denom: 'forever', img: 'images/038.webp', name: '1998 22c Uncle Sam First Class Postage Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-075-CN', price: '5.00' }, us: { sku: 'STAMP-00-075-US', price: '15.00' } },
  { id: 39, theme: 'science', denom: 'forever', img: 'images/039.webp', name: '2019 Star Ribbon Forever First Class Postage Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-19-077-CN', price: '5.00' }, us: { sku: 'STAMP-19-077-US', price: '15.00' } },
  { id: 40, theme: 'commemorative', denom: 'forever', img: 'images/040.webp', name: '2021 Brush Rabbit First Class Postage Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-21-079-CN', price: '5.00' }, us: { sku: 'STAMP-21-079-US', price: '15.00' } },
  { id: 41, theme: 'animals', denom: 'forever', img: 'images/041.jpg', name: '2019 Military Working Dogs Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-19-081-CN', price: '5.00' }, us: { sku: 'STAMP-19-081-US', price: '15.00' } },
  { id: 42, theme: 'commemorative', denom: 'forever', img: 'images/042.webp', name: '2014 Where Dreams Blossom Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-14-083-CN', price: '5.00' }, us: { sku: 'STAMP-14-083-US', price: '15.00' } },
  { id: 43, theme: 'wedding', denom: 'two-oz', img: 'images/043.webp', name: '2015 Wedding Series: Vintage Tulip Two Ounce First Class Postage Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-15-085-CN', price: '5.00' }, us: { sku: 'STAMP-15-085-US', price: '15.00' } },
  { id: 44, theme: 'holiday', denom: 'forever', img: 'images/044.jpg', name: 'Holiday Baubles 2011 Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-11-087-CN', price: '5.00' }, us: { sku: 'STAMP-11-087-US', price: '15.00' } },
  { id: 45, theme: 'floral', denom: 'forever', img: 'images/045.webp', name: '2015 Engraved Vintage Rose Forever First Class Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-15-089-CN', price: '5.00' }, us: { sku: 'STAMP-15-089-US', price: '15.00' } },
  { id: 46, theme: 'commemorative', denom: 'forever', img: 'images/046.webp', name: '2022 George Morrison Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-22-091-CN', price: '5.00' }, us: { sku: 'STAMP-22-091-US', price: '15.00' } },
  { id: 47, theme: 'commemorative', denom: 'forever', img: 'images/047.jpg', name: '2023 Toni Morrison forever stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-23-093-CN', price: '5.00' }, us: { sku: 'STAMP-23-093-US', price: '15.00' } },
  { id: 48, theme: 'holiday', denom: 'forever', img: 'images/048.jpg', name: '2022 Kwanzaa Forever First Class Postage Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-22-095-CN', price: '5.00' }, us: { sku: 'STAMP-22-095-US', price: '15.00' } },
  { id: 49, theme: 'commemorative', denom: 'forever', img: 'images/049.webp', name: '2023 School Bus stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-23-097-CN', price: '5.00' }, us: { sku: 'STAMP-23-097-US', price: '15.00' } },
  { id: 50, theme: 'commemorative', denom: 'forever', img: 'images/050.webp', name: '2022 Raven Story Forever First Class Postage Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-22-099-CN', price: '5.00' }, us: { sku: 'STAMP-22-099-US', price: '15.00' } },
  { id: 51, theme: 'commemorative', denom: 'forever', img: 'images/051.jpg', name: '2017-Uncle Sam\'s Hat Stamp Additional Ounce Postage Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-17-101-CN', price: '5.00' }, us: { sku: 'STAMP-17-101-US', price: '15.00' } },
  { id: 52, theme: 'commemorative', denom: 'two-oz', img: 'images/052.jpg', name: '2017 Celebration Corsage Two Ounce Forever First Class Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-17-103-CN', price: '5.00' }, us: { sku: 'STAMP-17-103-US', price: '15.00' } },
  { id: 53, theme: 'wedding', denom: 'forever', img: 'images/053.webp', name: '2011 Wedding Roses Commemorative Forever First Class Postage Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-11-105-CN', price: '5.00' }, us: { sku: 'STAMP-11-105-US', price: '15.00' } },
  { id: 54, theme: 'patriotic', denom: 'forever', img: 'images/054.webp', name: '2008 Liberty Bell Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-08-107-CN', price: '5.00' }, us: { sku: 'STAMP-08-107-US', price: '15.00' } },
  { id: 55, theme: 'science', denom: 'forever', img: 'images/055.jpg', name: 'Pillars of Creation Forever Stamps', desc: '', vs: 'sheets_4_8_20', cn: { sku: 'STAMP-00-109-CN', price: '5.00' }, us: { sku: 'STAMP-00-109-US', price: '15.00' } },
  { id: 56, theme: 'commemorative', denom: 'forever', img: 'images/056.jpg', name: 'Constance Baker Motley Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-111-CN', price: '5.00' }, us: { sku: 'STAMP-00-111-US', price: '15.00' } },
  { id: 57, theme: 'wedding', denom: 'forever', img: 'images/057.jpg', name: 'Purple Heart Medal 2019 Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-19-113-CN', price: '5.00' }, us: { sku: 'STAMP-19-113-US', price: '15.00' } },
  { id: 58, theme: 'commemorative', denom: 'forever', img: 'images/058.webp', name: 'Ruth Bader Ginsburg Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-115-CN', price: '5.00' }, us: { sku: 'STAMP-00-115-US', price: '15.00' } },
  { id: 59, theme: 'commemorative', denom: 'forever', img: 'images/059.jpg', name: 'Ursula K. Le Guin Three Ounce Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-117-CN', price: '5.00' }, us: { sku: 'STAMP-00-117-US', price: '15.00' } },
  { id: 66, theme: 'popculture', denom: 'forever', img: 'images/066.webp', name: 'Lunar New Year: Year of the Dragon Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-131-CN', price: '5.00' }, us: { sku: 'STAMP-00-131-US', price: '15.00' } },
  { id: 67, theme: 'wedding', denom: 'forever', img: 'images/067.png', name: 'Love 2024 Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-24-133-CN', price: '5.00' }, us: { sku: 'STAMP-24-133-US', price: '15.00' } },
  { id: 68, theme: 'other', denom: 'forever', img: 'images/068.webp', name: '2018 Madonna and Child Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-18-135-CN', price: '5.00' }, us: { sku: 'STAMP-18-135-US', price: '15.00' } },
  { id: 69, theme: 'holiday', denom: 'forever', img: 'images/069.webp', name: 'Christmas Magi Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-137-CN', price: '5.00' }, us: { sku: 'STAMP-00-137-US', price: '15.00' } },
  { id: 70, theme: 'animals', denom: 'forever', img: 'images/070.png', name: 'Winter Woodland Animals Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-139-CN', price: '5.00' }, us: { sku: 'STAMP-00-139-US', price: '15.00' } },
  { id: 71, theme: 'commemorative', denom: 'forever', img: 'images/071.webp', name: 'Snow Globes Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-141-CN', price: '5.00' }, us: { sku: 'STAMP-00-141-US', price: '15.00' } },
  { id: 72, theme: 'commemorative', denom: 'forever', img: 'images/072.webp', name: 'Piñatas! Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-143-CN', price: '5.00' }, us: { sku: 'STAMP-00-143-US', price: '15.00' } },
  { id: 73, theme: 'commemorative', denom: 'forever', img: 'images/073.webp', name: 'OSIRIS-REx Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-145-CN', price: '5.00' }, us: { sku: 'STAMP-00-145-US', price: '15.00' } },
  { id: 74, theme: 'commemorative', denom: 'forever', img: 'images/074.webp', name: 'Thinking of You Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-147-CN', price: '5.00' }, us: { sku: 'STAMP-00-147-US', price: '15.00' } },
  { id: 75, theme: 'commemorative', denom: 'forever', img: 'images/075.webp', name: 'Life Magnified Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-149-CN', price: '5.00' }, us: { sku: 'STAMP-00-149-US', price: '15.00' } },
  { id: 76, theme: 'holiday', denom: 'forever', img: 'images/076.webp', name: 'Traditional Christmas: Nativity Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-151-CN', price: '5.00' }, us: { sku: 'STAMP-00-151-US', price: '15.00' } },
  { id: 77, theme: 'holiday', denom: 'forever', img: 'images/077.webp', name: 'Contemporary Christmas: Gingerbread Houses Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-153-CN', price: '5.00' }, us: { sku: 'STAMP-00-153-US', price: '15.00' } },
  { id: 78, theme: 'commemorative', denom: 'forever', img: 'images/078.webp', name: 'Message Monsters Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-155-CN', price: '5.00' }, us: { sku: 'STAMP-00-155-US', price: '15.00' } },
  { id: 79, theme: 'floral', denom: 'forever', img: 'images/079.webp', name: 'Winter Flowers Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-157-CN', price: '5.00' }, us: { sku: 'STAMP-00-157-US', price: '15.00' } },
  { id: 80, theme: 'commemorative', denom: 'forever', img: 'images/080.webp', name: 'Scooby-Doo Forever Stamps', desc: '', vs: 'sheets_120_300_600', cn: { sku: 'STAMP-00-159-CN', price: '5.00' }, us: { sku: 'STAMP-00-159-US', price: '15.00' } },
  { id: 81, theme: 'commemorative', denom: 'forever', img: 'images/081.webp', name: 'Shel Silverstein Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-161-CN', price: '5.00' }, us: { sku: 'STAMP-00-161-US', price: '15.00' } },
  { id: 82, theme: 'commemorative', denom: 'forever', img: 'images/082.webp', name: 'Charles M. Schulz Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-163-CN', price: '5.00' }, us: { sku: 'STAMP-00-163-US', price: '15.00' } },
  { id: 83, theme: 'commemorative', denom: 'forever', img: 'images/083.webp', name: 'Eugenie Clark Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-165-CN', price: '5.00' }, us: { sku: 'STAMP-00-165-US', price: '15.00' } },
  { id: 84, theme: 'commemorative', denom: 'forever', img: 'images/084.webp', name: 'Nancy Reagan Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-167-CN', price: '5.00' }, us: { sku: 'STAMP-00-167-US', price: '15.00' } },
  { id: 85, theme: 'commemorative', denom: 'forever', img: 'images/085.webp', name: 'Mariachi Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-169-CN', price: '5.00' }, us: { sku: 'STAMP-00-169-US', price: '15.00' } },
  { id: 86, theme: 'commemorative', denom: 'forever', img: 'images/086.webp', name: 'Art of the Skateboard Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-171-CN', price: '5.00' }, us: { sku: 'STAMP-00-171-US', price: '15.00' } },
  { id: 87, theme: 'commemorative', denom: 'forever', img: 'images/087.webp', name: 'Lunar New Year: Year of the Rabbit Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-173-CN', price: '5.00' }, us: { sku: 'STAMP-00-173-US', price: '15.00' } },
  { id: 88, theme: 'commemorative', denom: 'postcard', img: 'images/088.webp', name: 'Sailboats Postcard Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-175-CN', price: '5.00' }, us: { sku: 'STAMP-00-175-US', price: '15.00' } },
  { id: 89, theme: 'wedding', denom: 'forever', img: 'images/089.webp', name: 'Love 2023 Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-23-177-CN', price: '5.00' }, us: { sku: 'STAMP-23-177-US', price: '15.00' } },
  { id: 90, theme: 'animals', denom: 'forever', img: 'images/090.webp', name: '2023 Red Fox Wildlife Series, First-Class Rate', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-23-179-CN', price: '5.00' }, us: { sku: 'STAMP-23-179-US', price: '15.00' } },
  { id: 91, theme: 'commemorative', denom: 'forever', img: 'images/091.webp', name: 'Snowy Beauty Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-181-CN', price: '5.00' }, us: { sku: 'STAMP-00-181-US', price: '15.00' } },
  { id: 92, theme: 'commemorative', denom: 'forever', img: 'images/092.jpg', name: 'Ernest J. Gaines Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-183-CN', price: '5.00' }, us: { sku: 'STAMP-00-183-US', price: '15.00' } },
  { id: 93, theme: 'commemorative', denom: 'forever', img: 'images/093.webp', name: 'Women\'s Soccer Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-185-CN', price: '5.00' }, us: { sku: 'STAMP-00-185-US', price: '15.00' } },
  { id: 94, theme: 'commemorative', denom: 'forever', img: 'images/094.webp', name: 'Pony Cars Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-187-CN', price: '5.00' }, us: { sku: 'STAMP-00-187-US', price: '15.00' } },
  { id: 95, theme: 'commemorative', denom: 'forever', img: 'images/095.webp', name: 'Western Wear Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-189-CN', price: '5.00' }, us: { sku: 'STAMP-00-189-US', price: '15.00' } },
  { id: 96, theme: 'science', denom: 'forever', img: 'images/096.webp', name: 'James Webb Space Telescope Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-191-CN', price: '5.00' }, us: { sku: 'STAMP-00-191-US', price: '15.00' } },
  { id: 97, theme: 'commemorative', denom: 'forever', img: 'images/097.webp', name: 'Let\'s Celebrate! Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-193-CN', price: '5.00' }, us: { sku: 'STAMP-00-193-US', price: '15.00' } },
  { id: 98, theme: 'commemorative', denom: 'forever', img: 'images/098.webp', name: 'First Moon Landing Forever Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-195-CN', price: '5.00' }, us: { sku: 'STAMP-00-195-US', price: '15.00' } },
  { id: 99, theme: 'commemorative', denom: 'forever', img: 'images/099.webp', name: 'Endangered Species Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-197-CN', price: '5.00' }, us: { sku: 'STAMP-00-197-US', price: '15.00' } },
  { id: 100, theme: 'commemorative', denom: 'forever', img: 'images/100.webp', name: 'The Holy Family Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-199-CN', price: '5.00' }, us: { sku: 'STAMP-00-199-US', price: '15.00' } },
  { id: 101, theme: 'commemorative', denom: 'forever', img: 'images/101.webp', name: 'Waterfalls Forever Stamps', desc: '', vs: 'sheets_60_300_600', cn: { sku: 'STAMP-00-101-CN', price: '5.00' }, us: { sku: 'STAMP-00-101-US', price: '15.00' } },
  { id: 102, theme: 'commemorative', denom: 'forever', img: 'images/102.webp', name: 'Jack-O-Lanterns Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-103-CN', price: '5.00' }, us: { sku: 'STAMP-00-103-US', price: '15.00' } },
  { id: 103, theme: 'commemorative', denom: 'forever', img: 'images/103.webp', name: 'Roy Lichtenstein Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-105-CN', price: '5.00' }, us: { sku: 'STAMP-00-105-US', price: '15.00' } },
  { id: 104, theme: 'commemorative', denom: 'forever', img: 'images/104.webp', name: 'Chief Standing Bear Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-107-CN', price: '5.00' }, us: { sku: 'STAMP-00-107-US', price: '15.00' } },
  { id: 105, theme: 'commemorative', denom: 'forever', img: 'images/105.webp', name: 'Tomie dePaola Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-110-CN', price: '5.00' }, us: { sku: 'STAMP-00-110-US', price: '15.00' } },
  { id: 106, theme: 'commemorative', denom: 'forever', img: 'images/106.webp', name: 'Botanical Art Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-112-CN', price: '5.00' }, us: { sku: 'STAMP-00-112-US', price: '15.00' } },
  { id: 107, theme: 'commemorative', denom: 'forever', img: 'images/107.webp', name: 'Railroad Stations Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-113-CN', price: '5.00' }, us: { sku: 'STAMP-00-113-US', price: '15.00' } },
  { id: 108, theme: 'holiday', denom: 'forever', img: 'images/108.webp', name: 'A Charlie Brown Christmas Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-116-CN', price: '5.00' }, us: { sku: 'STAMP-00-116-US', price: '15.00' } },
  { id: 109, theme: 'commemorative', denom: 'forever', img: 'images/109.webp', name: 'Santa and Sleigh Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-118-CN', price: '5.00' }, us: { sku: 'STAMP-00-118-US', price: '15.00' } },
  { id: 110, theme: 'landmarks', denom: 'forever', img: 'images/110.webp', name: 'National Marine Sanctuaries Forever Stamps', desc: '', vs: 'sheets_80_400_800', cn: { sku: 'STAMP-00-120-CN', price: '5.00' }, us: { sku: 'STAMP-00-120-US', price: '15.00' } },
  { id: 111, theme: 'commemorative', denom: 'forever', img: 'images/111.webp', name: 'The Mighty Mississippi River Forever Stamps', desc: '', vs: 'sheets_50_250_500', cn: { sku: 'STAMP-00-122-CN', price: '5.00' }, us: { sku: 'STAMP-00-122-US', price: '15.00' } },
  { id: 112, theme: 'landmarks', denom: 'forever', img: 'images/112.webp', name: 'Monument Valley Forever Stamps', desc: '', vs: 'sheets_4_8_20', cn: { sku: 'STAMP-00-124-CN', price: '5.00' }, us: { sku: 'STAMP-00-124-US', price: '15.00' } },
  { id: 113, theme: 'commemorative', denom: 'forever', img: 'images/113.webp', name: 'Florida Everglades Forever Stamps', desc: '', vs: 'sheets_4_8_20', cn: { sku: 'STAMP-00-126-CN', price: '5.00' }, us: { sku: 'STAMP-00-126-US', price: '15.00' } },
  { id: 114, theme: 'commemorative', denom: 'forever', img: 'images/114.webp', name: 'Elephants Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-127-CN', price: '5.00' }, us: { sku: 'STAMP-00-127-US', price: '15.00' } },
  { id: 115, theme: 'commemorative', denom: 'forever', img: 'images/115.webp', name: 'Great Smoky Mountains Forever Stamps', desc: '', vs: 'sheets_4_8_20', cn: { sku: 'STAMP-00-129-CN', price: '5.00' }, us: { sku: 'STAMP-00-129-US', price: '15.00' } },
  { id: 116, theme: 'commemorative', denom: 'forever', img: 'images/116.webp', name: '2021 Heritage Breeds Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-21-131-CN', price: '5.00' }, us: { sku: 'STAMP-21-131-US', price: '15.00' } },
  { id: 117, theme: 'other', denom: 'forever', img: 'images/117.jpg', name: 'Virgin and Child Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-133-CN', price: '5.00' }, us: { sku: 'STAMP-00-133-US', price: '15.00' } },
  { id: 118, theme: 'holiday', denom: 'forever', img: 'images/118.webp', name: 'Holiday Elves Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-135-CN', price: '5.00' }, us: { sku: 'STAMP-00-135-US', price: '15.00' } },
  { id: 119, theme: 'commemorative', denom: 'forever', img: 'images/119.webp', name: 'Wild and Scenic Rivers Forever Stamps', desc: '', vs: 'sheets_120_300_600', cn: { sku: 'STAMP-00-138-CN', price: '5.00' }, us: { sku: 'STAMP-00-138-US', price: '15.00' } },
  { id: 120, theme: 'commemorative', denom: 'forever', img: 'images/120.webp', name: 'Save Vanishing Species Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-140-CN', price: '5.00' }, us: { sku: 'STAMP-00-140-US', price: '15.00' } },
  { id: 121, theme: 'commemorative', denom: 'forever', img: 'images/121.webp', name: 'Sun Science Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-142-CN', price: '5.00' }, us: { sku: 'STAMP-00-142-US', price: '15.00' } },
  { id: 122, theme: 'commemorative', denom: 'forever', img: 'images/122.webp', name: '2014 Winter Fun Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-14-143-CN', price: '5.00' }, us: { sku: 'STAMP-14-143-US', price: '15.00' } },
  { id: 123, theme: 'commemorative', denom: 'forever', img: 'images/123.webp', name: '2022 Title IX Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-22-145-CN', price: '5.00' }, us: { sku: 'STAMP-22-145-US', price: '15.00' } },
  { id: 124, theme: 'commemorative', denom: 'forever', img: 'images/124.webp', name: 'Thank You Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-148-CN', price: '5.00' }, us: { sku: 'STAMP-00-148-US', price: '15.00' } },
  { id: 125, theme: 'patriotic', denom: 'forever', img: 'images/125.webp', name: '2012 Four Flags Forever Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-12-149-CN', price: '5.00' }, us: { sku: 'STAMP-12-149-US', price: '15.00' } },
  { id: 126, theme: 'commemorative', denom: 'forever', img: 'images/126.webp', name: 'Sesame Street Forever Stamps', desc: '', vs: 'sheets_80_400_800', cn: { sku: 'STAMP-00-152-CN', price: '5.00' }, us: { sku: 'STAMP-00-152-US', price: '15.00' } },
  { id: 127, theme: 'commemorative', denom: 'forever', img: 'images/127.webp', name: 'Geometric Snowflakes Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-154-CN', price: '5.00' }, us: { sku: 'STAMP-00-154-US', price: '15.00' } },
  { id: 128, theme: 'commemorative', denom: 'forever', img: 'images/128.jpg', name: 'Winter Scenes Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-156-CN', price: '5.00' }, us: { sku: 'STAMP-00-156-US', price: '15.00' } },
  { id: 129, theme: 'commemorative', denom: 'forever', img: 'images/129.webp', name: 'Neon Celebrate Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-158-CN', price: '5.00' }, us: { sku: 'STAMP-00-158-US', price: '15.00' } },
  { id: 130, theme: 'commemorative', denom: 'other', img: 'images/130.webp', name: 'Global: African Daisy Forever Stamps', desc: '', vs: 'sheets_100_250_500', cn: { sku: 'STAMP-00-160-CN', price: '5.00' }, us: { sku: 'STAMP-00-160-US', price: '15.00' } },
  { id: 131, theme: 'commemorative', denom: 'forever', img: 'images/131.webp', name: 'Diwali Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-162-CN', price: '5.00' }, us: { sku: 'STAMP-00-162-US', price: '15.00' } },
  { id: 132, theme: 'commemorative', denom: 'forever', img: 'images/132.webp', name: 'Hip Hop Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-164-CN', price: '5.00' }, us: { sku: 'STAMP-00-164-US', price: '15.00' } },
  { id: 133, theme: 'commemorative', denom: 'forever', img: 'images/133.webp', name: 'Lunar New Year: Year of the Tiger Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-166-CN', price: '5.00' }, us: { sku: 'STAMP-00-166-US', price: '15.00' } },
  { id: 134, theme: 'commemorative', denom: 'forever', img: 'images/134.webp', name: 'Tulips Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-168-CN', price: '5.00' }, us: { sku: 'STAMP-00-168-US', price: '15.00' } },
  { id: 135, theme: 'wedding', denom: 'forever', img: 'images/135.webp', name: 'Garden of Love: Strawberry', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-170-CN', price: '5.00' }, us: { sku: 'STAMP-00-170-US', price: '15.00' } },
  { id: 136, theme: 'floral', denom: 'two-oz', img: 'images/136.webp', name: 'Sunflower Bouquet Forever Stamps Two Ounce', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-172-CN', price: '5.00' }, us: { sku: 'STAMP-00-172-US', price: '15.00' } },
  { id: 137, theme: 'landmarks', denom: 'forever', img: 'images/137.webp', name: 'Mid Atlantic Lighthouses Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-174-CN', price: '5.00' }, us: { sku: 'STAMP-00-174-US', price: '15.00' } },
  { id: 138, theme: 'patriotic', denom: 'forever', img: 'images/138.webp', name: 'U.S. Flag Coil 2023 Forever Stamps', desc: '', vs: 'rolls_1_5_10', cn: { sku: 'STAMP-23-175-CN', price: '5.00' }, us: { sku: 'STAMP-23-175-US', price: '15.00' } },
  { id: 139, theme: 'patriotic', denom: 'forever', img: 'images/139.webp', name: 'U.S. Flag 2023 Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-23-178-CN', price: '5.00' }, us: { sku: 'STAMP-23-178-US', price: '15.00' } },
  { id: 140, theme: 'popculture', denom: 'forever', img: 'images/140.webp', name: 'Backyard Games Forever Stamps', desc: '', vs: 'sheets_80_400_800', cn: { sku: 'STAMP-00-179-CN', price: '5.00' }, us: { sku: 'STAMP-00-179-US', price: '15.00' } },
  { id: 141, theme: 'commemorative', denom: 'forever', img: 'images/141.jpg', name: 'Bonsai Trees Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-182-CN', price: '5.00' }, us: { sku: 'STAMP-00-182-US', price: '15.00' } },
  { id: 142, theme: 'commemorative', denom: 'forever', img: 'images/142.webp', name: 'Mountain Flora Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-184-CN', price: '5.00' }, us: { sku: 'STAMP-00-184-US', price: '15.00' } },
  { id: 143, theme: 'floral', denom: 'forever', img: 'images/143.jpg', name: 'Flowers from the Garden Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-186-CN', price: '5.00' }, us: { sku: 'STAMP-00-186-US', price: '15.00' } },
  { id: 144, theme: 'commemorative', denom: 'forever', img: 'images/144.webp', name: 'Bugs Bunny Rabbit Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-188-CN', price: '5.00' }, us: { sku: 'STAMP-00-188-US', price: '15.00' } },
  { id: 145, theme: 'commemorative', denom: 'forever', img: 'images/145.webp', name: 'Rudolph the Red-Nosed Reindeer Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-190-CN', price: '5.00' }, us: { sku: 'STAMP-00-190-US', price: '15.00' } },
  { id: 146, theme: 'commemorative', denom: 'forever', img: 'images/146.webp', name: 'Tulip Blossoms Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-192-CN', price: '5.00' }, us: { sku: 'STAMP-00-192-US', price: '15.00' } },
  { id: 147, theme: 'commemorative', denom: 'forever', img: 'images/147.webp', name: 'Lunar New Year: Year Of The Ox', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-194-CN', price: '5.00' }, us: { sku: 'STAMP-00-194-US', price: '15.00' } },
  { id: 148, theme: 'commemorative', denom: 'forever', img: 'images/148.webp', name: 'Go Beyond: Buzz Lightyear', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-196-CN', price: '5.00' }, us: { sku: 'STAMP-00-196-US', price: '15.00' } },
  { id: 149, theme: 'science', denom: 'forever', img: 'images/149.webp', name: 'Star Wars Droids Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-198-CN', price: '5.00' }, us: { sku: 'STAMP-00-198-US', price: '15.00' } },
  { id: 150, theme: 'commemorative', denom: 'forever', img: 'images/150.webp', name: 'Fruits & Vegetables Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-200-CN', price: '5.00' }, us: { sku: 'STAMP-00-200-US', price: '15.00' } },
  { id: 151, theme: 'animals', denom: 'forever', img: 'images/151.webp', name: 'Songbirds in Snow Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-201-CN', price: '5.00' }, us: { sku: 'STAMP-00-201-US', price: '15.00' } },
  { id: 152, theme: 'wedding', denom: 'forever', img: 'images/152.webp', name: 'Love Flourishes Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-203-CN', price: '5.00' }, us: { sku: 'STAMP-00-203-US', price: '15.00' } },
  { id: 153, theme: 'animals', denom: 'forever', img: 'images/153.webp', name: 'Birds in Winter Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-205-CN', price: '5.00' }, us: { sku: 'STAMP-00-205-US', price: '15.00' } },
  { id: 154, theme: 'commemorative', denom: 'forever', img: 'images/154.webp', name: 'Summer Harvest Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-207-CN', price: '5.00' }, us: { sku: 'STAMP-00-207-US', price: '15.00' } },
  { id: 155, theme: 'commemorative', denom: 'forever', img: 'images/155.webp', name: 'Hot Wheels Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-209-CN', price: '5.00' }, us: { sku: 'STAMP-00-209-US', price: '15.00' } },
  { id: 156, theme: 'holiday', denom: 'forever', img: 'images/156.webp', name: 'Holiday Delights Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-211-CN', price: '5.00' }, us: { sku: 'STAMP-00-211-US', price: '15.00' } },
  { id: 157, theme: 'holiday', denom: 'forever', img: 'images/157.webp', name: 'Christmas Carols Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-213-CN', price: '5.00' }, us: { sku: 'STAMP-00-213-US', price: '15.00' } },
  { id: 158, theme: 'animals', denom: 'forever', img: 'images/158.webp', name: 'California Dogface Butterfly', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-215-CN', price: '5.00' }, us: { sku: 'STAMP-00-215-US', price: '15.00' } },
  { id: 159, theme: 'commemorative', denom: 'forever', img: 'images/159.webp', name: 'Frozen Treats Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-217-CN', price: '5.00' }, us: { sku: 'STAMP-00-217-US', price: '15.00' } },
  { id: 160, theme: 'commemorative', denom: 'forever', img: 'images/160.webp', name: 'Have a ball Forever Stamps', desc: '', vs: 'sheets_80_400_800', cn: { sku: 'STAMP-00-219-CN', price: '5.00' }, us: { sku: 'STAMP-00-219-US', price: '15.00' } },
  { id: 161, theme: 'floral', denom: 'forever', img: 'images/161.webp', name: 'Cactus Flowers Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-221-CN', price: '5.00' }, us: { sku: 'STAMP-00-221-US', price: '15.00' } },
  { id: 162, theme: 'patriotic', denom: 'forever', img: 'images/162.jpg', name: 'U.S. Flag 2017 Forever Stamps', desc: '', vs: 'rolls_1_5_10', cn: { sku: 'STAMP-17-223-CN', price: '5.00' }, us: { sku: 'STAMP-17-223-US', price: '15.00' } },
  { id: 163, theme: 'commemorative', denom: 'postcard', img: 'images/163.webp', name: 'Coral Reefs Postcard Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-225-CN', price: '5.00' }, us: { sku: 'STAMP-00-225-US', price: '15.00' } },
  { id: 164, theme: 'patriotic', denom: 'forever', img: 'images/164.jpg', name: 'U.S. Flag 2018 Forever Stamps', desc: '', vs: 'rolls_1_5_10', cn: { sku: 'STAMP-18-227-CN', price: '5.00' }, us: { sku: 'STAMP-18-227-US', price: '15.00' } },
  { id: 165, theme: 'commemorative', denom: 'forever', img: 'images/165.webp', name: 'Colorado Hairstreak Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-229-CN', price: '5.00' }, us: { sku: 'STAMP-00-229-US', price: '15.00' } },
  { id: 166, theme: 'commemorative', denom: 'forever', img: 'images/166.webp', name: 'SHARKS 2017 Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-17-231-CN', price: '5.00' }, us: { sku: 'STAMP-17-231-US', price: '15.00' } },
  { id: 167, theme: 'patriotic', denom: 'forever', img: 'images/167.webp', name: 'U.S. Flag 2022 Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-22-241-CN', price: '5.00' }, us: { sku: 'STAMP-22-241-US', price: '15.00' } },
  { id: 168, theme: 'animals', denom: 'forever', img: 'images/168.webp', name: 'Pets Celebrate Animals Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-237-CN', price: '5.00' }, us: { sku: 'STAMP-00-237-US', price: '15.00' } },
  { id: 169, theme: 'commemorative', denom: 'forever', img: 'images/169.webp', name: 'Winter Berries Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-239-CN', price: '5.00' }, us: { sku: 'STAMP-00-239-US', price: '15.00' } },
  { id: 170, theme: 'commemorative', denom: 'forever', img: 'images/170.webp', name: 'The Snowy Day Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-243-CN', price: '5.00' }, us: { sku: 'STAMP-00-243-US', price: '15.00' } },
  { id: 171, theme: 'patriotic', denom: 'forever', img: 'images/171.webp', name: 'U.S. Flag 2019 Forever Stamps', desc: '', vs: 'rolls_1_5_10', cn: { sku: 'STAMP-19-245-CN', price: '5.00' }, us: { sku: 'STAMP-19-245-US', price: '15.00' } },
  { id: 172, theme: 'science', denom: 'forever', img: 'images/172.webp', name: '2014 Star-Spangled Banner Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-14-247-CN', price: '5.00' }, us: { sku: 'STAMP-14-247-US', price: '15.00' } },
  { id: 173, theme: 'holiday', denom: 'forever', img: 'images/173.webp', name: 'Holiday Wreaths Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-249-CN', price: '5.00' }, us: { sku: 'STAMP-00-249-US', price: '15.00' } },
  { id: 174, theme: 'commemorative', denom: 'forever', img: 'images/174.webp', name: 'Happy Birthday Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-251-CN', price: '5.00' }, us: { sku: 'STAMP-00-251-US', price: '15.00' } },
  { id: 175, theme: 'holiday', denom: 'forever', img: 'images/175.webp', name: 'Holiday Windows Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-253-CN', price: '5.00' }, us: { sku: 'STAMP-00-253-US', price: '15.00' } },
  { id: 176, theme: 'commemorative', denom: 'forever', img: 'images/176.webp', name: 'Spooky Silhouettes Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-255-CN', price: '5.00' }, us: { sku: 'STAMP-00-255-US', price: '15.00' } },
  { id: 177, theme: 'commemorative', denom: 'forever', img: 'images/177.webp', name: 'Day of the Dead Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-257-CN', price: '5.00' }, us: { sku: 'STAMP-00-257-US', price: '15.00' } },
  { id: 178, theme: 'commemorative', denom: 'forever', img: 'images/178.webp', name: 'Mystery Message Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-259-CN', price: '5.00' }, us: { sku: 'STAMP-00-259-US', price: '15.00' } },
  { id: 179, theme: 'commemorative', denom: 'forever', img: 'images/179.webp', name: 'Disney Villains Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-261-CN', price: '5.00' }, us: { sku: 'STAMP-00-261-US', price: '15.00' } },
  { id: 180, theme: 'other', denom: 'forever', img: 'images/180.webp', name: 'Florentine Madonna And Child Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-263-CN', price: '5.00' }, us: { sku: 'STAMP-00-263-US', price: '15.00' } },
  { id: 181, theme: 'commemorative', denom: 'other', img: 'images/181.webp', name: 'Global: Poinsettia Forever Stamps', desc: '', vs: 'sheets_100_250_500', cn: { sku: 'STAMP-00-265-CN', price: '5.00' }, us: { sku: 'STAMP-00-265-US', price: '15.00' } },
  { id: 182, theme: 'commemorative', denom: 'other', img: 'images/182.webp', name: 'Global: Chrysanthemum Forever Stamps', desc: '', vs: 'sheets_100_250_500', cn: { sku: 'STAMP-00-267-CN', price: '5.00' }, us: { sku: 'STAMP-00-267-US', price: '15.00' } },
  { id: 183, theme: 'commemorative', denom: 'forever', img: 'images/183.webp', name: 'Squirrel Tree Frog Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-269-CN', price: '5.00' }, us: { sku: 'STAMP-00-269-US', price: '15.00' } },
  { id: 184, theme: 'commemorative', denom: 'postcard', img: 'images/184.webp', name: 'Barns Postcard Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-271-CN', price: '5.00' }, us: { sku: 'STAMP-00-271-US', price: '15.00' } },
  { id: 185, theme: 'holiday', denom: 'forever', img: 'images/185.webp', name: 'Sparkling Holidays Souvenir Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-273-CN', price: '5.00' }, us: { sku: 'STAMP-00-273-US', price: '15.00' } },
  { id: 186, theme: 'commemorative', denom: 'forever', img: 'images/186.webp', name: 'Wild Orchids Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-275-CN', price: '5.00' }, us: { sku: 'STAMP-00-275-US', price: '15.00' } },
  { id: 187, theme: 'commemorative', denom: 'forever', img: 'images/187.webp', name: '2 Ounce Garden Corsage Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-277-CN', price: '5.00' }, us: { sku: 'STAMP-00-277-US', price: '15.00' } },
  { id: 188, theme: 'commemorative', denom: 'forever', img: 'images/188.webp', name: 'Our Lady of Guadalupe Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-279-CN', price: '5.00' }, us: { sku: 'STAMP-00-279-US', price: '15.00' } },
  { id: 189, theme: 'holiday', denom: 'forever', img: 'images/189.webp', name: 'Hanukkah Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-281-CN', price: '5.00' }, us: { sku: 'STAMP-00-281-US', price: '15.00' } },
  { id: 190, theme: 'commemorative', denom: 'forever', img: 'images/190.webp', name: 'Otters in Snow Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-283-CN', price: '5.00' }, us: { sku: 'STAMP-00-283-US', price: '15.00' } },
  { id: 191, theme: 'patriotic', denom: 'forever', img: 'images/191.jpg', name: 'U.S. Flag Forever Stamps 2019', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-19-285-CN', price: '5.00' }, us: { sku: 'STAMP-19-285-US', price: '15.00' } },
  { id: 192, theme: 'wedding', denom: 'forever', img: 'images/192.webp', name: 'Hearts Blossom Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-287-CN', price: '5.00' }, us: { sku: 'STAMP-00-287-US', price: '15.00' } },
  { id: 193, theme: 'wedding', denom: 'forever', img: 'images/193.webp', name: 'Love 2022 Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-22-289-CN', price: '5.00' }, us: { sku: 'STAMP-22-289-US', price: '15.00' } },
  { id: 194, theme: 'wedding', denom: 'forever', img: 'images/194.webp', name: 'Made of Hearts Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-291-CN', price: '5.00' }, us: { sku: 'STAMP-00-291-US', price: '15.00' } },
  { id: 195, theme: 'commemorative', denom: 'forever', img: 'images/195.jpg', name: 'Contemporary Boutonniere Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-293-CN', price: '5.00' }, us: { sku: 'STAMP-00-293-US', price: '15.00' } },
  { id: 196, theme: 'commemorative', denom: 'forever', img: 'images/196.webp', name: 'Earth Day Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-295-CN', price: '5.00' }, us: { sku: 'STAMP-00-295-US', price: '15.00' } },
  { id: 197, theme: 'commemorative', denom: 'forever', img: 'images/197.jpg', name: 'Drug Free USA Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-00-297-CN', price: '5.00' }, us: { sku: 'STAMP-00-297-US', price: '15.00' } },
  { id: 198, theme: 'wedding', denom: 'forever', img: 'images/198.jpg', name: 'Love Forever Stamps 2021', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-21-299-CN', price: '5.00' }, us: { sku: 'STAMP-21-299-US', price: '15.00' } },
  { id: 199, theme: 'commemorative', denom: 'forever', img: 'images/199.jpg', name: 'Garden Beauty Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-202-CN', price: '5.00' }, us: { sku: 'STAMP-00-202-US', price: '15.00' } },
  { id: 200, theme: 'commemorative', denom: 'forever', img: 'images/200.jpg', name: 'Espresso Drinks Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-204-CN', price: '5.00' }, us: { sku: 'STAMP-00-204-US', price: '15.00' } },
  { id: 201, theme: 'commemorative', denom: 'forever', img: 'images/201.jpg', name: 'A Visit From St.Nick Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-00-206-CN', price: '5.00' }, us: { sku: 'STAMP-00-206-US', price: '15.00' } },
  { id: 202, theme: 'commemorative', denom: 'forever', img: 'images/202.webp', name: '2025 250 Years of Delivering – USPS Anniversary Commemorative Issue Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-26-202-CN', price: '5.00' }, us: { sku: 'STAMP-26-202-US', price: '15.00' } },
  { id: 203, theme: 'sports', denom: 'forever', img: 'images/203.webp', name: '2026 North American Soccer – Sports Theme Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-26-203-CN', price: '5.00' }, us: { sku: 'STAMP-26-203-US', price: '15.00' } },
  { id: 204, theme: 'patriotic', denom: 'forever', img: 'images/204.webp', name: '2026 U.S. Flag – 250th Anniversary Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-26-204-CN', price: '5.00' }, us: { sku: 'STAMP-26-204-US', price: '15.00' } },
  { id: 224, theme: 'patriotic', denom: 'forever', img: 'images/224.webp', name: '2026 U.S. Flag – 250th Anniversary Coil Stamps', desc: '', vs: 'rolls_1_5_10', cn: { sku: 'STAMP-26-224-CN', price: '5.00' }, us: { sku: 'STAMP-26-224-US', price: '15.00' } },
  { id: 205, theme: 'animals', denom: 'forever', img: 'images/205.webp', name: '2026 Bald Eagle: Hatchling to Adult – Nature Series Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-26-205-CN', price: '5.00' }, us: { sku: 'STAMP-26-205-US', price: '15.00' } },
  { id: 206, theme: 'commemorative', denom: 'forever', img: 'images/206.webp', name: '2026 Route 66 – Centennial Commemorative Forever Stamps', desc: '', vs: 'sheets_80_400_800', cn: { sku: 'STAMP-26-206-CN', price: '5.00' }, us: { sku: 'STAMP-26-206-US', price: '15.00' } },
  { id: 207, theme: 'holiday', denom: 'forever', img: 'images/207.webp', name: '2026 A Day at the Beach – Seasonal Celebration Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-26-207-CN', price: '5.00' }, us: { sku: 'STAMP-26-207-US', price: '15.00' } },
  { id: 208, theme: 'holiday', denom: 'forever', img: 'images/208.webp', name: '2026 Happy Birthday – Celebration Greeting Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-26-208-CN', price: '5.00' }, us: { sku: 'STAMP-26-208-US', price: '15.00' } },
  { id: 209, theme: 'commemorative', denom: 'forever', img: 'images/209.webp', name: '2026 Lowriders – Custom Car Culture Forever Stamps', desc: '', vs: 'sheets_75_375_750', cn: { sku: 'STAMP-26-209-CN', price: '5.00' }, us: { sku: 'STAMP-26-209-US', price: '15.00' } },
  { id: 210, theme: 'floral', denom: 'forever', img: 'images/210.webp', name: '2026 Sunflowers – Floral Collection Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-26-210-CN', price: '5.00' }, us: { sku: 'STAMP-26-210-US', price: '15.00' } },
  { id: 211, theme: 'people', denom: 'forever', img: 'images/211.webp', name: '2026 Bruce Lee – Martial Arts Legend Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-26-211-CN', price: '5.00' }, us: { sku: 'STAMP-26-211-US', price: '15.00' } },
  { id: 212, theme: 'wedding', denom: 'forever', img: 'images/212.webp', name: '2026 Love – Wedding Invitation Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-26-212-CN', price: '5.00' }, us: { sku: 'STAMP-26-212-US', price: '15.00' } },
  { id: 213, theme: 'animals', denom: 'forever', img: 'images/213.webp', name: '2025 Winter Scenes – Seasonal Celebration Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-26-213-CN', price: '5.00' }, us: { sku: 'STAMP-26-213-US', price: '15.00' } },
  { id: 214, theme: 'kids', denom: 'forever', img: 'images/214.webp', name: '2025 SpongeBob SquarePants – Animated TV Series Forever Stamps', desc: '', vs: 'sheets_80_400_800', cn: { sku: 'STAMP-26-214-CN', price: '5.00' }, us: { sku: 'STAMP-26-214-US', price: '15.00' } },
  { id: 215, theme: 'patriotic', denom: 'forever', img: 'images/215.jpg', name: '2025 Marine Corps – 250 Years of Service, Honor & Service Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-26-215-CN', price: '5.00' }, us: { sku: 'STAMP-26-215-US', price: '15.00' } },
  { id: 216, theme: 'commemorative', denom: 'forever', img: 'images/216.jpg', name: '2025 Navy – 250 Years of Service, Honor & Service Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-26-216-CN', price: '5.00' }, us: { sku: 'STAMP-26-216-US', price: '15.00' } },
  { id: 217, theme: 'animals', denom: 'forever', img: 'images/217.jpg', name: '2025 Baby Wild Animals – Nature Series Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-26-217-CN', price: '5.00' }, us: { sku: 'STAMP-26-217-US', price: '15.00' } },
  { id: 218, theme: 'floral', denom: 'forever', img: 'images/218.jpg', name: '2025 Dahlias – Floral Collection Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-26-218-CN', price: '5.00' }, us: { sku: 'STAMP-26-218-US', price: '15.00' } },
  { id: 219, theme: 'sports', denom: 'forever', img: 'images/219.jpg', name: '2025 Freshwater Fishing Lures – Outdoor Recreation Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-26-219-CN', price: '5.00' }, us: { sku: 'STAMP-26-219-US', price: '15.00' } },
  { id: 220, theme: 'floral', denom: 'forever', img: 'images/220.jpg', name: '2025 Compass Rose – International Mailing Forever Stamps', desc: '', vs: 'sheets_100_250_500', cn: { sku: 'STAMP-26-220-CN', price: '5.00' }, us: { sku: 'STAMP-26-220-US', price: '15.00' } },
  { id: 221, theme: 'wedding', denom: 'forever', img: 'images/221.jpg', name: '2025 Love – Keith Haring Heart Design, Wedding Invitation Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-26-221-CN', price: '5.00' }, us: { sku: 'STAMP-26-221-US', price: '15.00' } },
  { id: 222, theme: 'holiday', denom: 'forever', img: 'images/222.jpg', name: '2024 Hanukkah – Holiday Celebration Forever Stamps', desc: '', vs: 'sheets_100_500_1000', cn: { sku: 'STAMP-26-222-CN', price: '5.00' }, us: { sku: 'STAMP-26-222-US', price: '15.00' } },
  { id: 223, theme: 'holiday', denom: 'forever', img: 'images/223.jpg', name: '2024 Holiday Snowflake – Winter Celebration Forever Stamps', desc: '', vs: 'books_100_500_1000', cn: { sku: 'STAMP-26-223-CN', price: '5.00' }, us: { sku: 'STAMP-26-223-US', price: '15.00' } }
];

// ================================================================
// GET CURRENT PRICE
// ================================================================
function getCurrentPrice(product) {
  return currentShipLocation === 'cn' ? product.cn.price : product.us.price;
}

function getCurrentSku(product) {
  return currentShipLocation === 'cn' ? product.cn.sku : product.us.sku;
}

// ================================================================
// RENDER PRODUCTS (with Pagination)
// ================================================================
function renderProducts() {
  const grid = document.getElementById('productGrid');
  const q = (searchQuery || '').trim().toLowerCase();
  let filtered = PRODUCTS.filter(p => {
    if (currentTheme !== 'all' && p.theme !== currentTheme) return false;
    if (currentDenom !== 'all' && p.denom !== currentDenom) return false;
    const price = parseFloat(getCurrentPrice(p));
    if (priceMin && price < priceMin) return false;
    if (priceMax && price > priceMax) return false;
    if (q && !(
      p.name.toLowerCase().includes(q) ||
      (THEME_LABELS[p.theme] || p.theme).toLowerCase().includes(q) ||
      p.denom.toLowerCase().includes(q)
    )) return false;
    return true;
  });

  // sort
  if (currentSort === 'name-asc') filtered.sort((a,b) => a.name.localeCompare(b.name));
  else if (currentSort === 'price-asc') filtered.sort((a,b) => parseFloat(getCurrentPrice(a)) - parseFloat(getCurrentPrice(b)));
  else if (currentSort === 'price-desc') filtered.sort((a,b) => parseFloat(getCurrentPrice(b)) - parseFloat(getCurrentPrice(a)));
  else if (currentSort === 'newest') filtered.sort((a,b) => b.id - a.id);

  // 保存过滤后的数据
  totalProducts = filtered;
  
  // 计算总页数
  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  
  // 确保当前页在有效范围内
  if (currentPage > totalPages) currentPage = totalPages;
  if (currentPage < 1) currentPage = 1;
  
  // 获取当前页的数据
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const pageProducts = filtered.slice(startIndex, endIndex);

  document.getElementById('shopCount').textContent = `${filtered.length} products`;

  grid.innerHTML = pageProducts.map(p => {
    const price = getCurrentPrice(p);
    const locationFlag = currentShipLocation === 'cn' ? '🇨🇳' : '🇺🇸';
    return `
      <div class="product-card" onclick="openModal(${p.id})">
        <div class="product-img">
          <img src="${p.img}" alt="${p.name}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
          <div class="product-img-fallback" style="display:none">📮</div>
        </div>
        <div class="product-info">
          <div class="product-name">${p.name}</div>
          <div class="product-price">
            <span class="price-current">$${price}</span>
            <span class="product-location">${locationFlag}</span>
          </div>
          <div class="product-spec">${((VARIANT_SETS[p.vs] || [])[getPriceBaseIndex(p.vs)] || {}).label || ''}</div>
        </div>
      </div>
    `;
  }).join('');

  // 渲染分页控件
  renderPagination(totalPages);
}

// ================================================================
// PAGINATION
// ================================================================
function renderPagination(totalPages) {
  const pagination = document.getElementById('pagination');
  if (!pagination) return;
  
  if (totalProducts.length === 0) {
    pagination.innerHTML = '';
    return;
  }

  let html = '';
  
  // 显示 "第 X-Y 条 / 共 Z 条"
  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalProducts.length);
  html += `<span class="pagination-info">${startItem}-${endItem} / ${totalProducts.length}</span>`;
  
  // 每页显示数量选择
  html += `<select class="page-size-select" onchange="setPageSize(this.value)">`;
  [10, 20, 30].forEach(size => {
    html += `<option value="${size}" ${pageSize === size ? 'selected' : ''}>${size}/页</option>`;
  });
  html += `</select>`;

  // 上一页
  html += `<button class="pagination-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="goToPage(${currentPage - 1})">‹</button>`;
  
  // 页码
  const maxVisiblePages = 5;
  let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
  let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
  
  if (endPage - startPage < maxVisiblePages - 1) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1);
  }
  
  if (startPage > 1) {
    html += `<button class="pagination-num" onclick="goToPage(1)">1</button>`;
    if (startPage > 2) html += `<span class="pagination-ellipsis">...</span>`;
  }
  
  for (let i = startPage; i <= endPage; i++) {
    html += `<button class="pagination-num ${i === currentPage ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
  }
  
  if (endPage < totalPages) {
    if (endPage < totalPages - 1) html += `<span class="pagination-ellipsis">...</span>`;
    html += `<button class="pagination-num" onclick="goToPage(${totalPages})">${totalPages}</button>`;
  }
  
  // 下一页
  html += `<button class="pagination-btn" ${currentPage === totalPages ? 'disabled' : ''} onclick="goToPage(${currentPage + 1})">›</button>`;
  
  pagination.innerHTML = html;
}

function goToPage(page) {
  const totalPages = Math.ceil(totalProducts.length / pageSize) || 1;
  if (page < 1 || page > totalPages) return;
  currentPage = page;
  renderProducts();
  // 滚动到顶部
  document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
}

function setPageSize(size) {
  pageSize = parseInt(size);
  currentPage = 1; // 重置到第一页
  renderProducts();
}

// ================================================================
// BUILD THEME TABS
// ================================================================
function buildThemeTabs() {
  const themes = ['all', 'patriotic', 'holiday', 'wedding', 'animals', 'commemorative', 'science', 'people', 'floral', 'popculture'];
  const tabsHtml = themes.map(t => 
    `<button class="cat-tab ${currentTheme===t?'active':''}" onclick="setTheme('${t}')">${THEME_LABELS[t]}</button>`
  ).join('');
  document.getElementById('themeTabs').innerHTML = tabsHtml;
}

// ================================================================
// BUILD SIDEBAR
// ================================================================
function buildSidebar() {
  // denom
  const denoms = ['all', 'forever', 'two-oz', 'priority', 'postcard', 'semipostal'];
  document.getElementById('sidebarDenom').innerHTML = denoms.map(d => 
    `<a href="#shop" class="${currentDenom===d?'active':''}" onclick="setDenom('${d}')">${DENOM_LABELS[d]}</a>`
  ).join('');

  // theme
  const themes = ['patriotic', 'holiday', 'wedding', 'animals', 'commemorative', 'science', 'people'];
  document.getElementById('sidebarTheme').innerHTML = themes.map(t => 
    `<a href="#shop" class="${currentTheme===t?'active':''}" onclick="setTheme('${t}')">${THEME_LABELS[t]}</a>`
  ).join('');
}

// ================================================================
// FILTER FUNCTIONS
// ================================================================
function setTheme(t) { currentTheme = t; buildThemeTabs(); buildSidebar(); renderProducts(); }
function setDenom(d) { currentDenom = d; buildSidebar(); renderProducts(); }
function setSort(s) { currentSort = s; renderProducts(); }
function applyPriceFilter() {
  priceMin = parseFloat(document.getElementById('priceMin').value) || null;
  priceMax = parseFloat(document.getElementById('priceMax').value) || null;
  renderProducts();
}
function doSearch() {
  searchQuery = document.getElementById('searchInput').value || '';
  currentPage = 1;
  renderProducts();
}

// ================================================================
// SHIP LOCATION
// ================================================================
function setShipLocation(loc) {
  currentShipLocation = loc;
  document.querySelectorAll('.ship-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.loc === loc);
  });
  renderProducts();
}

// ================================================================
// PRICE INFO MODAL
// ================================================================
function openPriceInfo(e) {
  if (e) e.preventDefault();
  document.getElementById('priceModalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closePriceModal(e) {
  if (e && e.target !== document.getElementById('priceModalOverlay')) return;
  closePriceModalDirect();
}
function closePriceModalDirect() {
  document.getElementById('priceModalOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

// ================================================================
// SHIPPING INFO MODAL
// ================================================================
function openShippingInfo(e) {
  if (e) e.preventDefault();
  document.getElementById('shippingModalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeShippingModal(e) {
  if (e && e.target !== document.getElementById('shippingModalOverlay')) return;
  closeShippingModalDirect();
}
function closeShippingModalDirect() {
  document.getElementById('shippingModalOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

// ================================================================
// PRODUCT MODAL
// ================================================================
function openModal(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;

  const price = getCurrentPrice(p);
  const sku = getCurrentSku(p);
  const locationText = currentShipLocation === 'cn' ? 'Ships from China' : 'Ships from USA';

  document.getElementById('modalCat').textContent = (THEME_LABELS[p.theme] || p.theme) + ' Stamp';
  document.getElementById('modalName').textContent = p.name;
  document.getElementById('modalRating').innerHTML = `<span style="color:#666;font-size:14px">${locationText}</span>`;
  document.getElementById('modalPrice').innerHTML = `<span class="price-current" style="font-size:28px">$${price}</span>`;
  document.getElementById('modalOriginal').textContent = `SKU: ${sku}`;
  document.getElementById('modalSavings').textContent = '';
  document.getElementById('modalDesc').textContent = p.desc || 'No description available.';

  // specs
  const specsHtml = `
    <tr><td>Theme</td><td>${THEME_LABELS[p.theme] || p.theme}</td></tr>
    <tr><td>Denomination</td><td>${p.denom}</td></tr>
    <tr><td>Shipping</td><td>${locationText}</td></tr>
    <tr><td>SKU</td><td>${sku}</td></tr>
  `;
  document.getElementById('modalSpecs').innerHTML = specsHtml;

  // options —— 每个产品用自己的规格模板（张/卷/本，数量各不相同）
  // 起始价按“5 sheets”档换算（不足 5 sheets 的模板由 PRICE_BASE_INDEX 指定基准档）
  const variants = VARIANT_SETS[p.vs] || VARIANT_SETS['sheets_100_500_1000'];
  const basePrice = parseFloat(getCurrentPrice(p));
  const baseIdx = getPriceBaseIndex(p.vs);
  const baseQty = variants[baseIdx].qty;
  const priceOf = v => basePrice * (v.qty / baseQty);
  const qtyEl = document.getElementById('modalQty');
  qtyEl.innerHTML = variants.map((v, i) =>
    `<option value="${i}"${i === baseIdx ? ' selected' : ''}>${v.label} — $${priceOf(v).toFixed(2)}</option>`
  ).join('');

  const getSelectedQty = () => {
    const i = parseInt(qtyEl.value, 10) || 0;
    const v = variants[i] || variants[0];
    return { label: v.label, price: priceOf(v).toFixed(2) };
  };

  // image
  document.getElementById('modalImg').innerHTML =
    `<img src="${p.img}" alt="${p.name}" loading="eager" onerror="this.parentElement.innerHTML='<span style=font-size:80px>📮</span>'" style="width:100%;height:100%;object-fit:cover;border-radius:10px"/>`;

  // tags
  document.getElementById('modalTags').innerHTML = 
    `<span class="modal-tag">${currentShipLocation === 'cn' ? '🇨🇳 China' : '🇺🇸 USA'}</span>
     <span class="modal-tag">${p.denom}</span>`;

  // email button
  document.getElementById('modalEmailBtn').onclick = () => {
    const qty = getSelectedQty();
    const subj = encodeURIComponent(`Order Inquiry: ${p.name}`);
    const body = encodeURIComponent(`Hi,

I'd like to order:

Product: ${p.name}
Package: ${qty.label}
SKU: ${sku}
Shipping: ${locationText}
Price: $${qty.price}

Please confirm availability and final price.

Thank you!`);
    window.open(`mailto:support@stampdealsusa.com?subject=${subj}&body=${body}`);
  };

  // whatsapp button
  document.getElementById('modalWaBtn').onclick = () => {
    const qty = getSelectedQty();
    const msg = encodeURIComponent(`Hi! I'd like to order:

📮 ${p.name}
📦 ${qty.label}
🔖 SKU: ${sku}
🚚 ${locationText}
💰 $${qty.price}

Could you confirm availability and shipping time? Thanks!`);
    window.open(`https://wa.me/8618059245534?text=${msg}`, '_blank');
  };

  document.getElementById('modalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal(e) {
  if (e.target === document.getElementById('modalOverlay')) closeModalDirect();
}
function closeModalDirect() {
  document.getElementById('modalOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

// ================================================================
// MOBILE NAV
// ================================================================
function openMobileNav() { document.getElementById('mobileNav').classList.add('open'); document.body.style.overflow = 'hidden'; }
function closeMobileNavDirect() { document.getElementById('mobileNav').classList.remove('open'); document.body.style.overflow = ''; }
function closeMobileNav(e) { if (e.target === document.getElementById('mobileNav')) closeMobileNavDirect(); }

// ================================================================
// SCROLL TOP
// ================================================================
window.addEventListener('scroll', () => {
  document.getElementById('scrollTop').classList.toggle('visible', window.scrollY > 400);
});

// ================================================================
// KEYBOARD
// ================================================================
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { 
    closeModalDirect(); 
    closeMobileNavDirect();
    closePriceModalDirect();
    closeShippingModalDirect();
  }
});

// ================================================================
// INIT
// ================================================================
buildThemeTabs();
buildSidebar();
renderProducts();
