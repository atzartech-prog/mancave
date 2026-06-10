// Mancave Collection Application Logic
// Credentials: admin / bismillah

const AUTH_KEY = "mancave_auth_token";
const DATA_KEY = "mancave_items_data";

// Default Categories
const CATEGORIES = ["All", "Gaming", "Decor", "Furniture", "Bar & Beverages", "Music", "Electronics", "Other"];

// State
let items = [];
let currentFilterCategory = "All";
let currentFilterStatus = "All"; // All, Owned, Wishlist
let currentSearchQuery = "";
let currentSortBy = "newest"; // newest, oldest, value-high, value-low, name
let editingItemId = null;

document.addEventListener("DOMContentLoaded", () => {
  initAuth();
  initApp();
});

// ==========================================
// Authentication System
// ==========================================
function initAuth() {
  const loginForm = document.getElementById("login-form");
  const loginScreen = document.getElementById("login-screen");
  const appScreen = document.getElementById("app-screen");
  const logoutBtn = document.getElementById("logout-btn");
  const loginError = document.getElementById("login-error");

  // Check login status
  if (isLoggedIn()) {
    loginScreen.classList.add("d-none");
    appScreen.classList.remove("d-none");
    loadAndRenderData();
  } else {
    loginScreen.classList.remove("d-none");
    appScreen.classList.add("d-none");
  }

  // Login Form Submission
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const username = document.getElementById("username").value.trim();
      const password = document.getElementById("password").value;

      if (username === "admin" && password === "bismillah") {
        sessionStorage.setItem(AUTH_KEY, "true");
        loginError.classList.add("d-none");
        
        // Success Transition Animation
        showToast("Login successful! Welcome back.", "success");
        setTimeout(() => {
          loginScreen.classList.add("d-none");
          appScreen.classList.remove("d-none");
          appScreen.classList.add("fade-in");
          loadAndRenderData();
        }, 800);
      } else {
        loginError.textContent = "Invalid username or password!";
        loginError.classList.remove("d-none");
        showToast("Access denied. Please check your credentials.", "error");
      }
    });
  }

  // Logout Click
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      sessionStorage.removeItem(AUTH_KEY);
      showToast("Logged out successfully.", "info");
      setTimeout(() => {
        window.location.reload();
      }, 500);
    });
  }
}

function isLoggedIn() {
  return sessionStorage.getItem(AUTH_KEY) === "true";
}

// ==========================================
// Data Initialization & Loading
// ==========================================
async function initApp() {
  // Setup category filter buttons dynamically
  setupCategoryFilters();

  // Setup search & filter event listeners
  const searchInput = document.getElementById("search-input");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      currentSearchQuery = e.target.value.toLowerCase();
      renderDashboard();
    });
  }

  const statusFilter = document.getElementById("status-filter");
  if (statusFilter) {
    statusFilter.addEventListener("change", (e) => {
      currentFilterStatus = e.target.value;
      renderDashboard();
    });
  }

  const sortBySelect = document.getElementById("sort-by");
  if (sortBySelect) {
    sortBySelect.addEventListener("change", (e) => {
      currentSortBy = e.target.value;
      renderDashboard();
    });
  }

  // Setup modals submissions
  const itemForm = document.getElementById("item-form");
  if (itemForm) {
    itemForm.addEventListener("submit", handleItemFormSubmit);
  }

  // Setup JSON import/export
  const btnExport = document.getElementById("btn-export");
  if (btnExport) {
    btnExport.addEventListener("click", exportDataJSON);
  }

  const btnImport = document.getElementById("btn-import");
  const importFile = document.getElementById("import-file");
  if (btnImport && importFile) {
    btnImport.addEventListener("click", () => importFile.click());
    importFile.addEventListener("change", importDataJSON);
  }

  // Form image picker preview
  const itemImageInput = document.getElementById("item-image-file");
  if (itemImageInput) {
    itemImageInput.addEventListener("change", handleImageUploadPreview);
  }
}

function setupCategoryFilters() {
  const container = document.getElementById("category-filters-container");
  if (!container) return;

  container.innerHTML = "";
  CATEGORIES.forEach(cat => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `btn-filter-tag ${cat === currentFilterCategory ? "active" : ""}`;
    btn.textContent = cat;
    btn.addEventListener("click", () => {
      // Toggle active states
      document.querySelectorAll(".btn-filter-tag").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilterCategory = cat;
      renderDashboard();
    });
    container.appendChild(btn);
  });
}

