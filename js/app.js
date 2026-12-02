// Logika Aplikasi Kasir & Panel Pemilik (Privasi Tinggi) Pempek Koyek

class PempekPosApp {
  constructor() {
    this.isAuthenticatedOwner = false; // Mode Kasir secara default, Admin terkunci
    this.initStorage();
    this.cart = [];
    this.activeCategory = 'all';
    this.searchQuery = '';
    this.orderType = 'dine-in';
    this.customerName = '';
    this.tableNumber = 'Meja 01';
    this.discountPercent = 0;
    this.activeTab = 'pos';
    this.selectedPaymentMethod = 'tunai';
    this.currentTrx = null;
    this.salesChart = null;
    this.categoryChart = null;

    this.initElements();
    this.bindEvents();
    this.updateSecurityUI();
    this.renderAll();
    this.startClock();
  }

  // Storage Initialization
  initStorage() {
    const storedProducts = localStorage.getItem('pk_products_v5');
    if (!storedProducts) {
      localStorage.setItem('pk_products_v5', JSON.stringify(DEFAULT_PRODUCTS));
      localStorage.setItem('pk_store_config_v5', JSON.stringify(DEFAULT_STORE_CONFIG));
      localStorage.setItem('pk_transactions_v5', JSON.stringify(INITIAL_TRANSACTIONS));
      localStorage.setItem('pk_expenses_v5', JSON.stringify(DEFAULT_EXPENSES));
    }

    this.storeConfig = JSON.parse(localStorage.getItem('pk_store_config_v5')) || DEFAULT_STORE_CONFIG;
    this.products = JSON.parse(localStorage.getItem('pk_products_v5')) || DEFAULT_PRODUCTS;
    this.transactions = JSON.parse(localStorage.getItem('pk_transactions_v5')) || INITIAL_TRANSACTIONS;
    this.expenses = JSON.parse(localStorage.getItem('pk_expenses_v5')) || DEFAULT_EXPENSES;
  }

  saveProducts() {
    localStorage.setItem('pk_products_v5', JSON.stringify(this.products));
  }

  saveTransactions() {
    localStorage.setItem('pk_transactions_v5', JSON.stringify(this.transactions));
  }

  saveStoreConfig() {
    localStorage.setItem('pk_store_config_v5', JSON.stringify(this.storeConfig));
  }

  saveExpenses() {
    localStorage.setItem('pk_expenses_v5', JSON.stringify(this.expenses));
  }

  // Cache Element DOM
  initElements() {
    this.el = {
      productGrid: document.getElementById('product-grid'),
      categoryTabs: document.getElementById('category-tabs'),
      searchInput: document.getElementById('search-input'),
      cartItems: document.getElementById('cart-items'),
      cartEmpty: document.getElementById('cart-empty'),
      cartBadge: document.getElementById('cart-badge'),
      totalItemsCount: document.getElementById('total-items-count'),
      subtotalAmount: document.getElementById('subtotal-amount'),
      discountAmount: document.getElementById('discount-amount'),
      discountSelect: document.getElementById('discount-select'),
      taxAmount: document.getElementById('tax-amount'),
      grandTotalAmount: document.getElementById('grand-total-amount'),
      btnPay: document.getElementById('btn-pay'),
      btnClearCart: document.getElementById('btn-clear-cart'),
      clockDisplay: document.getElementById('realtime-clock'),
      dateDisplay: document.getElementById('realtime-date'),
      btnToggleAdmin: document.getElementById('btn-toggle-admin'),
      audioToggle: document.getElementById('btn-audio-toggle'),

      // Modals
      checkoutModal: document.getElementById('checkout-modal'),
      receiptModal: document.getElementById('receipt-modal'),
      productModal: document.getElementById('product-modal'),
      noteModal: document.getElementById('note-modal'),
      ownerPinModal: document.getElementById('owner-pin-modal'),
      expenseModal: document.getElementById('expense-modal'),

      // Checkout elements
      checkoutTotal: document.getElementById('checkout-total'),
      tenderInput: document.getElementById('tender-input'),
      changeDisplay: document.getElementById('change-amount'),
      paymentMethodTabs: document.querySelectorAll('.payment-method-btn'),
      quickCashButtons: document.querySelectorAll('.quick-cash-btn'),
      btnCompletePayment: document.getElementById('btn-complete-payment'),

      // Reports elements
      statOmset: document.getElementById('stat-omset'),
      statTrxCount: document.getElementById('stat-trx-count'),
      statPcsCount: document.getElementById('stat-pcs-count'),
      statAvgTrx: document.getElementById('stat-avg-trx'),
      transactionsTableBody: document.getElementById('transactions-table-body'),
      reportDateFilter: document.getElementById('report-date-filter'),
      reportSearchInput: document.getElementById('report-search-input'),
      btnExportCsv: document.getElementById('btn-export-csv'),

      // Inventory elements
      inventoryTableBody: document.getElementById('inventory-table-body'),
      btnResetData: document.getElementById('btn-reset-data'),

      // Expenses elements
      expensesTableBody: document.getElementById('expenses-table-body'),
      statTotalExpenses: document.getElementById('stat-total-expenses'),

      // Settings elements
      storeNameInput: document.getElementById('setting-store-name'),
      storeTaglineInput: document.getElementById('setting-store-tagline'),
      storeAddressInput: document.getElementById('setting-store-address'),
      storePhoneInput: document.getElementById('setting-store-phone'),
      ownerNameInput: document.getElementById('setting-owner-name'),
      ownerPinInput: document.getElementById('setting-owner-pin'),
      cashierNameInput: document.getElementById('setting-cashier-name'),
      taxPercentInput: document.getElementById('setting-tax-percent'),
      receiptFooterInput: document.getElementById('setting-receipt-footer'),
      formSettings: document.getElementById('form-settings')
    };
  }

