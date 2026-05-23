// Dapur Petisah - Application Logic

document.addEventListener("DOMContentLoaded", () => {
  // --- State Management ---
  let cart = [];
  let products = []; // Loaded dynamically from API
  let currentCategory = "all";
  let searchQuery = "";
  
  // Track selected unit per product card ("kg" or "g"). Defaults to "kg".
  const activeCardUnits = {};

  // --- Default Fallback Products (for offline / direct file preview) ---
  const fallbackProducts = [
    {
      id: "cabai-merah",
      name: "Cabai Merah Keriting",
      category: "cabai",
      description: "Cabai merah keriting segar pilihan, langsung dari petani Karo. Pedas mantap.",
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
      description: "Cabai rawit setan tingkat kepedasan maksimal. Sangat cocok untuk sambal.",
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
      description: "Cabai hijau besar segar, tidak terlalu pedas. Ideal untuk tumisan.",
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
      description: "Tomat Berastagi super merah, tebal, dan berair. Kaya vitamin.",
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
      description: "Bawang putih jenis kating pilihan dengan siung besar, aroma sangat harum.",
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
      description: "Bawang merah asli Samosir, wangi khas dan kandungan air rendah.",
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
      description: "Gula merah / gula jawa murni tanpa campuran bahan pengawet.",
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
      description: "Teri nasi khas Medan kualitas ekspor. Putih bersih, garing, sangat gurih.",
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
      description: "Teri jengki belah kualitas premium, sudah dibersihkan dari kepala.",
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
      description: "Ikan asin gembung jemur matahari asli, dikeringkan secara higienis.",
      unit: "1 kg",
      priceToday: 55000,
      priceYesterday: 55000,
      icon: "🎏",
      imageType: "icon",
      imageUrl: "",
      active: true
    }
  ];

  // --- DOM Elements ---
  const productsGrid = document.getElementById("products-grid");
  const searchInput = document.getElementById("search-input");
  const filterTabs = document.querySelectorAll(".filter-tab");
  
  // Cart DOM elements
  const cartToggleBtn = document.getElementById("cart-toggle-btn");
  const closeCartBtn = document.getElementById("close-cart-btn");
  const cartDrawer = document.getElementById("cart-drawer");
  const cartOverlay = document.getElementById("cart-overlay");
  const cartCountBadge = document.getElementById("cart-count");
  const cartItemsContainer = document.getElementById("cart-items-container");
  const cartEmptyState = document.getElementById("cart-empty-state");
  const cartFooterForm = document.getElementById("cart-footer-form");
  const cartSubtotalEl = document.getElementById("cart-subtotal");
  const cartTotalEl = document.getElementById("cart-total");
  const checkoutForm = document.getElementById("checkout-form");
  const closeCartLink = document.querySelector(".close-cart-link");

  // --- Helper Functions ---
  
  // Format Number to IDR Currency
  const formatIDR = (number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(number);
  };

  // --- Fetch Products from API ---
  const fetchProducts = async () => {
    try {
      const response = await fetch("/api/products");
      if (!response.ok) throw new Error("Gagal mengambil data dari server");
      products = await response.json();
      console.log("🔌 Loaded products from CMS database API");
    } catch (err) {
      console.warn("⚠️ API offline / loading directly via file. Using fallback database.", err);
      products = [...fallbackProducts];
    }
    renderCatalog();
  };

  // --- Product Catalog Rendering ---
  const renderCatalog = () => {
    productsGrid.innerHTML = "";
    
    // Filter by Category and Search Query
    const filteredProducts = products.filter(product => {
      const isProductActive = product.active !== false; // Default to active
      const matchesCategory = currentCategory === "all" || product.category === currentCategory;
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            product.description.toLowerCase().includes(searchQuery.toLowerCase());
      return isProductActive && matchesCategory && matchesSearch;
    });

    if (filteredProducts.length === 0) {
      productsGrid.innerHTML = `
        <div class="text-center" style="grid-column: 1 / -1; padding: 60px 20px;">
          <i class="fa-solid fa-face-frown" style="font-size: 3.5rem; color: var(--muted); margin-bottom: 16px;"></i>
          <h4>Bahan Masakan Tidak Ditemukan</h4>
          <p style="color: var(--muted);">Coba cari kata kunci lain atau pilih kategori yang berbeda.</p>
        </div>
      `;
      return;
    }

    filteredProducts.forEach(product => {
      // Calculate Price Trend
      const priceDiff = product.priceToday - product.priceYesterday;
      let trendClass = "stable";
      let trendIcon = "=";
      let trendLabel = "Stabil";
      let trendText = "";

      if (priceDiff > 0) {
        trendClass = "up";
        trendIcon = "▲";
        trendLabel = "Naik";
        trendText = `${trendIcon} ${trendLabel} (${formatIDR(priceDiff)})`;
      } else if (priceDiff < 0) {
        trendClass = "down";
        trendIcon = "▼";
        trendLabel = "Turun";
        trendText = `${trendIcon} ${trendLabel} (${formatIDR(Math.abs(priceDiff))})`;
      } else {
        trendText = `${trendIcon} Stabil`;
      }

      // Check current active unit mode for this product
      const activeUnit = activeCardUnits[product.id] || "kg";
      const initialQty = activeUnit === "kg" ? 1 : 100;

      // Determine product photo vs emoji icon
      const visualElement = product.imageType === "photo" && product.imageUrl
        ? `<img src="${product.imageUrl}" class="product-photo" alt="${product.name}">`
        : `<div class="product-icon">${product.icon || '📦'}</div>`;

      // Create Product Card
      const card = document.createElement("div");
      card.className = "product-card";
      card.innerHTML = `
        <span class="product-badge-category">${product.category}</span>
        <span class="price-trend-badge ${trendClass}">${trendText}</span>
        
        <div class="product-image-container">
          ${visualElement}
          <div class="product-image-overlay"></div>
        </div>
        
        <div class="product-body">
          <h4 class="product-name">${product.name}</h4>
          <p class="product-desc">${product.description}</p>
          
          <div class="product-info-row">
            <span>Satuan Jual:</span>
            <span class="product-unit">${product.unit}</span>
          </div>
          
          <div class="product-prices">
            <div class="price-box price-yesterday">
              <span class="price-label">Kemarin</span>
              <span class="price-val">${formatIDR(product.priceYesterday)}</span>
            </div>
            <div class="price-box price-today">
              <span class="price-label">Hari Ini</span>
              <span class="price-val">${formatIDR(product.priceToday)}</span>
            </div>
          </div>
          
          <div class="product-actions-wrapper">
            <!-- Unit toggle: Kg vs Gram -->
            <div class="unit-toggle-container">
              <button class="unit-toggle-btn ${activeUnit === 'kg' ? 'active' : ''}" data-unit="kg" data-id="${product.id}">Kg</button>
              <button class="unit-toggle-btn ${activeUnit === 'g' ? 'active' : ''}" data-unit="g" data-id="${product.id}">Gram</button>
            </div>
            
            <div class="product-actions">
              <div class="qty-selector">
                <button class="qty-btn dec-btn" data-id="${product.id}" aria-label="Kurangi jumlah">-</button>
                <div class="qty-val" id="qty-${product.id}">${initialQty}</div>
                <span class="qty-unit-label" id="unit-label-${product.id}">${activeUnit}</span>
                <button class="qty-btn inc-btn" data-id="${product.id}" aria-label="Tambah jumlah">+</button>
              </div>
              <button class="btn btn-primary add-cart-btn" data-id="${product.id}">
                <i class="fa-solid fa-cart-plus"></i> Tambah
              </button>
            </div>
          </div>
        </div>
      `;
      
      productsGrid.appendChild(card);
    });

    addCardEventListeners();
  };

  // Card interaction handlers
  const addCardEventListeners = () => {
    // 1. Kg / Gram Toggle Buttons
    document.querySelectorAll(".unit-toggle-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = e.target.dataset.id;
        const unit = e.target.dataset.unit;
        
        // Update state
        activeCardUnits[id] = unit;
        
        // Update UI styles of sibling buttons
        const parent = e.target.closest(".unit-toggle-container");
        parent.querySelectorAll(".unit-toggle-btn").forEach(b => b.classList.remove("active"));
        e.target.classList.add("active");
        
        // Update unit text label and reset values
        const labelEl = document.getElementById(`unit-label-${id}`);
        const qtyEl = document.getElementById(`qty-${id}`);
        
        if (unit === "kg") {
          labelEl.textContent = "kg";
          qtyEl.textContent = "1";
        } else {
          labelEl.textContent = "g";
          qtyEl.textContent = "100"; // min Grams
        }
      });
    });

    // 2. Quantity Increment
    document.querySelectorAll(".inc-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = e.target.dataset.id;
        const qtyEl = document.getElementById(`qty-${id}`);
        let currentQty = parseInt(qtyEl.textContent);
        const unit = activeCardUnits[id] || "kg";
        
        if (unit === "kg") {
          qtyEl.textContent = currentQty + 1;
        } else {
          qtyEl.textContent = currentQty + 100; // Step of 100g
        }
      });
    });

    // 3. Quantity Decrement
    document.querySelectorAll(".dec-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = e.target.dataset.id;
        const qtyEl = document.getElementById(`qty-${id}`);
        let currentQty = parseInt(qtyEl.textContent);
        const unit = activeCardUnits[id] || "kg";
        
        if (unit === "kg") {
          if (currentQty > 1) {
            qtyEl.textContent = currentQty - 1;
          }
        } else {
          if (currentQty > 100) { // Min limit 100g
            qtyEl.textContent = currentQty - 100;
          }
        }
      });
    });

    // 4. Add To Cart
    document.querySelectorAll(".add-cart-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const btnEl = e.currentTarget;
        const id = btnEl.dataset.id;
        const qtyEl = document.getElementById(`qty-${id}`);
        const qty = parseInt(qtyEl.textContent);
        const unit = activeCardUnits[id] || "kg";
        
        addToCart(id, qty, unit);
        
        // Visual Feedback
        const originalHTML = btnEl.innerHTML;
        btnEl.innerHTML = `<i class="fa-solid fa-check"></i> Ditambahkan`;
        btnEl.style.backgroundColor = "var(--primary-hover)";
        
        setTimeout(() => {
          btnEl.innerHTML = originalHTML;
          btnEl.style.backgroundColor = "";
        }, 1200);
      });
    });
  };

  // --- Search & Filter Setup ---
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderCatalog();
  });

  filterTabs.forEach(tab => {
    tab.addEventListener("click", (e) => {
      filterTabs.forEach(t => t.classList.remove("active"));
      e.target.classList.add("active");
      currentCategory = e.target.dataset.category;
      renderCatalog();
    });
  });

  // --- Shopping Cart Logic ---
  
  const addToCart = (productId, quantity, unit) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    // Separate identical items by unit size (e.g. cabai-merah-kg is distinct from cabai-merah-g)
    const cartItemId = `${productId}-${unit}`;
    const existingItem = cart.find(item => item.cartItemId === cartItemId);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({
        cartItemId: cartItemId,
        id: product.id,
        name: product.name,
        icon: product.icon,
        unit: unit,
        price: product.priceToday, // baseline price per kg
        quantity: quantity
      });
    }

    updateCartUI();
  };

  const changeCartQuantity = (cartItemId, delta) => {
    const item = cart.find(i => i.cartItemId === cartItemId);
    if (!item) return;

    // Gram steps by 100g, Kilogram steps by 1
    const qtyStep = item.unit === "g" ? delta * 100 : delta;
    item.quantity += qtyStep;
    
    // Check boundaries for removal
    if (item.unit === "kg" && item.quantity <= 0) {
      removeFromCart(cartItemId);
    } else if (item.unit === "g" && item.quantity < 100) {
      removeFromCart(cartItemId);
    } else {
      updateCartUI();
    }
  };

  const removeFromCart = (cartItemId) => {
    cart = cart.filter(item => item.cartItemId !== cartItemId);
    updateCartUI();
  };

  const updateCartUI = () => {
    // Total lines in cart (distinct item types)
    cartCountBadge.textContent = cart.length;

    // Pulse animation
    cartCountBadge.classList.remove("pulse");
    void cartCountBadge.offsetWidth;
    cartCountBadge.classList.add("pulse");

    cartItemsContainer.innerHTML = "";
    
    if (cart.length === 0) {
      cartEmptyState.classList.add("visible");
      cartFooterForm.classList.remove("visible");
    } else {
      cartEmptyState.classList.remove("visible");
      cartFooterForm.classList.add("visible");

      cart.forEach(item => {
        // Compute price proportionally (grams divided by 1000)
        const itemSubtotal = item.unit === "kg"
          ? item.price * item.quantity
          : (item.price / 1000) * item.quantity;

        const displayUnit = item.unit === "kg" ? "kg" : "Gram";
        const priceLabel = `${formatIDR(item.price)} / kg`;

        const cartItemEl = document.createElement("div");
        cartItemEl.className = "cart-item";
        cartItemEl.innerHTML = `
          <div class="cart-item-icon">${item.icon}</div>
          <div class="cart-item-details">
            <h5>${item.name}</h5>
            <div class="cart-item-meta">
              <span class="cart-item-price">${priceLabel}</span>
              <div class="cart-item-qty-actions">
                <button class="qty-btn dec-cart-btn" data-id="${item.cartItemId}">-</button>
                <span class="cart-qty-val">${item.quantity} ${item.unit}</span>
                <button class="qty-btn inc-cart-btn" data-id="${item.cartItemId}">+</button>
              </div>
            </div>
          </div>
          <div class="cart-item-right">
            <span class="cart-item-total">${formatIDR(itemSubtotal)}</span>
            <button class="cart-item-remove" data-id="${item.cartItemId}">
              <i class="fa-solid fa-trash-can"></i> Hapus
            </button>
          </div>
        `;
        cartItemsContainer.appendChild(cartItemEl);
      });

      addCartDrawerEventListeners();
    }

    // Recalculate subtotal
    const subtotal = cart.reduce((sum, item) => {
      const itemPrice = item.unit === "kg"
        ? item.price * item.quantity
        : (item.price / 1000) * item.quantity;
      return sum + itemPrice;
    }, 0);
    
    cartSubtotalEl.textContent = formatIDR(subtotal);
    cartTotalEl.textContent = formatIDR(subtotal);
  };

  const addCartDrawerEventListeners = () => {
    document.querySelectorAll(".inc-cart-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = e.target.dataset.id;
        changeCartQuantity(id, 1);
      });
    });

    document.querySelectorAll(".dec-cart-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = e.target.dataset.id;
        changeCartQuantity(id, -1);
      });
    });

    document.querySelectorAll(".cart-item-remove").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = e.currentTarget.dataset.id;
        removeFromCart(id);
      });
    });
  };

  const toggleCartDrawer = () => {
    cartDrawer.classList.toggle("open");
    cartOverlay.classList.toggle("open");
  };

  cartToggleBtn.addEventListener("click", toggleCartDrawer);
  closeCartBtn.addEventListener("click", toggleCartDrawer);
  cartOverlay.addEventListener("click", toggleCartDrawer);
  
  if (closeCartLink) {
    closeCartLink.addEventListener("click", toggleCartDrawer);
  }

  // --- WhatsApp Order Formatting ---
  checkoutForm.addEventListener("submit", (e) => {
    e.preventDefault();
    
    const customerName = document.getElementById("customer-name").value;
    const customerAddress = document.getElementById("customer-address").value;
    const customerNotes = document.getElementById("customer-notes").value;
    
    // Updated Business Phone Number
    const storePhoneNumber = "6282297643263"; 
    
    let message = `*Halo Dapur Petisah (Pasar Petisah Medan)* 👋\n`;
    message += `Saya ingin memesan bahan masakan segar berikut:\n\n`;
    message += `*Daftar Belanja:*\n`;
    
    cart.forEach((item, index) => {
      const itemSubtotal = item.unit === "kg"
        ? item.price * item.quantity
        : (item.price / 1000) * item.quantity;
      
      const displayAmount = item.unit === "kg"
        ? `${item.quantity} kg`
        : `${item.quantity} Gram`;

      message += `${index + 1}. ${item.icon} *${item.name}*\n`;
      message += `   Jumlah: *${displayAmount}* (${formatIDR(item.price)} / kg)\n`;
      message += `   Subtotal: *${formatIDR(itemSubtotal)}*\n\n`;
    });
    
    const grandTotal = cart.reduce((sum, item) => {
      const itemPrice = item.unit === "kg"
        ? item.price * item.quantity
        : (item.price / 1000) * item.quantity;
      return sum + itemPrice;
    }, 0);
    
    message += `----------------------------------\n`;
    message += `*Total Bayar:* *${formatIDR(grandTotal)}*\n`;
    message += `_(Gratis Ongkir & Diantar Hari yang Sama)_\n\n`;
    
    message += `*Detail Pengiriman:*\n`;
    message += `📍 *Nama Penerima:* ${customerName}\n`;
    message += `📍 *Alamat Lengkap:* ${customerAddress}\n`;
    
    if (customerNotes.trim() !== "") {
      message += `📍 *Catatan:* ${customerNotes}\n`;
    }
    
    message += `\nMohon diproses untuk pengiriman hari ini. Terima kasih!`;
    
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${storePhoneNumber}&text=${encodedMessage}`;
    
    window.open(whatsappUrl, "_blank");
  });

  // --- Initialize ---
  fetchProducts();
});