async function loadAndRenderData() {
  const localData = localStorage.getItem(DATA_KEY);
  if (localData) {
    try {
      items = JSON.parse(localData);
      renderDashboard();
    } catch (e) {
      console.error("Failed to parse items from LocalStorage. Reloading defaults.", e);
      await fetchDefaultData();
    }
  } else {
    await fetchDefaultData();
  }
}

async function fetchDefaultData() {
  try {
    const res = await fetch("data/items.json");
    if (!res.ok) throw new Error("File not found");
    const defaultData = await res.json();
    items = defaultData;
    saveToLocalStorage();
    renderDashboard();
  } catch (err) {
    console.error("Failed to fetch default items database. Initializing empty.", err);
    items = [];
    renderDashboard();
  }
}

function saveToLocalStorage() {
  localStorage.setItem(DATA_KEY, JSON.stringify(items));
}

// ==========================================
// Dashboard Rendering & Calculations
// ==========================================
function renderDashboard() {
  calculateStats();
  renderItemsGrid();
}

function calculateStats() {
  const totalCountEl = document.getElementById("stat-total-count");
  const totalValueEl = document.getElementById("stat-total-value");
  const ownedCountEl = document.getElementById("stat-owned-count");
  const wishlistCountEl = document.getElementById("stat-wishlist-count");

  const totalCount = items.length;
  const ownedCount = items.filter(item => item.status === "Owned").length;
  const wishlistCount = items.filter(item => item.status === "Wishlist").length;

  // Total value only counts owned items or all items? Usually owned, let's sum up owned
  const totalValue = items
    .filter(item => item.status === "Owned")
    .reduce((sum, item) => sum + (parseFloat(item.value) || 0), 0);

  if (totalCountEl) totalCountEl.textContent = totalCount;
  if (totalValueEl) totalValueEl.textContent = `$${totalValue.toLocaleString("en-US")}`;
  if (ownedCountEl) ownedCountEl.textContent = ownedCount;
  if (wishlistCountEl) wishlistCountEl.textContent = wishlistCount;
}

function renderItemsGrid() {
  const gridContainer = document.getElementById("items-grid");
  if (!gridContainer) return;

  gridContainer.innerHTML = "";

  // 1. Filter
  let filteredItems = items.filter(item => {
    // Category match
    const matchesCategory = currentFilterCategory === "All" || item.category === currentFilterCategory;
    
    // Status match
    const matchesStatus = currentFilterStatus === "All" || item.status === currentFilterStatus;

    // Search query match
    const matchesSearch = !currentSearchQuery || 
                          item.name.toLowerCase().includes(currentSearchQuery) || 
                          item.brand.toLowerCase().includes(currentSearchQuery) ||
                          item.description.toLowerCase().includes(currentSearchQuery);

    return matchesCategory && matchesStatus && matchesSearch;
  });

  // 2. Sort
  filteredItems.sort((a, b) => {
    switch (currentSortBy) {
      case "value-high":
        return (parseFloat(b.value) || 0) - (parseFloat(a.value) || 0);
      case "value-low":
        return (parseFloat(a.value) || 0) - (parseFloat(b.value) || 0);
      case "name":
        return a.name.localeCompare(b.name);
      case "oldest":
        return new Date(a.purchaseDate) - new Date(b.purchaseDate);
      case "newest":
      default:
        // Treat missing or invalid dates as old, put new first
        const dateA = a.purchaseDate ? new Date(a.purchaseDate) : new Date(0);
        const dateB = b.purchaseDate ? new Date(b.purchaseDate) : new Date(0);
        return dateB - dateA;
    }
  });

  // 3. Render
  if (filteredItems.length === 0) {
    gridContainer.innerHTML = `
      <div class="col-12 fade-in">
        <div class="empty-state">
          <div class="empty-state-icon">🛋️</div>
          <h3>No Mancave Collectibles Found</h3>
          <p class="text-muted">Try adjusting your filters or add a new premium item to your collection.</p>
        </div>
      </div>
    `;
    return;
  }

  filteredItems.forEach(item => {
    const col = document.createElement("div");
    col.className = "col-12 col-md-6 col-lg-4 mb-4 fade-in";
    
    const imageSrc = item.image || "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=500&q=80";
    
    col.innerHTML = `
      <div class="mancave-card">
        <div class="card-img-wrapper">
          <img src="${imageSrc}" alt="${item.name}" onerror="this.src='https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=500&q=80'">
          <span class="card-badge-cat">${item.category}</span>
          <span class="card-badge-status ${item.status.toLowerCase()}">${item.status}</span>
        </div>
        <div class="card-body-custom">
          <div class="card-brand">${item.brand || "Unbranded"}</div>
          <h4 class="card-title-custom">${item.name}</h4>
          <p class="card-desc" title="${item.description}">${item.description || "No description provided."}</p>
          
          <div class="card-details-row">
            <div class="card-value">$${(parseFloat(item.value) || 0).toLocaleString("en-US")}</div>
            <div class="card-condition-badge" title="Condition: ${item.condition}">${item.condition}</div>
          </div>

          <div class="text-muted small mt-2">
             📅 Date: ${item.purchaseDate || "N/A"}
          </div>

          <div class="card-actions">
            <button class="btn btn-action btn-action-edit" onclick="openEditItemModal('${item.id}')">
              ✏️ Edit
            </button>
            <button class="btn btn-action btn-action-delete" onclick="confirmDeleteItem('${item.id}')">
              🗑️ Delete
            </button>
          </div>
        </div>
      </div>
    `;
    gridContainer.appendChild(col);
  });
}

