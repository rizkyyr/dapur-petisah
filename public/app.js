// Dapur Petisah - Application Logic

document.addEventListener("DOMContentLoaded", () => {
  // --- State Management ---
  let cart = [];
  let products = []; // Loaded dynamically from API
  let currentCategory = "all";
  let searchQuery = "";

  // --- Default Fallback Products (for offline / direct file preview) ---
  const fallbackProducts = [
    {
      id: "cabai-merah",
      name: "Cabai Merah Keriting",
      category: "cabai",
      description: "Cabai merah keriting segar pilihan, langsung dari Karo. Pedas mantap.",
      unit: "1 kg",
      priceToday: 48000,
      priceYesterday: 42000,
      icon: "🌶️"
    },
    {
      id: "cabai-rawit",
      name: "Cabai Rawit Setan",
      category: "cabai",
      description: "Cabai rawit setan tingkat kepedasan maksimal. Sangat cocok untuk sambal.",
      unit: "1 kg",
      priceToday: 62000,
      priceYesterday: 65000,
      icon: "🔥"
    },
    {
      id: "cabai-hijau",
      name: "Cabai Hijau Besar",
      category: "cabai",
      description: "Cabai hijau besar segar, tidak terlalu pedas. Ideal untuk tumisan.",
      unit: "1 kg",
      priceToday: 32000,
      priceYesterday: 32000,
      icon: "🌱"
    },
    {
      id: "tomat",
      name: "Tomat Berastagi",
      category: "sayur",
      description: "Tomat Berastagi super merah, tebal, dan berair. Kaya vitamin.",
      unit: "1 kg",
      priceToday: 14000,
      priceYesterday: 16000,
      icon: "🍅"
    },
    {
      id: "bawang-putih",
      name: "Bawang Putih Kating",
      category: "bawang",
      description: "Bawang putih jenis kating pilihan dengan siung besar, aroma sangat harum.",
      unit: "1 kg",
      priceToday: 38000,
      priceYesterday: 38000,
      icon: "🧄"
    },
    {
      id: "bawang-merah",
      name: "Bawang Merah Samosir",
      category: "bawang",
      description: "Bawang merah asli Samosir, wangi khas dan kandungan air rendah.",
      unit: "1 kg",
      priceToday: 40000,
      priceYesterday: 45000,
      icon: "🧅"
    },
    {
      id: "gula-merah",
      name: "Gula Merah Asli",
      category: "bumbu",
      description: "Gula merah / gula jawa murni tanpa campuran bahan pengawet.",
      unit: "1 kg",
      priceToday: 24000,
      priceYesterday: 22000,
      icon: "🍯"
    },
    {
      id: "teri-medan",
      name: "Teri Khas Medan (Super)",
      category: "ikan",
      description: "Teri nasi khas Medan kualitas ekspor. Putih bersih, garing, sangat gurih.",
      unit: "1 kg",
      priceToday: 135000,
      priceYesterday: 140000,
      icon: "🐟"
    },
    {
      id: "teri-belah",
      name: "Teri Belah Premium",
      category: "ikan",
      description: "Teri jengki belah kualitas premium, sudah dibersihkan dari kepala.",
      unit: "1 kg",
      priceToday: 88000,
      priceYesterday: 85000,
      icon: "🍤"
    },
    {
      id: "ikan-asin",
      name: "Ikan Asin Gembung",
      category: "ikan",
      description: "Ikan asin gembung jemur matahari asli, dikeringkan secara higienis.",
      unit: "1 kg",
      priceToday: 55000,
      priceYesterday: 55000,
      icon: "🎏"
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

      // Check if product is already in cart to display its quantity
      const cartItem = cart.find(item => item.id === product.id);
      const qtyInCart = cartItem ? cartItem.quantity : 1;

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
          
          <div class="product-actions">
            <div class="qty-selector">
              <button class="qty-btn dec-btn" data-id="${product.id}" aria-label="Kurangi jumlah">-</button>
              <div class="qty-val" id="qty-${product.id}">${qtyInCart}</div>
              <button class="qty-btn inc-btn" data-id="${product.id}" aria-label="Tambah jumlah">+</button>
            </div>
            <button class="btn btn-primary add-cart-btn" data-id="${product.id}">
              <i class="fa-solid fa-cart-plus"></i> Tambah
            </button>
          </div>
        </div>
      `;
      
      productsGrid.appendChild(card);
    });

    addCardEventListeners();
  };

  // Card interaction handlers
  const addCardEventListeners = () => {
    // Quantity Increment
    document.querySelectorAll(".inc-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = e.target.dataset.id;
        const qtyEl = document.getElementById(`qty-${id}`);
        let currentQty = parseInt(qtyEl.textContent);
        qtyEl.textContent = currentQty + 1;
      });
    });

    // Quantity Decrement
    document.querySelectorAll(".dec-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = e.target.dataset.id;
        const qtyEl = document.getElementById(`qty-${id}`);
        let currentQty = parseInt(qtyEl.textContent);
        if (currentQty > 1) {
          qtyEl.textContent = currentQty - 1;
        }
      });
    });

    // Add To Cart
    document.querySelectorAll(".add-cart-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const btnEl = e.currentTarget;
        const id = btnEl.dataset.id;
        const qtyEl = document.getElementById(`qty-${id}`);
        const qty = parseInt(qtyEl.textContent);
        
        addToCart(id, qty);
        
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
  const addToCart = (productId, quantity) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        icon: product.icon,
        unit: product.unit,
        price: product.priceToday,
        quantity: quantity
      });
    }

    updateCartUI();
  };

  const changeCartQuantity = (productId, delta) => {
    const item = cart.find(i => i.id === productId);
    if (!item) return;

    item.quantity += delta;
    
    if (item.quantity <= 0) {
      removeFromCart(productId);
    } else {
      updateCartUI();
    }
  };

  const removeFromCart = (productId) => {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
  };

  const updateCartUI = () => {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountBadge.textContent = totalItems;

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
        const itemSubtotal = item.price * item.quantity;
        const cartItemEl = document.createElement("div");
        cartItemEl.className = "cart-item";
        cartItemEl.innerHTML = `
          <div class="cart-item-icon">${item.icon}</div>
          <div class="cart-item-details">
            <h5>${item.name}</h5>
            <div class="cart-item-meta">
              <span class="cart-item-price">${formatIDR(item.price)} / ${item.unit}</span>
              <div class="cart-item-qty-actions">
                <button class="cart-qty-btn dec-cart-btn" data-id="${item.id}">-</button>
                <span class="cart-qty-val">${item.quantity}</span>
                <button class="cart-qty-btn inc-cart-btn" data-id="${item.id}">+</button>
              </div>
            </div>
          </div>
          <div class="cart-item-right">
            <span class="cart-item-total">${formatIDR(itemSubtotal)}</span>
            <button class="cart-item-remove" data-id="${item.id}">
              <i class="fa-solid fa-trash-can"></i> Hapus
            </button>
          </div>
        `;
        cartItemsContainer.appendChild(cartItemEl);
      });

      addCartDrawerEventListeners();
    }

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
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
    
    // Store phone number for WhatsApp redirection
    const storePhoneNumber = "6281234567890"; 
    
    let message = `*Halo Dapur Petisah (Pasar Petisah Medan)* 👋\n`;
    message += `Saya ingin memesan bahan masakan segar berikut:\n\n`;
    message += `*Daftar Belanja:*\n`;
    
    cart.forEach((item, index) => {
      const itemSubtotal = item.price * item.quantity;
      message += `${index + 1}. ${item.icon} *${item.name}* (${item.unit})\n`;
      message += `   Jumlah: *${item.quantity}x* (${formatIDR(item.price)})\n`;
      message += `   Subtotal: *${formatIDR(itemSubtotal)}*\n\n`;
    });
    
    const grandTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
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