  // Event Listeners
  bindEvents() {
    // Owner Security Button Toggle
    if (this.el.btnToggleAdmin) {
      this.el.btnToggleAdmin.addEventListener('click', () => {
        if (!this.isAuthenticatedOwner) {
          // Buka Modal Verifikasi PIN Pemilik
          this.openOwnerPinModal();
        } else {
          // Kunci Kembali ke Mode Kasir
          this.lockAdminMode();
        }
      });
    }

    // PIN Submit Form
    const pinForm = document.getElementById('form-owner-pin');
    const inputPin = document.getElementById('owner-pin-input');
    if (pinForm && inputPin) {
      pinForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const enteredPin = inputPin.value.trim();
        const currentSecretPin = this.storeConfig.ownerPin || '1234';

        if (enteredPin === currentSecretPin) {
          this.isAuthenticatedOwner = true;
          this.updateSecurityUI();
          this.el.ownerPinModal.classList.add('hidden');
          inputPin.value = '';
          this.switchTab('admin-dashboard');
          window.posAudio.cashChime();
          this.showToast(`Selamat datang ${this.storeConfig.ownerName}! Akses Pemilik Terbuka.`, 'success');
        } else {
          window.posAudio.error();
          inputPin.classList.add('border-red-500', 'animate-shake');
          alert('Akses Ditolak! PIN Pemilik salah. Hanya pemilik sah yang dapat membuka panel ini.');
          setTimeout(() => inputPin.classList.remove('border-red-500', 'animate-shake'), 1000);
          inputPin.select();
        }
      });
    }

    if (this.el.searchInput) {
      this.el.searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.toLowerCase().trim();
        this.renderProducts();
      });
    }

    if (this.el.btnClearCart) {
      this.el.btnClearCart.addEventListener('click', () => {
        if (this.cart.length === 0) return;
        if (confirm('Kosongkan semua pesanan di keranjang?')) {
          this.cart = [];
          this.renderCart();
          this.showToast('Keranjang telah dikosongkan', 'info');
        }
      });
    }

    if (this.el.discountSelect) {
      this.el.discountSelect.addEventListener('change', (e) => {
        this.discountPercent = parseFloat(e.target.value) || 0;
        this.calculateTotals();
      });
    }

    document.querySelectorAll('input[name="orderType"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        this.orderType = e.target.value;
        const tableContainer = document.getElementById('table-input-container');
        if (tableContainer) {
          tableContainer.style.display = this.orderType === 'dine-in' ? 'block' : 'none';
        }
      });
    });

    const custInput = document.getElementById('customer-name-input');
    if (custInput) {
      custInput.addEventListener('input', (e) => {
        this.customerName = e.target.value.trim();
      });
    }

    const tableInput = document.getElementById('table-number-input');
    if (tableInput) {
      tableInput.addEventListener('input', (e) => {
        this.tableNumber = e.target.value.trim();
      });
    }

    if (this.el.btnPay) {
      this.el.btnPay.addEventListener('click', () => {
        if (this.cart.length === 0) {
          window.posAudio.error();
          this.showToast('Keranjang masih kosong! Pilih menu pempek terlebih dahulu.', 'warning');
          return;
        }
        this.openCheckoutModal();
      });
    }

    if (this.el.tenderInput) {
      this.el.tenderInput.addEventListener('input', () => {
        this.updateChangeCalculation();
      });
    }

    this.el.quickCashButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const amount = btn.getAttribute('data-amount');
        const grandTotal = this.calculateTotals().grandTotal;
        if (amount === 'exact') {
          this.el.tenderInput.value = grandTotal;
        } else {
          this.el.tenderInput.value = parseInt(amount, 10);
        }
        this.updateChangeCalculation();
      });
    });

    this.el.paymentMethodTabs.forEach(btn => {
      btn.addEventListener('click', () => {
        this.el.paymentMethodTabs.forEach(b => {
          b.classList.remove('bg-amber-600', 'text-white', 'border-amber-600');
          b.classList.add('bg-gray-100', 'text-gray-700', 'border-gray-200');
        });
        btn.classList.add('bg-amber-600', 'text-white', 'border-amber-600');
        btn.classList.remove('bg-gray-100', 'text-gray-700', 'border-gray-200');

        const method = btn.getAttribute('data-method');
        this.selectedPaymentMethod = method;

        const cashPanel = document.getElementById('cash-payment-panel');
        const qrisPanel = document.getElementById('qris-payment-panel');

        if (cashPanel) cashPanel.style.display = method === 'tunai' ? 'block' : 'none';
        if (qrisPanel) qrisPanel.style.display = method === 'qris' ? 'block' : 'none';

        if (method === 'qris') {
          this.el.tenderInput.value = this.calculateTotals().grandTotal;
          this.updateChangeCalculation();
        }
      });
    });

    const btnSimulateQris = document.getElementById('btn-simulate-qris');
    if (btnSimulateQris) {
      btnSimulateQris.addEventListener('click', () => {
        this.showToast('QRIS Berhasil Diverifikasi! Pembayaran Diterima.', 'success');
        this.executePayment();
      });
    }

    if (this.el.btnCompletePayment) {
      this.el.btnCompletePayment.addEventListener('click', () => {
        this.executePayment();
      });
    }

    if (this.el.audioToggle) {
      this.el.audioToggle.addEventListener('click', () => {
        const isEnabled = window.posAudio.toggle();
        this.el.audioToggle.innerHTML = isEnabled
          ? `<i data-lucide="volume-2" class="w-4 h-4 text-emerald-400"></i>`
          : `<i data-lucide="volume-x" class="w-4 h-4 text-gray-400"></i>`;
        if (window.lucide) window.lucide.createIcons();
      });
    }

    // Save Settings & Secret PIN Form
    if (this.el.formSettings) {
      this.el.formSettings.addEventListener('submit', (e) => {
        e.preventDefault();
        this.storeConfig.name = this.el.storeNameInput.value.trim();
        this.storeConfig.tagline = this.el.storeTaglineInput.value.trim();
        this.storeConfig.address = this.el.storeAddressInput.value.trim();
        this.storeConfig.phone = this.el.storePhoneInput.value.trim();
        this.storeConfig.ownerName = this.el.ownerNameInput.value.trim();
        
        // Update PIN Rahasia Pemilik
        const newPin = this.el.ownerPinInput.value.trim();
        if (newPin) {
          if (newPin.length < 4) {
            alert('PIN Keamanan minimal 4 karakter!');
            return;
          }
          this.storeConfig.ownerPin = newPin;
        }

        this.storeConfig.cashierName = this.el.cashierNameInput.value.trim();
        this.storeConfig.taxPercent = parseFloat(this.el.taxPercentInput.value) || 0;
        this.storeConfig.footerNote = this.el.receiptFooterInput.value.trim();

        this.saveStoreConfig();
        this.renderStoreHeader();
        this.calculateTotals();
        this.showToast('Pengaturan toko & PIN keamanan pemilik berhasil disimpan!', 'success');
      });
    }

    if (this.el.btnResetData) {
      this.el.btnResetData.addEventListener('click', () => {
        if (confirm('Kembalikan semua menu pempek & data awal? Data transaksi & kas kecil akan direset.')) {
          localStorage.removeItem('pk_products_v5');
          localStorage.removeItem('pk_store_config_v5');
          localStorage.removeItem('pk_transactions_v5');
          localStorage.removeItem('pk_expenses_v5');
          this.initStorage();
          this.renderAll();
          this.showToast('Data berhasil direset sesuai standar Pempek Koyek', 'info');
        }
      });
    }

    if (this.el.reportDateFilter) {
      this.el.reportDateFilter.addEventListener('change', () => this.renderReports());
    }
    if (this.el.reportSearchInput) {
      this.el.reportSearchInput.addEventListener('input', () => this.renderReports());
    }
    if (this.el.btnExportCsv) {
      this.el.btnExportCsv.addEventListener('click', () => this.exportCsv());
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'F4') {
        e.preventDefault();
        if (this.cart.length > 0) this.openCheckoutModal();
      }
      if (e.key === 'F2') {
        e.preventDefault();
        if (this.el.searchInput) this.el.searchInput.focus();
      }
      if (e.key === 'Escape') {
        this.closeAllModals();
      }
    });

    document.querySelectorAll('.nav-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-tab');
        
        // Proteksi Tab Admin Khusus Pemilik
        const restrictedTabs = ['admin-dashboard', 'inventory', 'expenses', 'settings'];
        if (restrictedTabs.includes(target) && !this.isAuthenticatedOwner) {
          window.posAudio.error();
          this.openOwnerPinModal();
          return;
        }

        this.switchTab(target);
      });
    });
  }

  // Kontrol Privasi & Tampilan Keamanan
  updateSecurityUI() {
    const ownerTabs = document.querySelectorAll('.owner-restricted-tab');
    const toggleBtn = this.el.btnToggleAdmin;

    if (this.isAuthenticatedOwner) {
      // Pemilik sudah login: tampilkan tab-tab rahasia
      ownerTabs.forEach(el => el.classList.remove('hidden'));
      if (toggleBtn) {
        toggleBtn.className = "px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-black shadow-md flex items-center gap-1.5 transition-all whitespace-nowrap";
        toggleBtn.innerHTML = `<i data-lucide="lock" class="w-3.5 h-3.5"></i><span>🔒 Kunci Mode Kasir</span>`;
      }
    } else {
      // Mode Kasir: SEMBUNYIKAN semua tab finansial & manajemen dari kasir
      ownerTabs.forEach(el => el.classList.add('hidden'));
      if (toggleBtn) {
        toggleBtn.className = "px-3 py-1.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white rounded-xl text-xs font-black shadow-md shadow-amber-900/40 flex items-center gap-1.5 transition-all whitespace-nowrap";
        toggleBtn.innerHTML = `<i data-lucide="shield-check" class="w-3.5 h-3.5 text-amber-300"></i><span>👑 Masuk Pemilik</span>`;
      }
    }

    if (window.lucide) window.lucide.createIcons();
  }

  openOwnerPinModal() {
    if (this.el.ownerPinModal) {
      this.el.ownerPinModal.classList.remove('hidden');
      const input = document.getElementById('owner-pin-input');
      if (input) {
        input.value = '';
        setTimeout(() => input.focus(), 150);
      }
    }
  }

  lockAdminMode() {
    this.isAuthenticatedOwner = false;
    this.updateSecurityUI();
    this.switchTab('pos');
    this.showToast('Mode Pemilik Dikunci. Kasir kembali aktif.', 'info');
  }

  // Switch Views
  switchTab(tab) {
    this.activeTab = tab;
    document.querySelectorAll('.tab-view').forEach(view => {
      view.classList.add('hidden');
    });
    const currentView = document.getElementById(`view-${tab}`);
    if (currentView) currentView.classList.remove('hidden');

    document.querySelectorAll('.nav-tab-btn').forEach(btn => {
      if (btn.getAttribute('data-tab') === tab) {
        btn.classList.add('bg-amber-700', 'text-white', 'shadow-sm');
        btn.classList.remove('text-amber-200', 'hover:bg-amber-800');
      } else {
        btn.classList.remove('bg-amber-700', 'text-white', 'shadow-sm');
        btn.classList.add('text-amber-200', 'hover:bg-amber-800');
      }
    });

    if (tab === 'admin-dashboard') this.renderAdminDashboard();
    if (tab === 'reports') this.renderReports();
    if (tab === 'inventory') this.renderInventory();
    if (tab === 'expenses') this.renderExpenses();
    if (tab === 'settings') this.renderSettingsForm();
    if (window.lucide) window.lucide.createIcons();
  }

  renderAll() {
    this.renderStoreHeader();
    this.renderCategories();
    this.renderProducts();
    this.renderCart();
    this.renderSettingsForm();
    if (this.isAuthenticatedOwner) {
      this.renderAdminDashboard();
    }
    if (window.lucide) window.lucide.createIcons();
  }

  renderStoreHeader() {
    const titleEl = document.getElementById('header-store-title');
    if (titleEl) titleEl.innerText = this.storeConfig.name;

    const subEl = document.getElementById('header-store-tagline');
    if (subEl) subEl.innerText = this.storeConfig.tagline;
  }

  renderCategories() {
    if (!this.el.categoryTabs) return;
    this.el.categoryTabs.innerHTML = DEFAULT_CATEGORIES.map(cat => {
      const isActive = this.activeCategory === cat.id;
      const count = cat.id === 'all'
        ? this.products.length
        : this.products.filter(p => p.category === cat.id).length;

      return `
        <button 
          onclick="window.posApp.setCategory('${cat.id}')"
          class="flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-xs whitespace-nowrap transition-all ${
            isActive
              ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30 font-bold'
              : 'bg-white text-gray-700 hover:bg-amber-50 hover:text-amber-700 border border-gray-200'
          }">
          <i data-lucide="${cat.icon}" class="w-3.5 h-3.5"></i>
          <span>${cat.name}</span>
          <span class="text-[10px] px-1.5 py-0.5 rounded-full ${isActive ? 'bg-amber-700 text-white' : 'bg-gray-100 text-gray-600'}">${count}</span>
        </button>
      `;
    }).join('');

    if (window.lucide) window.lucide.createIcons();
  }

  setCategory(catId) {
    this.activeCategory = catId;
    this.renderCategories();
    this.renderProducts();
  }

  renderProducts() {
    if (!this.el.productGrid) return;

    let filtered = this.products;

    if (this.activeCategory !== 'all') {
      filtered = filtered.filter(p => p.category === this.activeCategory);
    }

    if (this.searchQuery) {
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(this.searchQuery) || 
        p.desc.toLowerCase().includes(this.searchQuery) ||
        p.id.toLowerCase().includes(this.searchQuery)
      );
    }

    if (filtered.length === 0) {
      this.el.productGrid.innerHTML = `
        <div class="col-span-full py-16 text-center text-gray-400">
          <i data-lucide="package-search" class="w-16 h-16 mx-auto mb-3 opacity-40"></i>
          <p class="text-base font-bold text-gray-600">Menu tidak ditemukan</p>
          <p class="text-xs text-gray-400">Coba kata kunci lain atau pilih Semua Menu</p>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    this.el.productGrid.innerHTML = filtered.map(item => {
      const inCart = this.cart.find(c => c.id === item.id);
      const isOutOfStock = item.stock <= 0;
      const isLowStock = item.stock > 0 && item.stock <= (item.minStock || 15);
      const fallback = item.fallbackImage || 'https://images.unsplash.com/photo-1541544741938-0af808871cc0?w=500&auto=format&fit=crop&q=60';

      return `
        <div 
          onclick="${isOutOfStock ? '' : `window.posApp.addToCart('${item.id}')`}" 
          class="product-card group relative bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col justify-between cursor-pointer select-none ${
            isOutOfStock ? 'opacity-60 cursor-not-allowed' : ''
          }">
          
          <div class="relative h-32 w-full bg-amber-50 overflow-hidden">
            <img 
              src="${item.image}" 
              alt="${item.name}" 
              loading="lazy"
              onerror="this.onerror=null; this.src='${fallback}';"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
            
            <div class="absolute top-2 left-2 flex gap-1">
              ${item.badge ? `
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full text-white ${item.badgeColor || 'bg-amber-600'} shadow-sm">
                  ${item.badge}
                </span>
              ` : ''}
            </div>

            <div class="absolute top-2 right-2">
              <span class="text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm flex items-center gap-1 ${
                isOutOfStock
                  ? 'bg-red-600 text-white'
                  : isLowStock
                    ? 'bg-amber-500 text-white low-stock-pulse'
                    : 'bg-white/95 text-gray-800'
              }">
                ${isLowStock ? '⚠️' : ''} Stok: ${item.stock}
              </span>
            </div>

            ${inCart ? `
              <div class="absolute bottom-2 right-2 bg-amber-600 text-white text-xs font-black w-7 h-7 rounded-full flex items-center justify-center shadow-lg border-2 border-white animate-bounce">
                ${inCart.qty}
              </div>
            ` : ''}

            <div class="absolute bottom-2 left-2 text-xl drop-shadow-md">
              ${item.icon || '🥟'}
            </div>
          </div>

          <div class="p-3 flex flex-col flex-1 justify-between">
            <div>
              <h3 class="font-bold text-gray-900 text-xs sm:text-sm leading-snug line-clamp-1 group-hover:text-amber-700 transition-colors">
                ${item.name}
              </h3>
              <p class="text-[10px] text-gray-500 line-clamp-2 mt-1 leading-relaxed">
                ${item.desc}
              </p>
            </div>

            <div class="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between">
              <div>
                <span class="text-[9px] text-gray-400 block uppercase font-bold tracking-wider">Harga</span>
                <span class="text-sm font-black text-amber-700">
                  ${this.formatRupiah(item.price)}
                </span>
              </div>

              <button 
                type="button"
                ${isOutOfStock ? 'disabled' : ''}
                class="w-7 h-7 rounded-lg bg-amber-50 group-hover:bg-amber-600 text-amber-700 group-hover:text-white flex items-center justify-center transition-colors shadow-xs">
                <i data-lucide="plus" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>

          ${isOutOfStock ? `
            <div class="absolute inset-0 bg-white/85 backdrop-blur-[1px] flex items-center justify-center">
              <span class="bg-red-600 text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider shadow">Habis</span>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');

    if (window.lucide) window.lucide.createIcons();
  }

  addToCart(productId) {
    const product = this.products.find(p => p.id === productId);
    if (!product || product.stock <= 0) {
      window.posAudio.error();
      this.showToast('Stok menu ini habis!', 'error');
      return;
    }

    const existingIndex = this.cart.findIndex(c => c.id === productId);
    if (existingIndex > -1) {
      if (this.cart[existingIndex].qty >= product.stock) {
        window.posAudio.error();
        this.showToast(`Batas maksimal stok (${product.stock} pcs) tercapai!`, 'warning');
        return;
      }
      this.cart[existingIndex].qty += 1;
    } else {
      this.cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        cost: product.cost || Math.round(product.price * 0.55),
        qty: 1,
        notes: '',
        icon: product.icon || '🥟'
      });
    }

    window.posAudio.beep();
    this.renderCart();
    this.renderProducts();
  }

  decreaseCartQty(productId) {
    const index = this.cart.findIndex(c => c.id === productId);
    if (index > -1) {
      if (this.cart[index].qty > 1) {
        this.cart[index].qty -= 1;
      } else {
        this.cart.splice(index, 1);
      }
      window.posAudio.beep();
      this.renderCart();
      this.renderProducts();
    }
  }

  removeCartItem(productId) {
    this.cart = this.cart.filter(c => c.id !== productId);
    window.posAudio.beep();
    this.renderCart();
    this.renderProducts();
  }

  openNoteModal(productId) {
    const item = this.cart.find(c => c.id === productId);
    if (!item) return;

    const modal = document.getElementById('note-modal');
    const input = document.getElementById('item-note-input');
    const title = document.getElementById('note-modal-title');
    const btnSave = document.getElementById('btn-save-note');

    title.innerText = `Catatan: ${item.name}`;
    input.value = item.notes || '';
    modal.classList.remove('hidden');

    btnSave.onclick = () => {
      item.notes = input.value.trim();
      modal.classList.add('hidden');
      this.renderCart();
      this.showToast('Catatan pesanan disimpan', 'info');
    };
  }

  renderCart() {
    if (!this.el.cartItems) return;

    if (this.cart.length === 0) {
      this.el.cartItems.innerHTML = '';
      this.el.cartEmpty.classList.remove('hidden');
      if (this.el.cartBadge) this.el.cartBadge.innerText = '0';
      this.calculateTotals();
      return;
    }

    this.el.cartEmpty.classList.add('hidden');
    let totalItems = 0;

    this.el.cartItems.innerHTML = this.cart.map(item => {
      totalItems += item.qty;
      const subtotal = item.price * item.qty;

      return `
        <div class="p-2.5 bg-white rounded-xl border border-gray-100 shadow-sm flex flex-col gap-2 hover:border-amber-200 transition-colors">
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="text-base">${item.icon}</span>
              <div>
                <h4 class="font-bold text-gray-900 text-xs leading-snug">${item.name}</h4>
                <span class="text-[10px] text-gray-500">${this.formatRupiah(item.price)}</span>
              </div>
            </div>
            <button 
              onclick="window.posApp.removeCartItem('${item.id}')"
              class="text-gray-400 hover:text-red-500 p-1 transition-colors">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </div>

          <div class="flex items-center justify-between text-[10px] bg-amber-50/70 px-2 py-1 rounded-lg">
            <span class="text-amber-800 italic truncate max-w-[170px]">
              ${item.notes ? `📝 ${item.notes}` : 'Tanpa catatan khusus'}
            </span>
            <button 
              onclick="window.posApp.openNoteModal('${item.id}')" 
              class="text-amber-700 hover:underline font-bold text-[10px] ml-1">
              ${item.notes ? 'Ubah' : '+ Catatan'}
            </button>
          </div>

          <div class="flex items-center justify-between pt-1 border-t border-gray-50">
            <div class="flex items-center gap-1.5 bg-gray-100 p-0.5 rounded-lg">
              <button 
                onclick="window.posApp.decreaseCartQty('${item.id}')"
                class="w-6 h-6 rounded bg-white text-gray-700 shadow-xs flex items-center justify-center font-bold text-xs hover:bg-gray-200">
                -
              </button>
              <span class="w-7 text-center font-extrabold text-xs text-gray-800">${item.qty}</span>
              <button 
                onclick="window.posApp.addToCart('${item.id}')"
                class="w-6 h-6 rounded bg-white text-gray-700 shadow-xs flex items-center justify-center font-bold text-xs hover:bg-gray-200">
                +
              </button>
            </div>

            <span class="font-black text-xs text-gray-900">
              ${this.formatRupiah(subtotal)}
            </span>
          </div>
        </div>
      `;
    }).join('');

    if (this.el.cartBadge) this.el.cartBadge.innerText = totalItems;
    this.calculateTotals();
    if (window.lucide) window.lucide.createIcons();
  }

  calculateTotals() {
    const rawSubtotal = this.cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
    const totalCost = this.cart.reduce((acc, item) => acc + ((item.cost || Math.round(item.price * 0.55)) * item.qty), 0);
    const totalPcs = this.cart.reduce((acc, item) => acc + item.qty, 0);

    const discountAmount = Math.round((rawSubtotal * this.discountPercent) / 100);
    const afterDiscount = Math.max(0, rawSubtotal - discountAmount);

    const taxPercent = this.storeConfig.taxPercent || 0;
    const taxAmount = Math.round((afterDiscount * taxPercent) / 100);

    const grandTotal = afterDiscount + taxAmount;
    const profit = Math.max(0, grandTotal - totalCost);

    if (this.el.totalItemsCount) this.el.totalItemsCount.innerText = `${totalPcs} item`;
    if (this.el.subtotalAmount) this.el.subtotalAmount.innerText = this.formatRupiah(rawSubtotal);
    if (this.el.discountAmount) this.el.discountAmount.innerText = `- ${this.formatRupiah(discountAmount)}`;
    if (this.el.taxAmount) this.el.taxAmount.innerText = this.formatRupiah(taxAmount);
    if (this.el.grandTotalAmount) this.el.grandTotalAmount.innerText = this.formatRupiah(grandTotal);

    return { rawSubtotal, totalCost, profit, discountAmount, taxAmount, grandTotal, totalPcs };
  }

  openCheckoutModal() {
    const { grandTotal } = this.calculateTotals();
    this.selectedPaymentMethod = 'tunai';

    if (this.el.checkoutTotal) {
      this.el.checkoutTotal.innerText = this.formatRupiah(grandTotal);
    }

    if (this.el.tenderInput) {
      this.el.tenderInput.value = grandTotal;
    }

    this.el.paymentMethodTabs.forEach((b, idx) => {
      if (idx === 0) {
        b.classList.add('bg-amber-600', 'text-white', 'border-amber-600');
        b.classList.remove('bg-gray-100', 'text-gray-700', 'border-gray-200');
      } else {
        b.classList.remove('bg-amber-600', 'text-white', 'border-amber-600');
        b.classList.add('bg-gray-100', 'text-gray-700', 'border-gray-200');
      }
    });

    const cashPanel = document.getElementById('cash-payment-panel');
    const qrisPanel = document.getElementById('qris-payment-panel');
    if (cashPanel) cashPanel.style.display = 'block';
    if (qrisPanel) qrisPanel.style.display = 'none';

    const qrisTotalEl = document.getElementById('qris-amount-display');
    if (qrisTotalEl) qrisTotalEl.innerText = this.formatRupiah(grandTotal);

    const summaryOrderType = document.getElementById('checkout-order-type');
    const summaryCustomer = document.getElementById('checkout-customer-name');
    if (summaryOrderType) summaryOrderType.innerText = this.orderType === 'dine-in' ? `Makan di Tempat (${this.tableNumber})` : 'Bungkus / Takeaway';
    if (summaryCustomer) summaryCustomer.innerText = this.customerName || 'Pelanggan Umum';

    this.updateChangeCalculation();
    this.el.checkoutModal.classList.remove('hidden');
    if (this.el.tenderInput) {
      setTimeout(() => this.el.tenderInput.select(), 100);
    }
  }

  updateChangeCalculation() {
    const grandTotal = this.calculateTotals().grandTotal;
    const tendered = parseInt(this.el.tenderInput.value, 10) || 0;
    const change = tendered - grandTotal;

    const changeEl = document.getElementById('change-amount');
    const changeStatus = document.getElementById('change-status-badge');
    const btnSubmit = document.getElementById('btn-complete-payment');

    if (changeEl) {
      changeEl.innerText = this.formatRupiah(Math.max(0, change));
    }

    if (changeStatus && btnSubmit) {
      if (this.selectedPaymentMethod === 'tunai') {
        if (change < 0) {
          changeStatus.innerHTML = `<span class="text-xs font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded-full">Kurang ${this.formatRupiah(Math.abs(change))}</span>`;
          btnSubmit.disabled = true;
          btnSubmit.classList.add('opacity-50', 'cursor-not-allowed');
        } else {
          changeStatus.innerHTML = `<span class="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Lunas (Kembalian Cukup)</span>`;
          btnSubmit.disabled = false;
          btnSubmit.classList.remove('opacity-50', 'cursor-not-allowed');
        }
      } else {
        changeStatus.innerHTML = `<span class="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">QRIS Siap Diverifikasi</span>`;
        btnSubmit.disabled = false;
        btnSubmit.classList.remove('opacity-50', 'cursor-not-allowed');
      }
    }
  }

  executePayment() {
    const { rawSubtotal, totalCost, profit, discountAmount, taxAmount, grandTotal } = this.calculateTotals();
    const tendered = this.selectedPaymentMethod === 'tunai'
      ? (parseInt(this.el.tenderInput.value, 10) || grandTotal)
      : grandTotal;

    const change = Math.max(0, tendered - grandTotal);

    const now = new Date();
    const dateCode = now.getFullYear() +
      String(now.getMonth() + 1).padStart(2, '0') +
      String(now.getDate()).padStart(2, '0');
    const randomSeq = String(this.transactions.length + 1).padStart(4, '0');
    const invoiceNumber = `TRX-${dateCode}-${randomSeq}`;

    const newTransaction = {
      id: invoiceNumber,
      timestamp: now.toISOString(),
      customerName: this.customerName || 'Pelanggan Umum',
      orderType: this.orderType,
      tableNumber: this.orderType === 'dine-in' ? this.tableNumber : '-',
      items: JSON.parse(JSON.stringify(this.cart)),
      subtotal: rawSubtotal,
      totalCost: totalCost,
      profit: profit,
      discountPercent: this.discountPercent,
      discountAmount: discountAmount,
      taxAmount: taxAmount,
      total: grandTotal,
      paymentMethod: this.selectedPaymentMethod || 'tunai',
      amountPaid: tendered,
      changeAmount: change,
      cashier: this.storeConfig.cashierName
    };

    this.cart.forEach(cartItem => {
      const prod = this.products.find(p => p.id === cartItem.id);
      if (prod) {
        prod.stock = Math.max(0, prod.stock - cartItem.qty);
      }
    });
    this.saveProducts();

    this.transactions.unshift(newTransaction);
    this.saveTransactions();

    window.posAudio.cashChime();

    if (typeof confetti === 'function') {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
    }

    this.el.checkoutModal.classList.add('hidden');
    this.currentTrx = newTransaction;
    this.showReceiptModal(newTransaction);

    this.cart = [];
    this.customerName = '';
    const custInput = document.getElementById('customer-name-input');
    if (custInput) custInput.value = '';

    this.renderCart();
    this.renderProducts();
    if (this.isAuthenticatedOwner) {
      this.renderAdminDashboard();
    }
    this.showToast('Pembayaran Berhasil! Struk Siap Dicetak.', 'success');
  }

  showReceiptModal(trx) {
    this.currentTrx = trx;
    const container = document.getElementById('thermal-receipt-content');
    if (!container) return;

    const dateFormatted = new Date(trx.timestamp).toLocaleString('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });

    container.innerHTML = `
      <div class="receipt-paper p-5 w-full text-xs text-gray-800 leading-tight">
        <div class="text-center pb-2">
          <div class="flex items-center justify-center gap-1.5 font-extrabold text-base tracking-wider text-amber-950">
            <span>🥟</span>
            <span>${this.storeConfig.name}</span>
          </div>
          <p class="text-[10px] text-gray-600 mt-0.5">${this.storeConfig.tagline}</p>
          <p class="text-[10px] text-gray-500">${this.storeConfig.address}</p>
          <p class="text-[10px] text-gray-500">Telp/WA: ${this.storeConfig.phone}</p>
        </div>

        <div class="receipt-divider"></div>

        <div class="space-y-0.5 text-[11px]">
          <div class="flex justify-between">
            <span class="text-gray-500">No. Invoice</span>
            <span class="font-bold text-gray-900">${trx.id}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-500">Waktu</span>
            <span>${dateFormatted}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-500">Kasir</span>
            <span>${trx.cashier}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-500">Pelanggan</span>
            <span class="font-bold">${trx.customerName}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-500">Tipe Pesanan</span>
            <span class="font-semibold uppercase">${trx.orderType === 'dine-in' ? `Dine-In (${trx.tableNumber})` : 'Bungkus (Takeaway)'}</span>
          </div>
        </div>

        <div class="receipt-double-divider"></div>

        <div class="space-y-2 py-1">
          ${trx.items.map(item => `
            <div>
              <div class="flex justify-between font-bold">
                <span class="max-w-[190px] leading-snug">${item.name}</span>
                <span>${this.formatRupiah(item.price * item.qty)}</span>
              </div>
              <div class="flex justify-between text-[10px] text-gray-500">
                <span>${item.qty} x ${this.formatRupiah(item.price)}</span>
                ${item.notes ? `<span class="italic text-amber-800">(${item.notes})</span>` : ''}
              </div>
            </div>
          `).join('')}
        </div>

        <div class="receipt-divider"></div>

        <div class="space-y-1 text-[11px] pt-1">
          <div class="flex justify-between">
            <span class="text-gray-500">Subtotal</span>
            <span>${this.formatRupiah(trx.subtotal)}</span>
          </div>
          ${trx.discountAmount > 0 ? `
            <div class="flex justify-between text-rose-600">
              <span>Diskon (${trx.discountPercent}%)</span>
              <span>- ${this.formatRupiah(trx.discountAmount)}</span>
            </div>
          ` : ''}
          ${trx.taxAmount > 0 ? `
            <div class="flex justify-between text-gray-500">
              <span>Pajak Restoran</span>
              <span>${this.formatRupiah(trx.taxAmount)}</span>
            </div>
          ` : ''}
          <div class="flex justify-between font-black text-sm text-gray-900 pt-1 border-t border-dashed border-gray-400">
            <span>TOTAL TAGIHAN</span>
            <span class="text-amber-900">${this.formatRupiah(trx.total)}</span>
          </div>
          <div class="flex justify-between pt-1">
            <span class="text-gray-500">Metode Bayar</span>
            <span class="font-bold uppercase ${trx.paymentMethod === 'qris' ? 'text-blue-700' : 'text-emerald-700'}">${trx.paymentMethod.toUpperCase()}</span>
          </div>
          ${trx.paymentMethod === 'tunai' ? `
            <div class="flex justify-between">
              <span class="text-gray-500">Uang Diterima</span>
              <span>${this.formatRupiah(trx.amountPaid)}</span>
            </div>
            <div class="flex justify-between font-bold text-gray-900">
              <span>Kembalian</span>
              <span>${this.formatRupiah(trx.changeAmount)}</span>
            </div>
          ` : `
            <div class="flex justify-between text-[10px] text-gray-500">
              <span>Status QRIS</span>
              <span class="text-emerald-600 font-bold">LUNAS / VERIFIED</span>
            </div>
          `}
        </div>

        <div class="receipt-double-divider"></div>

        <div class="text-center pt-1 pb-1">
          <p class="font-bold text-[11px] text-amber-950">${this.storeConfig.footerNote}</p>
          <p class="text-[9px] text-gray-400 mt-1">Struk Resmi Kasir Pempek Koyek</p>
        </div>
      </div>
    `;

    this.el.receiptModal.classList.remove('hidden');
  }

  printReceipt() {
    window.print();
  }

  shareWhatsApp() {
    if (!this.currentTrx) return;
    const trx = this.currentTrx;

    let text = `*${this.storeConfig.name}*\n`;
    text += `${this.storeConfig.tagline}\n`;
    text += `--------------------------------\n`;
    text += `No. Invoice : ${trx.id}\n`;
    text += `Pelanggan   : ${trx.customerName}\n`;
    text += `Waktu       : ${new Date(trx.timestamp).toLocaleString('id-ID')}\n`;
    text += `Tipe        : ${trx.orderType === 'dine-in' ? `Makan di Tempat (${trx.tableNumber})` : 'Bungkus'}\n`;
    text += `--------------------------------\n`;
    trx.items.forEach(item => {
      text += `${item.name}\n  ${item.qty} x ${this.formatRupiah(item.price)} = ${this.formatRupiah(item.price * item.qty)}\n`;
      if (item.notes) text += `  Catatan: ${item.notes}\n`;
    });
    text += `--------------------------------\n`;
    text += `Total Bayar : ${this.formatRupiah(trx.total)}\n`;
    text += `Metode      : ${trx.paymentMethod.toUpperCase()}\n`;
    if (trx.paymentMethod === 'tunai') {
      text += `Uang Diterima: ${this.formatRupiah(trx.amountPaid)}\n`;
      text += `Kembalian   : ${this.formatRupiah(trx.changeAmount)}\n`;
    }
    text += `--------------------------------\n`;
    text += `${this.storeConfig.footerNote}\n`;

    const encoded = encodeURI(text);
    const phone = prompt('Masukkan Nomor WhatsApp Pelanggan (contoh: 08123456789 atau 628123456789):');
    if (phone) {
      const sanitizedPhone = phone.replace(/^0/, '62').replace(/[^0-9]/g, '');
      window.open(`https://wa.me/${sanitizedPhone}?text=${encoded}`, '_blank');
    }
  }

  // ================= DASHBOARD PEMILIK =================
  renderAdminDashboard() {
    const totalOmset = this.transactions.reduce((acc, t) => acc + t.total, 0);
    const totalCost = this.transactions.reduce((acc, t) => acc + (t.totalCost || Math.round(t.total * 0.55)), 0);
    const totalExpenses = this.expenses.reduce((acc, exp) => acc + exp.amount, 0);
    
    const netProfit = Math.max(0, totalOmset - totalCost - totalExpenses);
    const marginPercent = totalOmset > 0 ? Math.round((netProfit / totalOmset) * 100) : 0;
    const totalTrx = this.transactions.length;
    const totalPcs = this.transactions.reduce((acc, t) => {
      return acc + t.items.reduce((sum, item) => sum + item.qty, 0);
    }, 0);

    const elAdminOmset = document.getElementById('admin-kpi-omset');
    const elAdminHpp = document.getElementById('admin-kpi-hpp');
    const elAdminExpenses = document.getElementById('admin-kpi-expenses');
    const elAdminProfit = document.getElementById('admin-kpi-profit');
    const elAdminMargin = document.getElementById('admin-kpi-margin');
    const elAdminTrx = document.getElementById('admin-kpi-trx');
    const elAdminPcs = document.getElementById('admin-kpi-pcs');

    if (elAdminOmset) elAdminOmset.innerText = this.formatRupiah(totalOmset);
    if (elAdminHpp) elAdminHpp.innerText = this.formatRupiah(totalCost);
    if (elAdminExpenses) elAdminExpenses.innerText = this.formatRupiah(totalExpenses);
    if (elAdminProfit) elAdminProfit.innerText = this.formatRupiah(netProfit);
    if (elAdminMargin) elAdminMargin.innerText = `${marginPercent}% Margin`;
    if (elAdminTrx) elAdminTrx.innerText = `${totalTrx} Transaksi`;
    if (elAdminPcs) elAdminPcs.innerText = `${totalPcs} Porsi Terjual`;

    this.renderLowStockAlerts();
    this.renderTopSellingMenu();
    this.renderPaymentMethodRatio();
    this.renderAdminCharts();
  }

  renderLowStockAlerts() {
    const container = document.getElementById('admin-low-stock-list');
    if (!container) return;

    const lowStockItems = this.products.filter(p => p.stock <= (p.minStock || 15));

    if (lowStockItems.length === 0) {
      container.innerHTML = `
        <div class="py-6 text-center text-gray-400">
          <i data-lucide="check-circle-2" class="w-8 h-8 text-emerald-500 mx-auto mb-1 opacity-70"></i>
          <p class="text-xs font-bold text-gray-600">Semua Stok Aman</p>
          <p class="text-[10px] text-gray-400">Tidak ada menu yang menipis</p>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    container.innerHTML = lowStockItems.map(item => {
      const isZero = item.stock <= 0;
      return `
        <div class="flex items-center justify-between p-2.5 bg-amber-50/60 rounded-xl border border-amber-200">
          <div class="flex items-center gap-2">
            <span class="text-lg">${item.icon || '🥟'}</span>
            <div>
              <span class="font-bold text-xs text-gray-900 block">${item.name}</span>
              <span class="text-[10px] ${isZero ? 'text-red-600 font-bold' : 'text-amber-800'}">
                ${isZero ? 'STOK HABIS (0 porsi)' : `Sisa ${item.stock} porsi (Min. ${item.minStock || 15})`}
              </span>
            </div>
          </div>
          <button 
            onclick="window.posApp.quickRestock('${item.id}', 30)"
            class="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-[10px] font-bold shadow-xs transition-colors">
            + Restock 30
          </button>
        </div>
      `;
    }).join('');

    if (window.lucide) window.lucide.createIcons();
  }

  renderTopSellingMenu() {
    const container = document.getElementById('admin-top-selling-list');
    if (!container) return;

    const salesMap = {};
    this.transactions.forEach(t => {
      t.items.forEach(i => {
        if (!salesMap[i.id]) {
          salesMap[i.id] = { name: i.name, qty: 0, revenue: 0 };
        }
        salesMap[i.id].qty += i.qty;
        salesMap[i.id].revenue += (i.price * i.qty);
      });
    });

    const sortedList = Object.values(salesMap).sort((a, b) => b.qty - a.qty).slice(0, 5);
    const maxQty = sortedList[0] ? sortedList[0].qty : 1;

    if (sortedList.length === 0) {
      container.innerHTML = `<p class="text-xs text-gray-400 py-4 text-center">Belum ada data penjualan tercatat.</p>`;
      return;
    }

    container.innerHTML = sortedList.map((item, index) => {
      const percent = Math.round((item.qty / maxQty) * 100);
      const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];

      return `
        <div class="space-y-1">
          <div class="flex items-center justify-between text-xs">
            <span class="font-bold text-gray-800 flex items-center gap-1.5">
              <span>${medals[index]}</span>
              <span>${item.name}</span>
            </span>
            <span class="font-extrabold text-amber-800">${item.qty} Porsi <span class="text-gray-400 font-normal">(${this.formatRupiah(item.revenue)})</span></span>
          </div>
          <div class="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
            <div class="bg-gradient-to-r from-amber-500 to-orange-500 h-full rounded-full transition-all duration-500" style="width: ${percent}%"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  renderPaymentMethodRatio() {
    const tunaiCount = this.transactions.filter(t => t.paymentMethod === 'tunai').length;
    const qrisCount = this.transactions.filter(t => t.paymentMethod === 'qris').length;
    const total = this.transactions.length || 1;

    const tunaiPercent = Math.round((tunaiCount / total) * 100);
    const qrisPercent = Math.round((qrisCount / total) * 100);

    const elTunaiPercent = document.getElementById('admin-payment-tunai-percent');
    const elQrisPercent = document.getElementById('admin-payment-qris-percent');
    const elTunaiBar = document.getElementById('admin-payment-tunai-bar');
    const elQrisBar = document.getElementById('admin-payment-qris-bar');

    if (elTunaiPercent) elTunaiPercent.innerText = `${tunaiPercent}% (${tunaiCount} Trx)`;
    if (elQrisPercent) elQrisPercent.innerText = `${qrisPercent}% (${qrisCount} Trx)`;
    if (elTunaiBar) elTunaiBar.style.width = `${tunaiPercent}%`;
    if (elQrisBar) elQrisBar.style.width = `${qrisPercent}%`;
  }

  renderAdminCharts() {
    if (typeof Chart === 'undefined') return;

    const salesCtx = document.getElementById('chart-sales-profit');
    if (salesCtx) {
      if (this.salesChart) this.salesChart.destroy();

      const labels = this.transactions.slice(0, 7).reverse().map(t => {
        return new Date(t.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
      });
      const dataOmset = this.transactions.slice(0, 7).reverse().map(t => t.total);
      const dataProfit = this.transactions.slice(0, 7).reverse().map(t => t.profit || Math.round(t.total * 0.45));

      this.salesChart = new Chart(salesCtx, {
        type: 'bar',
        data: {
          labels: labels.length > 0 ? labels : ['09:00', '11:00', '13:00', '15:00', '17:00'],
          datasets: [
            {
              label: 'Omset Penjualan (Rp)',
              data: dataOmset.length > 0 ? dataOmset : [72000, 79800, 53000, 104000, 85000],
              backgroundColor: '#c2410c',
              borderRadius: 6
            },
            {
              label: 'Laba Bersih (Rp)',
              data: dataProfit.length > 0 ? dataProfit : [36000, 35700, 27300, 48000, 42000],
              backgroundColor: '#10b981',
              borderRadius: 6
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'top', labels: { font: { size: 11, family: 'Plus Jakarta Sans' } } }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: { callback: (val) => 'Rp ' + (val / 1000) + 'k' }
            }
          }
        }
      });
    }

    const catCtx = document.getElementById('chart-category-share');
    if (catCtx) {
      if (this.categoryChart) this.categoryChart.destroy();

      const catCounts = { pempek: 0, kuah: 0, otak: 0, minuman: 0 };
      this.transactions.forEach(t => {
        t.items.forEach(item => {
          const prod = this.products.find(p => p.id === item.id);
          const cat = prod ? prod.category : 'pempek';
          if (catCounts[cat] !== undefined) {
            catCounts[cat] += item.qty;
          }
        });
      });

      this.categoryChart = new Chart(catCtx, {
        type: 'doughnut',
        data: {
          labels: ['Pempek Goreng', 'Tekwan & Model', 'Otak-Otak', 'Minuman Segar'],
          datasets: [{
            data: [
              catCounts.pempek || 12,
              catCounts.kuah || 6,
              catCounts.otak || 8,
              catCounts.minuman || 10
            ],
            backgroundColor: ['#ea580c', '#0d9488', '#78716c', '#0284c7']
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 10 } } }
          }
        }
      });
    }
  }

  quickRestock(productId, amountToAdd) {
    const prod = this.products.find(p => p.id === productId);
    if (prod) {
      prod.stock += amountToAdd;
      this.saveProducts();
      this.renderProducts();
      this.renderInventory();
      if (this.isAuthenticatedOwner) this.renderAdminDashboard();
      this.showToast(`Stok ${prod.name} ditambah +${amountToAdd} porsi!`, 'success');
    }
  }

  // Expenses
  renderExpenses() {
    if (!this.el.expensesTableBody) return;

    const total = this.expenses.reduce((acc, e) => acc + e.amount, 0);
    if (this.el.statTotalExpenses) {
      this.el.statTotalExpenses.innerText = this.formatRupiah(total);
    }

    if (this.expenses.length === 0) {
      this.el.expensesTableBody.innerHTML = `
        <tr>
          <td colspan="5" class="py-8 text-center text-gray-400">
            Belum ada catatan pengeluaran kas kecil toko.
          </td>
        </tr>
      `;
      return;
    }

    this.el.expensesTableBody.innerHTML = this.expenses.map(exp => {
      return `
        <tr class="hover:bg-amber-50/30 border-b border-gray-100 text-xs">
          <td class="py-3 px-4 font-mono font-semibold text-gray-500">${exp.id}</td>
          <td class="py-3 px-4 text-gray-600">${exp.date}</td>
          <td class="py-3 px-4 font-bold text-gray-900">${exp.note}</td>
          <td class="py-3 px-4 font-semibold text-rose-600">${this.formatRupiah(exp.amount)}</td>
          <td class="py-3 px-4 text-right">
            <button onclick="window.posApp.deleteExpense('${exp.id}')" class="p-1 text-gray-400 hover:text-red-500">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </td>
        </tr>
      `;
    }).join('');

    if (window.lucide) window.lucide.createIcons();
  }

  openAddExpenseModal() {
    document.getElementById('form-expense-note').value = '';
    document.getElementById('form-expense-amount').value = '';
    document.getElementById('expense-modal').classList.remove('hidden');
  }

  saveExpenseForm(e) {
    e.preventDefault();
    const note = document.getElementById('form-expense-note').value.trim();
    const amount = parseInt(document.getElementById('form-expense-amount').value, 10) || 0;

    if (!note || amount <= 0) {
      alert('Keterangan dan nominal pengeluaran wajib diisi!');
      return;
    }

    const newId = `EXP-${String(this.expenses.length + 1).padStart(2, '0')}`;
    this.expenses.unshift({
      id: newId,
      date: new Date().toISOString().split('T')[0],
      note,
      amount,
      category: "Operasional Toko"
    });

    this.saveExpenses();
    this.renderExpenses();
    if (this.isAuthenticatedOwner) this.renderAdminDashboard();
    document.getElementById('expense-modal').classList.add('hidden');
    this.showToast('Pengeluaran berhasil dicatat!', 'success');
  }

  deleteExpense(id) {
    if (confirm('Hapus catatan pengeluaran ini?')) {
      this.expenses = this.expenses.filter(e => e.id !== id);
      this.saveExpenses();
      this.renderExpenses();
      if (this.isAuthenticatedOwner) this.renderAdminDashboard();
      this.showToast('Pengeluaran berhasil dihapus', 'info');
    }
  }

  // Reports
  renderReports() {
    const filterDate = this.el.reportDateFilter ? this.el.reportDateFilter.value : '';
    const query = this.el.reportSearchInput ? this.el.reportSearchInput.value.toLowerCase().trim() : '';

    let list = this.transactions;

    if (filterDate) {
      list = list.filter(t => t.timestamp.startsWith(filterDate));
    }

    if (query) {
      list = list.filter(t =>
        t.id.toLowerCase().includes(query) ||
        t.customerName.toLowerCase().includes(query) ||
        t.paymentMethod.toLowerCase().includes(query)
      );
    }

    const totalOmset = list.reduce((acc, t) => acc + t.total, 0);
    const totalTrx = list.length;
    const totalPcs = list.reduce((acc, t) => {
      return acc + t.items.reduce((sum, item) => sum + item.qty, 0);
    }, 0);
    const avgTrx = totalTrx > 0 ? Math.round(totalOmset / totalTrx) : 0;

    if (this.el.statOmset) this.el.statOmset.innerText = this.formatRupiah(totalOmset);
    if (this.el.statTrxCount) this.el.statTrxCount.innerText = `${totalTrx} Trx`;
    if (this.el.statPcsCount) this.el.statPcsCount.innerText = `${totalPcs} porsi`;
    if (this.el.statAvgTrx) this.el.statAvgTrx.innerText = this.formatRupiah(avgTrx);

    if (!this.el.transactionsTableBody) return;

    if (list.length === 0) {
      this.el.transactionsTableBody.innerHTML = `
        <tr>
          <td colspan="7" class="py-12 text-center text-gray-400">
            <i data-lucide="receipt" class="w-10 h-10 mx-auto mb-2 opacity-30"></i>
            <p>Belum ada riwayat transaksi.</p>
          </td>
        </tr>
      `;
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    this.el.transactionsTableBody.innerHTML = list.map(trx => {
      const date = new Date(trx.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
      const fullDate = new Date(trx.timestamp).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });

      let badgeColor = 'bg-emerald-100 text-emerald-800';
      if (trx.paymentMethod === 'qris') badgeColor = 'bg-blue-100 text-blue-800';

      const itemCount = trx.items.reduce((s, i) => s + i.qty, 0);

      return `
        <tr class="hover:bg-amber-50/40 transition-colors border-b border-gray-100 text-xs">
          <td class="py-3 px-4 font-mono font-bold text-gray-800">${trx.id}</td>
          <td class="py-3 px-4 text-gray-500 whitespace-nowrap">
            <div>${date}</div>
            <div class="text-[10px] text-gray-400">${fullDate}</div>
          </td>
          <td class="py-3 px-4">
            <span class="font-bold text-gray-900">${trx.customerName}</span>
            <span class="block text-[10px] text-gray-400 uppercase">${trx.orderType === 'dine-in' ? trx.tableNumber : 'Bungkus'}</span>
          </td>
          <td class="py-3 px-4 text-gray-600">
            ${itemCount} porsi
            <span class="block text-[10px] text-gray-400 truncate max-w-[150px]">
              ${trx.items.map(i => `${i.name} (${i.qty})`).join(', ')}
            </span>
          </td>
          <td class="py-3 px-4">
            <span class="px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${badgeColor}">
              ${trx.paymentMethod}
            </span>
          </td>
          <td class="py-3 px-4 font-black text-gray-900">${this.formatRupiah(trx.total)}</td>
          <td class="py-3 px-4 text-right whitespace-nowrap">
            <button 
              onclick="window.posApp.viewTransactionReceipt('${trx.id}')"
              class="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800 hover:bg-amber-200 font-bold text-xs mr-1 transition-colors">
              Struk
            </button>
            <button 
              onclick="window.posApp.deleteTransaction('${trx.id}')"
              class="p-1 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </td>
        </tr>
      `;
    }).join('');

    if (window.lucide) window.lucide.createIcons();
  }

  viewTransactionReceipt(trxId) {
    const trx = this.transactions.find(t => t.id === trxId);
    if (trx) {
      this.showReceiptModal(trx);
    }
  }

  deleteTransaction(trxId) {
    if (confirm(`Hapus riwayat transaksi ${trxId}?`)) {
      this.transactions = this.transactions.filter(t => t.id !== trxId);
      this.saveTransactions();
      this.renderReports();
      if (this.isAuthenticatedOwner) this.renderAdminDashboard();
      this.showToast('Transaksi berhasil dihapus', 'info');
    }
  }

  exportCsv() {
    if (this.transactions.length === 0) {
      this.showToast('Tidak ada transaksi untuk diekspor', 'warning');
      return;
    }

    let csv = 'No Invoice,Tanggal,Jam,Pelanggan,Tipe Pesanan,Metode,Total Item,Total Omset,Estimasi Laba,Kasir\n';
    this.transactions.forEach(t => {
      const dt = new Date(t.timestamp);
      const dateStr = dt.toISOString().split('T')[0];
      const timeStr = dt.toTimeString().split(' ')[0];
      const itemsCount = t.items.reduce((s, i) => s + i.qty, 0);

      csv += `"${t.id}","${dateStr}","${timeStr}","${t.customerName}","${t.orderType}","${t.paymentMethod}",${itemsCount},${t.total},${t.profit || 0},"${t.cashier}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Laporan_Keuangan_Pempek_Koyek_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    this.showToast('Laporan CSV berhasil diunduh!', 'success');
  }

  // Inventory
  renderInventory() {
    if (!this.el.inventoryTableBody) return;

    this.el.inventoryTableBody.innerHTML = this.products.map(item => {
      const isLow = item.stock <= (item.minStock || 15);
      const isZero = item.stock <= 0;
      const fallback = item.fallbackImage || 'https://images.unsplash.com/photo-1541544741938-0af808871cc0?w=500&auto=format&fit=crop&q=60';

      return `
        <tr class="hover:bg-amber-50/30 border-b border-gray-100 text-xs">
          <td class="py-3 px-4 font-mono font-semibold text-gray-500">${item.id}</td>
          <td class="py-3 px-4">
            <div class="flex items-center gap-2.5">
              <img 
                src="${item.image}" 
                alt="${item.name}" 
                onerror="this.onerror=null; this.src='${fallback}';" 
                class="w-10 h-10 rounded-lg object-cover border border-amber-200 shadow-xs flex-shrink-0"
              />
              <div>
                <span class="font-bold text-gray-900 block">${item.name}</span>
                <span class="text-[10px] text-gray-400 capitalize">${item.category}</span>
              </div>
            </div>
          </td>
          <td class="py-3 px-4 font-extrabold text-amber-700">${this.formatRupiah(item.price)}</td>
          <td class="py-3 px-4 text-gray-500">${this.formatRupiah(item.cost || 0)}</td>
          <td class="py-3 px-4">
            <div class="flex items-center gap-1.5">
              <input 
                type="number" 
                value="${item.stock}" 
                min="0"
                onchange="window.posApp.updateProductStock('${item.id}', this.value)"
                class="w-16 px-2 py-1 border border-gray-300 rounded-lg text-center font-bold text-xs focus:ring-1 focus:ring-amber-500"
              />
              <button 
                onclick="window.posApp.quickRestock('${item.id}', 20)" 
                title="Tambah 20 Stok" 
                class="px-2 py-1 bg-amber-100 hover:bg-amber-200 text-amber-800 rounded font-bold text-[10px]">
                +20
              </button>
            </div>
          </td>
          <td class="py-3 px-4">
            ${isZero 
              ? `<span class="bg-red-100 text-red-800 text-[10px] font-bold px-2 py-0.5 rounded-full">Habis</span>`
              : isLow 
                ? `<span class="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">Menipis</span>`
                : `<span class="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">Tersedia</span>`
            }
          </td>
          <td class="py-3 px-4 text-right whitespace-nowrap">
            <button 
              onclick="window.posApp.openEditProductModal('${item.id}')"
              class="p-1.5 rounded-lg text-amber-700 hover:bg-amber-100 transition-colors mr-1">
              <i data-lucide="edit" class="w-4 h-4"></i>
            </button>
            <button 
              onclick="window.posApp.deleteProduct('${item.id}')"
              class="p-1.5 rounded-lg text-red-600 hover:bg-red-100 transition-colors">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </td>
        </tr>
      `;
    }).join('');

    if (window.lucide) window.lucide.createIcons();
  }

  updateProductStock(productId, newStock) {
    const prod = this.products.find(p => p.id === productId);
    if (prod) {
      prod.stock = parseInt(newStock, 10) || 0;
      this.saveProducts();
      this.renderProducts();
      this.renderInventory();
      if (this.isAuthenticatedOwner) this.renderAdminDashboard();
      this.showToast(`Stok ${prod.name} diperbarui menjadi ${prod.stock}`, 'success');
    }
  }

  deleteProduct(productId) {
    const prod = this.products.find(p => p.id === productId);
    if (!prod) return;

    if (confirm(`Hapus menu "${prod.name}" dari sistem?`)) {
      this.products = this.products.filter(p => p.id !== productId);
      this.saveProducts();
      this.renderProducts();
      this.renderCategories();
      this.renderInventory();
      this.showToast('Menu berhasil dihapus', 'info');
    }
  }

  openAddProductModal() {
    this.editingProductId = null;
    const modal = document.getElementById('product-modal');
    const title = document.getElementById('product-modal-title');
    title.innerText = 'Tambah Menu Baru Pempek Koyek';

    document.getElementById('form-product-name').value = '';
    document.getElementById('form-product-category').value = 'pempek';
    document.getElementById('form-product-price').value = '';
    document.getElementById('form-product-cost').value = '';
    document.getElementById('form-product-stock').value = 50;
    document.getElementById('form-product-badge').value = '';
    document.getElementById('form-product-image').value = '';
    document.getElementById('form-product-desc').value = '';

    modal.classList.remove('hidden');
  }

  openEditProductModal(productId) {
    const prod = this.products.find(p => p.id === productId);
    if (!prod) return;

    this.editingProductId = productId;
    const modal = document.getElementById('product-modal');
    const title = document.getElementById('product-modal-title');
    title.innerText = `Edit Menu: ${prod.name}`;

    document.getElementById('form-product-name').value = prod.name;
    document.getElementById('form-product-category').value = prod.category;
    document.getElementById('form-product-price').value = prod.price;
    document.getElementById('form-product-cost').value = prod.cost || Math.round(prod.price * 0.55);
    document.getElementById('form-product-stock').value = prod.stock;
    document.getElementById('form-product-badge').value = prod.badge || '';
    document.getElementById('form-product-image').value = prod.image || '';
    document.getElementById('form-product-desc').value = prod.desc || '';

    modal.classList.remove('hidden');
  }

  saveProductForm(e) {
    e.preventDefault();
    const name = document.getElementById('form-product-name').value.trim();
    const category = document.getElementById('form-product-category').value;
    const price = parseInt(document.getElementById('form-product-price').value, 10) || 0;
    const cost = parseInt(document.getElementById('form-product-cost').value, 10) || Math.round(price * 0.55);
    const stock = parseInt(document.getElementById('form-product-stock').value, 10) || 0;
    const badge = document.getElementById('form-product-badge').value.trim();
    const image = document.getElementById('form-product-image').value.trim() || 'https://upload.wikimedia.org/wikipedia/commons/9/96/Pempek_kapal_selam.jpg';
    const desc = document.getElementById('form-product-desc').value.trim();

    if (!name || price <= 0) {
      alert('Nama menu dan harga valid wajib diisi!');
      return;
    }

    if (this.editingProductId) {
      const prod = this.products.find(p => p.id === this.editingProductId);
      if (prod) {
        prod.name = name;
        prod.category = category;
        prod.price = price;
        prod.cost = cost;
        prod.stock = stock;
        prod.badge = badge;
        prod.image = image;
        prod.desc = desc;
      }
      this.showToast('Menu berhasil diperbarui!', 'success');
    } else {
      const newId = `PK-${String(this.products.length + 1).padStart(3, '0')}`;
      this.products.push({
        id: newId,
        name,
        category,
        price,
        cost,
        stock,
        minStock: 15,
        badge,
        badgeColor: 'bg-amber-600',
        image,
        fallbackImage: 'https://images.unsplash.com/photo-1541544741938-0af808871cc0?w=500&auto=format&fit=crop&q=60',
        icon: category === 'kuah' ? '🍲' : category === 'minuman' ? '🍊' : '🥟',
        desc
      });
      this.showToast('Menu baru berhasil ditambahkan!', 'success');
    }

    this.saveProducts();
    this.renderProducts();
    this.renderCategories();
    this.renderInventory();
    if (this.isAuthenticatedOwner) this.renderAdminDashboard();
    document.getElementById('product-modal').classList.add('hidden');
  }

  // Settings
  renderSettingsForm() {
    if (this.el.storeNameInput) this.el.storeNameInput.value = this.storeConfig.name;
    if (this.el.storeTaglineInput) this.el.storeTaglineInput.value = this.storeConfig.tagline;
    if (this.el.storeAddressInput) this.el.storeAddressInput.value = this.storeConfig.address;
    if (this.el.storePhoneInput) this.el.storePhoneInput.value = this.storeConfig.phone;
    if (this.el.ownerNameInput) this.el.ownerNameInput.value = this.storeConfig.ownerName || 'Bpk. H. Koyek';
    if (this.el.ownerPinInput) this.el.ownerPinInput.value = this.storeConfig.ownerPin || '1234';
    if (this.el.cashierNameInput) this.el.cashierNameInput.value = this.storeConfig.cashierName;
    if (this.el.taxPercentInput) this.el.taxPercentInput.value = this.storeConfig.taxPercent;
    if (this.el.receiptFooterInput) this.el.receiptFooterInput.value = this.storeConfig.footerNote;
  }

  formatRupiah(num) {
    return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
  }

  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    let bg = 'bg-gray-900 text-white';
    let icon = 'info';

    if (type === 'success') {
      bg = 'bg-emerald-600 text-white';
      icon = 'check-circle';
    } else if (type === 'warning') {
      bg = 'bg-amber-500 text-white';
      icon = 'alert-triangle';
    } else if (type === 'error') {
      bg = 'bg-rose-600 text-white';
      icon = 'alert-octagon';
    }

    toast.className = `toast-msg flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg ${bg}`;
    toast.innerHTML = `<i data-lucide="${icon}" class="w-4 h-4"></i> <span>${message}</span>`;
    container.appendChild(toast);

    if (window.lucide) window.lucide.createIcons();

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 2800);
  }

  closeAllModals() {
    document.querySelectorAll('.app-modal').forEach(m => m.classList.add('hidden'));
  }

  startClock() {
    const updateTime = () => {
      const now = new Date();
      if (this.el.clockDisplay) {
        this.el.clockDisplay.innerText = now.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        });
      }
      if (this.el.dateDisplay) {
        this.el.dateDisplay.innerText = now.toLocaleDateString('id-ID', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        });
      }
    };
    updateTime();
    setInterval(updateTime, 1000);
  }
}

// Global initialization
document.addEventListener('DOMContentLoaded', () => {
  window.posApp = new PempekPosApp();
});