// ==========================================
// Image Upload Handler (Base64)
// ==========================================
let uploadedImageBase64 = "";

function handleImageUploadPreview(event) {
  const file = event.target.files[0];
  const previewImg = document.getElementById("item-image-preview");
  
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      uploadedImageBase64 = e.target.result;
      if (previewImg) {
        previewImg.src = uploadedImageBase64;
        previewImg.classList.remove("d-none");
      }
    };
    reader.readAsDataURL(file);
  }
}

// ==========================================
// Add / Edit Modal Handlers
// ==========================================
window.openAddItemModal = () => {
  editingItemId = null;
  uploadedImageBase64 = "";
  
  const form = document.getElementById("item-form");
  if (form) form.reset();

  // Reset modal heading
  document.getElementById("itemModalLabel").textContent = "Add New Collectible";
  
  // Hide image preview
  const previewImg = document.getElementById("item-image-preview");
  if (previewImg) {
    previewImg.src = "";
    previewImg.classList.add("d-none");
  }

  // Populate category select
  populateCategorySelect();

  // Show modal
  const myModal = new bootstrap.Modal(document.getElementById('itemModal'));
  myModal.show();
};

window.openEditItemModal = (id) => {
  editingItemId = id;
  const item = items.find(i => i.id === id);
  if (!item) return;

  populateCategorySelect(item.category);

  // Populate values
  document.getElementById("item-name").value = item.name;
  document.getElementById("item-brand").value = item.brand;
  document.getElementById("item-category").value = item.category;
  document.getElementById("item-value").value = item.value;
  document.getElementById("item-date").value = item.purchaseDate;
  document.getElementById("item-status").value = item.status;
  document.getElementById("item-condition").value = item.condition;
  document.getElementById("item-desc").value = item.description;

  // Set existing image preview
  const previewImg = document.getElementById("item-image-preview");
  if (previewImg && item.image) {
    previewImg.src = item.image;
    previewImg.classList.remove("d-none");
    uploadedImageBase64 = item.image; // Keep current image in memory
  } else if (previewImg) {
    previewImg.classList.add("d-none");
    uploadedImageBase64 = "";
  }

  document.getElementById("itemModalLabel").textContent = "Edit Collectible";

  const myModal = new bootstrap.Modal(document.getElementById('itemModal'));
  myModal.show();
};

function populateCategorySelect(selectedValue = "") {
  const select = document.getElementById("item-category");
  if (!select) return;

  select.innerHTML = "";
  CATEGORIES.forEach(cat => {
    if (cat === "All") return; // Skip "All" in creation
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    if (cat === selectedValue) opt.selected = true;
    select.appendChild(opt);
  });
}

