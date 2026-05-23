const express = require('express');
const path = require('path');
const cors = require('cors');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'petisah123';
const DATA_DIR = path.join(__dirname, 'data');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');

// Session token for simple authentication
const AUTH_TOKEN = 'token-dapur-petisah-admin-secure-2026';

// Default products data with expanded schema
const defaultProducts = [
  {
    id: "cabai-merah",
    name: "Cabai Merah Keriting",
    category: "cabai",
    description: "Cabai merah keriting segar pilihan, langsung dari petani Karo. Pedas mantap dan warna merah menyala.",
    unit: "1 kg",
    priceToday: 48000,
    priceYesterday: 42000,
    icon: "🌶️",
    imageType: "icon",
    imageUrl: "",
    active: true
  },
  {
    id: "cabai-rawit",
    name: "Cabai Rawit Setan",
    category: "cabai",
    description: "Cabai rawit setan tingkat kepedasan maksimal. Sangat cocok untuk sambal dan masakan pedas Medan.",
    unit: "1 kg",
    priceToday: 62000,
    priceYesterday: 65000,
    icon: "🔥",
    imageType: "icon",
    imageUrl: "",
    active: true
  },
  {
    id: "cabai-hijau",
    name: "Cabai Hijau Besar",
    category: "cabai",
    description: "Cabai hijau besar segar, tidak terlalu pedas. Ideal untuk tumisan, sambal ijo khas Minang/Medan.",
    unit: "1 kg",
    priceToday: 32000,
    priceYesterday: 32000,
    icon: "🌱",
    imageType: "icon",
    imageUrl: "",
    active: true
  },
  {
    id: "tomat",
    name: "Tomat Berastagi",
    category: "sayur",
    description: "Tomat Berastagi super merah, tebal, dan berair. Kaya vitamin, segar tahan lama.",
    unit: "1 kg",
    priceToday: 14000,
    priceYesterday: 16000,
    icon: "🍅",
    imageType: "icon",
    imageUrl: "",
    active: true
  },
  {
    id: "bawang-putih",
    name: "Bawang Putih Kating",
    category: "bawang",
    description: "Bawang putih jenis kating pilihan dengan siung besar, aroma sangat harum dan padat.",
    unit: "1 kg",
    priceToday: 38000,
    priceYesterday: 38000,
    icon: "🧄",
    imageType: "icon",
    imageUrl: "",
    active: true
  },
  {
    id: "bawang-merah",
    name: "Bawang Merah Samosir",
    category: "bawang",
    description: "Bawang merah asli Samosir, wangi khas dan kandungan air rendah, sangat sedap untuk bumbu.",
    unit: "1 kg",
    priceToday: 40000,
    priceYesterday: 45000,
    icon: "🧅",
    imageType: "icon",
    imageUrl: "",
    active: true
  },
  {
    id: "gula-merah",
    name: "Gula Merah Asli",
    category: "bumbu",
    description: "Gula merah / gula jawa murni tanpa campuran bahan pengawet. Manis alami dan legit.",
    unit: "1 kg",
    priceToday: 24000,
    priceYesterday: 22000,
    icon: "🍯",
    imageType: "icon",
    imageUrl: "",
    active: true
  },
  {
    id: "teri-medan",
    name: "Teri Khas Medan (Super)",
    category: "ikan",
    description: "Teri nasi khas Medan kualitas ekspor. Putih bersih, garing, rasa asin sedang, sangat gurih.",
    unit: "1 kg",
    priceToday: 135000,
    priceYesterday: 140000,
    icon: "🐟",
    imageType: "icon",
    imageUrl: "",
    active: true
  },
  {
    id: "teri-belah",
    name: "Teri Belah Premium",
    category: "ikan",
    description: "Teri jengki belah kualitas premium, sudah dibersihkan dari kepala dan kotoran. Siap goreng.",
    unit: "1 kg",
    priceToday: 88000,
    priceYesterday: 85000,
    icon: "🍤",
    imageType: "icon",
    imageUrl: "",
    active: true
  },
  {
    id: "ikan-asin",
    name: "Ikan Asin Gembung",
    category: "ikan",
    description: "Ikan asin gembung jemur matahari asli, dikeringkan secara higienis, asin pas, berdaging tebal.",
    unit: "1 kg",
    priceToday: 55000,
    priceYesterday: 55000,
    icon: "🎏",
    imageType: "icon",
    imageUrl: "",
    active: true
  }
];

// Ensure Data Directory and Products File Exist on Startup
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

if (!fs.existsSync(PRODUCTS_FILE)) {
  fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(defaultProducts, null, 2), 'utf8');
  console.log('📦 Database initialized with expanded default products in data/products.json');
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API Endpoints

// 1. GET /api/products - Fetch all products
app.get('/api/products', (req, res) => {
  fs.readFile(PRODUCTS_FILE, 'utf8', (err, data) => {
    if (err) {
      console.error('Error reading database file:', err);
      return res.status(500).json({ error: 'Failed to retrieve products database.' });
    }
    try {
      const products = JSON.parse(data);
      res.json(products);
    } catch (parseErr) {
      console.error('Error parsing JSON database:', parseErr);
      res.status(500).json({ error: 'Database format error.' });
    }
  });
});

// 2. POST /api/admin/login - Authenticate admin credentials
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (password === ADMIN_PASSWORD) {
    res.json({ success: true, token: AUTH_TOKEN });
  } else {
    res.status(401).json({ success: false, error: 'Password salah!' });
  }
});

// 3. POST /api/admin/products - Update products (Requires auth token)
app.post('/api/admin/products', (req, res) => {
  const token = req.headers['authorization'];
  const { products: newProducts } = req.body;

  if (token !== `Bearer ${AUTH_TOKEN}`) {
    return res.status(403).json({ success: false, error: 'Akses ditolak: Token tidak valid.' });
  }

  if (!newProducts || !Array.isArray(newProducts)) {
    return res.status(400).json({ success: false, error: 'Format data produk salah.' });
  }

  // Save new products list to products.json file
  fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(newProducts, null, 2), 'utf8');
  console.log('💾 Products database successfully updated by admin!');
  res.json({ success: true });
});

// SPA routing callback: serve main page for all other requests
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log('==================================================');
  console.log(`🚀 Dapur Petisah CMS Server is active!`);
  console.log(`📱 Local URL: http://localhost:${PORT}`);
  console.log(`🔑 Admin Default Password: petisah123`);
  console.log('==================================================');
});
