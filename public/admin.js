// Dapur Petisah - Backoffice CMS Logic

document.addEventListener("DOMContentLoaded", () => {
  // --- State Management ---
  let products = [];
  let token = sessionStorage.getItem("adminToken");

  // --- DOM Elements ---
  const loginContainer = document.getElementById("login-container");
  const dashboardContainer = document.getElementById("dashboard-container");
  const loginForm = document.getElementById("login-form");
  const loginPasswordInput = document.getElementById("admin-password");
  const loginError = document.getElementById("login-error");
  
  const logoutBtn = document.getElementById("logout-btn");
  const addProductBtn = document.getElementById("add-product-btn");
  const productsEditList = document.getElementById("products-edit-list");
  const saveAllBtn = document.getElementById("save-all-btn");
  const saveStatusText = document.getElementById("save-status-text");

  // Stats Elements
  const statTotalItems = document.getElementById("stat-total-items");
  const statPriceUp = document.getElementById("stat-price-up");
  const statPriceDown = document.getElementById("stat-price-down");

  // --- Auth Checks ---
  const checkAuth = () => {
    if (token) {
      loginContainer.style.display = "none";
      dashboardContainer.style.display = "flex";
      loadProductsData();
    } else {
      loginContainer.style.display = "flex";
      dashboardContainer.style.display = "none";
    }
  };

  // Login handler
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const password = loginPasswordInput.value;
    
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password })
      });
      
      const result = await response.json();
      
      if (result.success) {
        token = result.token;
        sessionStorage.setItem("adminToken", token);
        loginError.style.display = "none";
        loginPasswordInput.value = "";
        checkAuth();
      } else {
        showLoginError(result.error || "Gagal masuk.");
      }
    } catch (err) {
      showLoginError("Koneksi gagal! Pastikan server Node berjalan.");
      console.error(err);
    }
  });

  const showLoginError = (message) => {
    loginError.textContent = message;
    loginError.style.display = "block";
  };

  // Logout handler
  logoutBtn.addEventListener("click", () => {
    sessionStorage.removeItem("adminToken");
    token = null;
    saveStatusText.className = "save-status-text";
    saveStatusText.innerHTML = `<i class="fa-solid fa-info-circle"></i> Perubahan belum disimpan ke server.`;
    checkAuth();
  });

  // --- Load Products from API ---
  const loadProductsData = async () => {
    try {
      const response = await fetch("/api/products");
      if (!response.ok) throw new Error("Gagal mengambil data produk");
      products = await response.json();
      renderEditor();
      calculateStats();
    } catch (err) {
      alert("Gagal memuat produk dari server.");
      console.error(err);
    }
  };

  // Calculate Statistics
  const calculateStats = () => {
    statTotalItems.textContent = products.length;
    
    let upCount = 0;
    let downCount = 0;
    
    products.forEach(p => {
      // Only count active products for price trends
      if (p.active !== false) {
        const diff = p.priceToday - p.priceYesterday;
        if (diff > 0) upCount++;
        if (diff < 0) downCount++;
      }
    });
    
    statPriceUp.textContent = upCount;
    statPriceDown.textContent = downCount;
  };

  // --- Render Products Editor Rows ---
  const renderEditor = () => {
    productsEditList.innerHTML = "";
    
    products.forEach(p => {
      const isPhoto = p.imageType === "photo";
      const isActive = p.active !== false;

      const row = document.createElement("div");
      row.className = `product-edit-row ${isActive ? '' : 'inactive'}`;
      row.dataset.id = p.id;
      row.innerHTML = `
        <!-- Column 1: Active switch & Image Type Selector -->
        <div style="display: flex; flex-direction: column; gap: 12px; border-right: 1px solid var(--border); padding-right: 16px;">
          <div class="admin-checkbox-group">
            <input type="checkbox" id="active-${p.id}" class="form-checkbox-active" data-id="${p.id}" ${isActive ? 'checked' : ''} style="width: 18px; height: 18px; cursor: pointer;">
            <label for="active-${p.id}" style="font-weight: 700;">AKTIF</label>
          </div>
          
          <div>
            <span class="row-label">Tipe Visual</span>
            <select id="imagetype-${p.id}" class="form-input form-select-image-type" data-id="${p.id}" style="padding: 6px 8px; font-size: 0.8rem; margin-top: 4px;">
              <option value="icon" ${!isPhoto ? 'selected' : ''}>Icon / Emoji</option>
              <option value="photo" ${isPhoto ? 'selected' : ''}>Foto (URL)</option>
            </select>
          </div>

          <!-- Icon input group -->
          <div id="icon-group-${p.id}" class="image-input-group" style="display: ${!isPhoto ? 'block' : 'none'};">
            <span class="row-label">Icon / Emoji</span>
            <input type="text" id="icon-${p.id}" class="form-input" value="${p.icon || '📦'}" style="font-size: 1.25rem; text-align: center; padding: 4px;" required>
          </div>

          <!-- Photo URL input group -->
          <div id="photo-group-${p.id}" class="image-input-group" style="display: ${isPhoto ? 'block' : 'none'};">
            <span class="row-label">Foto URL</span>
            <input type="text" id="imageurl-${p.id}" class="form-input" value="${p.imageUrl || ''}" placeholder="https://..." style="font-size: 0.8rem; padding: 6px;">
          </div>
        </div>
        
        <!-- Column 2: Name & Category -->
        <div class="prod-meta-inputs" style="border-right: 1px solid var(--border); padding-right: 16px; height: 100%; display: flex; flex-direction: column; justify-content: center;">
          <div>
            <span class="row-label">Nama Bahan Masak</span>
            <input type="text" id="name-${p.id}" class="form-input" value="${p.name}" required>
          </div>
          <div style="margin-top: 10px;">
            <span class="row-label">Kategori</span>
            <select id="category-${p.id}" class="form-input" style="padding: 8px 12px; margin-top: 4px;">
              <option value="cabai" ${p.category === 'cabai' ? 'selected' : ''}>🌶️ Cabai</option>
              <option value="bawang" ${p.category === 'bawang' ? 'selected' : ''}>🧅 Bawang-Bawangan</option>
              <option value="ikan" ${p.category === 'ikan' ? 'selected' : ''}>🐟 Teri & Ikan Asin</option>
              <option value="bumbu" ${p.category === 'bumbu' ? 'selected' : ''}>🍯 Bumbu & Lainnya</option>
              <option value="sayur" ${p.category === 'sayur' ? 'selected' : ''}>🍅 Sayuran Segar</option>
            </select>
          </div>
        </div>

        <!-- Column 3: Description, Unit, Prices -->
        <div style="display: grid; grid-template-columns: 2fr 1fr 1.2fr 1.2fr; gap: 16px; align-items: start; height: 100%;">
          <div>
            <span class="row-label">Deskripsi Produk</span>
            <textarea id="desc-${p.id}" class="form-input" style="height: 80px; resize: none; font-size: 0.85rem; margin-top: 4px;" required>${p.description}</textarea>
          </div>

          <div>
            <span class="row-label">Satuan Jual</span>
            <input type="text" id="unit-${p.id}" class="form-input" value="${p.unit}" placeholder="1 kg" style="margin-top: 4px;" required>
          </div>

          <div>
            <span class="row-label">Harga Kemarin</span>
            <input type="number" id="yesterday-${p.id}" class="form-input price-change-input" value="${p.priceYesterday}" min="0" step="1000" style="margin-top: 4px;" required>
          </div>

          <div>
            <span class="row-label">Harga Hari Ini</span>
            <input type="number" id="today-${p.id}" class="form-input price-change-input" value="${p.priceToday}" min="0" step="1000" style="margin-top: 4px;" required>
          </div>
        </div>
      `;
      
      productsEditList.appendChild(row);
    });

    // Add UI change listeners dynamically
    addEditorEventListeners();
  };

  const addEditorEventListeners = () => {
    // 1. Unsaved Changes warning
    document.querySelectorAll(".form-input, .form-checkbox-active").forEach(input => {
      input.addEventListener("input", () => {
        markAsUnsaved();
      });
    });

    // 2. Active Toggle Change (Opacity toggle)
    document.querySelectorAll(".form-checkbox-active").forEach(checkbox => {
      checkbox.addEventListener("change", (e) => {
        const id = e.target.dataset.id;
        const row = document.querySelector(`.product-edit-row[data-id="${id}"]`);
        if (e.target.checked) {
          row.classList.remove("inactive");
        } else {
          row.classList.add("inactive");
        }
        markAsUnsaved();
      });
    });

    // 3. Image Type Selector Switch (Emoji vs Photo URL input block toggler)
    document.querySelectorAll(".form-select-image-type").forEach(select => {
      select.addEventListener("change", (e) => {
        const id = e.target.dataset.id;
        const iconGroup = document.getElementById(`icon-group-${id}`);
        const photoGroup = document.getElementById(`photo-group-${id}`);
        
        if (e.target.value === "photo") {
          iconGroup.style.display = "none";
          photoGroup.style.display = "block";
        } else {
          iconGroup.style.display = "block";
          photoGroup.style.display = "none";
        }
        markAsUnsaved();
      });
    });
  };

  const markAsUnsaved = () => {
    saveStatusText.className = "save-status-text";
    saveStatusText.innerHTML = `<i class="fa-solid fa-triangle-exclamation" style="color: var(--danger);"></i> Ada perubahan yang belum disimpan!`;
  };

  // --- Add New Product Button Logic ---
  addProductBtn.addEventListener("click", () => {
    const newId = `produk-${Date.now()}`;
    const newProduct = {
      id: newId,
      name: "Produk Baru",
      category: "cabai",
      description: "Deskripsi produk baru segar pilihan.",
      unit: "1 kg",
      priceToday: 0,
      priceYesterday: 0,
      icon: "📦",
      imageType: "icon",
      imageUrl: "",
      active: true
    };

    products.push(newProduct);
    
    // Render editor again to display the new item row at the bottom
    renderEditor();
    
    // Focus on the name of the new product
    setTimeout(() => {
      const nameInput = document.getElementById(`name-${newId}`);
      if (nameInput) {
        nameInput.focus();
        nameInput.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 100);

    markAsUnsaved();
  });

  // --- Save All Changes to Server ---
  saveAllBtn.addEventListener("click", async () => {
    const updatedProducts = [];
    const rows = document.querySelectorAll(".product-edit-row");
    let isValid = true;
    
    rows.forEach(row => {
      const id = row.dataset.id;
      const name = document.getElementById(`name-${id}`).value.trim();
      const category = document.getElementById(`category-${id}`).value;
      const description = document.getElementById(`desc-${id}`).value.trim();
      const unit = document.getElementById(`unit-${id}`).value.trim();
      const icon = document.getElementById(`icon-${id}`).value.trim();
      const imageType = document.getElementById(`imagetype-${id}`).value;
      const imageUrl = document.getElementById(`imageurl-${id}`).value.trim();
      const priceYesterday = parseInt(document.getElementById(`yesterday-${id}`).value);
      const priceToday = parseInt(document.getElementById(`today-${id}`).value);
      const active = document.getElementById(`active-${id}`).checked;

      if (!name || !description || !unit || (imageType === "icon" && !icon) || (imageType === "photo" && !imageUrl) || isNaN(priceYesterday) || isNaN(priceToday)) {
        isValid = false;
        // Highlight row
        row.style.borderColor = "var(--danger)";
        return;
      }

      updatedProducts.push({
        id,
        name,
        category,
        description,
        unit,
        icon,
        imageType,
        imageUrl,
        priceYesterday,
        priceToday,
        active
      });
    });

    if (!isValid) {
      alert("Harap lengkapi semua kolom dengan nilai yang valid! Jika memilih visual Foto, pastikan link URL foto telah diisi.");
      return;
    }

    // Show loading UI on button
    const originalBtnHTML = saveAllBtn.innerHTML;
    saveAllBtn.disabled = true;
    saveAllBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan...`;
    
    try {
      const response = await fetch("/api/admin/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ products: updatedProducts })
      });

      const result = await response.json();

      if (result.success) {
        // Update local state and statistics
        products = updatedProducts;
        calculateStats();
        
        saveStatusText.className = "save-status-text success";
        saveStatusText.innerHTML = `<i class="fa-solid fa-circle-check"></i> Semua perubahan berhasil disimpan ke database VPS!`;
        
        // Render again to reset watch listeners and style borders
        renderEditor();
      } else {
        saveStatusText.className = "save-status-text";
        saveStatusText.innerHTML = `<i class="fa-solid fa-circle-xmark" style="color: var(--danger);"></i> Gagal menyimpan: ${result.error}`;
      }
    } catch (err) {
      saveStatusText.className = "save-status-text";
      saveStatusText.innerHTML = `<i class="fa-solid fa-circle-xmark" style="color: var(--danger);"></i> Gagal menghubungi server API.`;
      console.error(err);
    } finally {
      saveAllBtn.disabled = false;
      saveAllBtn.innerHTML = originalBtnHTML;
    }
  });

  // --- Run Auth Setup on Load ---
  checkAuth();
});