function handleItemFormSubmit(e) {
  e.preventDefault();

  const name = document.getElementById("item-name").value.trim();
  const brand = document.getElementById("item-brand").value.trim();
  const category = document.getElementById("item-category").value;
  const value = parseFloat(document.getElementById("item-value").value) || 0;
  const purchaseDate = document.getElementById("item-date").value;
  const status = document.getElementById("item-status").value;
  const condition = document.getElementById("item-condition").value;
  const description = document.getElementById("item-desc").value.trim();

  if (!name) {
    showToast("Item name is required!", "error");
    return;
  }

  // Create or Update
  if (editingItemId) {
    // Edit Mode
    const itemIndex = items.findIndex(i => i.id === editingItemId);
    if (itemIndex > -1) {
      items[itemIndex] = {
        ...items[itemIndex],
        name,
        brand,
        category,
        value,
        purchaseDate,
        status,
        condition,
        description,
        image: uploadedImageBase64 || items[itemIndex].image // fallback to old image if no new upload
      };
      showToast("Collectible updated successfully!", "success");
    }
  } else {
    // Add Mode
    const newItem = {
      id: Date.now().toString(),
      name,
      brand,
      category,
      value,
      purchaseDate,
      status,
      condition,
      description,
      image: uploadedImageBase64 || ""
    };
    items.unshift(newItem);
    showToast("New collectible added!", "success");
  }

  saveToLocalStorage();
  renderDashboard();

  // Hide modal
  const modalEl = document.getElementById('itemModal');
  const modalInstance = bootstrap.Modal.getInstance(modalEl);
  if (modalInstance) {
    modalInstance.hide();
  }
}

// ==========================================
// Delete Handler
// ==========================================
let itemToDeleteId = null;

window.confirmDeleteItem = (id) => {
  itemToDeleteId = id;
  const item = items.find(i => i.id === id);
  if (!item) return;

  document.getElementById("delete-item-name").textContent = item.name;

  const deleteModal = new bootstrap.Modal(document.getElementById('deleteConfirmModal'));
  deleteModal.show();
};

const confirmDeleteBtn = document.getElementById("btn-confirm-delete");
if (confirmDeleteBtn) {
  confirmDeleteBtn.addEventListener("click", () => {
    if (itemToDeleteId) {
      items = items.filter(i => i.id !== itemToDeleteId);
      saveToLocalStorage();
      renderDashboard();
      showToast("Item deleted from collection.", "success");
      
      const modalEl = document.getElementById('deleteConfirmModal');
      const modalInstance = bootstrap.Modal.getInstance(modalEl);
      if (modalInstance) {
        modalInstance.hide();
      }
      itemToDeleteId = null;
    }
  });
}

// ==========================================
// Export & Import Systems (JSON)
// ==========================================
function exportDataJSON() {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(items, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `mancave_collection_${Date.now()}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
  showToast("Collection exported successfully as JSON.", "success");
}

function importDataJSON(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const importedItems = JSON.parse(e.target.result);
      if (!Array.isArray(importedItems)) {
        throw new Error("Data must be a JSON array.");
      }
      
      // Simple validation of items structure
      const valid = importedItems.every(item => item && typeof item === "object" && item.name);
      if (!valid) {
        throw new Error("JSON structure invalid. Objects must at least have a 'name' field.");
      }

      // Add missing IDs if any
      const cleaned = importedItems.map(item => {
        if (!item.id) item.id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
        if (!item.category) item.category = "Other";
        if (!item.status) item.status = "Owned";
        if (!item.condition) item.condition = "Good";
        if (!item.value) item.value = 0;
        return item;
      });

      items = cleaned;
      saveToLocalStorage();
      renderDashboard();
      showToast(`Imported ${cleaned.length} items successfully!`, "success");
    } catch (err) {
      showToast(`Import failed: ${err.message}`, "error");
    }
  };
  reader.readAsText(file);
  // Clear file input value to allow re-upload of same file
  event.target.value = "";
}

// ==========================================
// Custom Toast System
// ==========================================
function showToast(message, type = "info") {
  const toast = document.getElementById("custom-toast");
  if (!toast) return;

  let emoji = "ℹ️";
  if (type === "success") emoji = "✅";
  if (type === "error") emoji = "❌";
  if (type === "warning") emoji = "⚠️";

  toast.innerHTML = `<span>${emoji}</span> ${message}`;
  
  toast.classList.add("show");
  
  // Auto hide after 3 seconds
  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}
