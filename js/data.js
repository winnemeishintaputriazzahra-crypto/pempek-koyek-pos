// Master Data Kasir & Admin Pempek Koyek Palembang

const DEFAULT_STORE_CONFIG = {
  name: "PEMPEK KOYEK PALEMBANG",
  tagline: "Asli Ikan Tenggiri Segar & Cuko Kental Gula Batok",
  address: "Jl. Merdeka No. 88, 26 Ilir, Kota Palembang",
  phone: "0812-7890-8888",
  ownerName: "Bpk. H. Koyek",
  ownerPin: "1234", // PIN Rahasia Pemilik (Bisa diubah di Pengaturan)
  cashierName: "Siti Rahma (Kasir 01)",
  taxPercent: 0,
  qrisMerchantName: "PEMPEK KOYEK PALEMBANG",
  footerNote: "Makan Pempek Lemak Nian! Terima Kasih Atas Kunjungan Anda.",
  enableAudio: true,
};

const DEFAULT_CATEGORIES = [
  { id: "all", name: "Semua Menu", icon: "layout-grid" },
  { id: "pempek", name: "Pempek", icon: "utensils" },
  { id: "kuah", name: "Tekwan & Model", icon: "soup" },
  { id: "otak", name: "Otak-Otak", icon: "flame" },
  { id: "minuman", name: "Minuman", icon: "coffee" }
];

const DEFAULT_PRODUCTS = [
  {
    id: "PK-001",
    name: "Pempek Kapal Selam",
    category: "pempek",
    price: 18000,
    cost: 10000,
    stock: 45,
    minStock: 10,
    badge: "Best Seller",
    badgeColor: "bg-amber-600",
    image: "https://upload.wikimedia.org/wikipedia/commons/9/96/Pempek_kapal_selam.jpg",
    fallbackImage: "https://images.unsplash.com/photo-1541544741938-0af808871cc0?w=500&auto=format&fit=crop&q=60",
    icon: "🥟",
    desc: "Pempek besar dengan isian 1 butir telur bebek utuh gurih, cuko hitam kental & irisan mentimun."
  },
  {
    id: "PK-002",
    name: "Pempek Adaan",
    category: "pempek",
    price: 5000,
    cost: 2500,
    stock: 85,
    minStock: 20,
    badge: "Wangi Bawang",
    badgeColor: "bg-yellow-600",
    image: "https://upload.wikimedia.org/wikipedia/commons/c/cb/Pempek_Adaan_khas_Palembang.jpg",
    fallbackImage: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60",
    icon: "🧆",
    desc: "Pempek bulat gurih dengan campuran irisan bawang merah goreng dan santan segar harum."
  },
  {
    id: "PK-003",
    name: "Pempek Lenjer",
    category: "pempek",
    price: 5000,
    cost: 2500,
    stock: 90,
    minStock: 20,
    badge: "Favorit",
    badgeColor: "bg-orange-500",
    image: "https://upload.wikimedia.org/wikipedia/commons/5/5e/Pempek_Lenjer_Kecil_khas_Palembang.jpg",
    fallbackImage: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=500&auto=format&fit=crop&q=60",
    icon: "🥖",
    desc: "Pempek lonjong silinder murni ikan tenggiri segar tanpa amis, kenyal alami bercita rasa khas."
  },
  {
    id: "PK-004",
    name: "Pempek Telur",
    category: "pempek",
    price: 5000,
    cost: 2600,
    stock: 75,
    minStock: 20,
    badge: "Telur Gurih",
    badgeColor: "bg-amber-500",
    image: "https://upload.wikimedia.org/wikipedia/commons/4/4d/Pempek_telor_dengan_cuka.jpg",
    fallbackImage: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=500&auto=format&fit=crop&q=60",
    icon: "🥚",
    desc: "Pempek satuan dengan isian kocokan telur gurih berpadu aroma ikan tenggiri asli."
  },
  {
    id: "PK-005",
    name: "Tekwan Palembang",
    category: "kuah",
    price: 18000,
    cost: 9500,
    stock: 35,
    minStock: 10,
    badge: "Kuah Segar",
    badgeColor: "bg-teal-600",
    image: "https://upload.wikimedia.org/wikipedia/commons/4/41/Tekwan_Khas_Palembang_di_Pempek_Vico.jpg",
    fallbackImage: "https://upload.wikimedia.org/wikipedia/commons/2/20/Tekwan.JPG",
    icon: "🍲",
    desc: "Pentol tenggiri berkuah kaldu udang hangat, jamur kuping, sedap malam, soun, dan bawang goreng."
  },
  {
    id: "PK-006",
    name: "Model Ikan Palembang",
    category: "kuah",
    price: 18000,
    cost: 9500,
    stock: 30,
    minStock: 10,
    badge: "Khas Palembang",
    badgeColor: "bg-emerald-600",
    image: "https://upload.wikimedia.org/wikipedia/commons/6/64/Model_Ikan_Khas_Palembang.jpg",
    fallbackImage: "https://images.unsplash.com/photo-1547928576-a4a33237cbc3?w=500&auto=format&fit=crop&q=60",
    icon: "🥣",
    desc: "Adonan tenggiri berisi tahu putih lembut disiram kuah kaldu udang gurih hangat beraroma bawang putih."
  },
  {
    id: "PK-007",
    name: "Otak-Otak Bakar",
    category: "otak",
    price: 5000,
    cost: 2600,
    stock: 60,
    minStock: 15,
    badge: "Aroma Daun",
    badgeColor: "bg-stone-700",
    image: "https://upload.wikimedia.org/wikipedia/commons/6/63/Otak-otak.jpg",
    fallbackImage: "https://images.unsplash.com/photo-1544025162-d76694265947?w=500&auto=format&fit=crop&q=60",
    icon: "🍢",
    desc: "Tenggiri santan bakar daun pisang wangi, disajikan lengkap dengan sambal tauco kacang khas."
  },
  {
    id: "PK-008",
    name: "Es Jeruk Segar",
    category: "minuman",
    price: 8000,
    cost: 3000,
    stock: 50,
    minStock: 15,
    badge: "Jeruk Kunci",
    badgeColor: "bg-green-600",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Es_jeruk.jpg/640px-Es_jeruk.jpg",
    fallbackImage: "https://images.unsplash.com/photo-1613478223719-2ab802602423?w=500&auto=format&fit=crop&q=60",
    icon: "🍊",
    desc: "Perasan jeruk kunci asli segar beraroma harum manis asam penetral gurih pempek."
  },
  {
    id: "PK-009",
    name: "Es Teh Manis",
    category: "minuman",
    price: 5000,
    cost: 1500,
    stock: 120,
    minStock: 25,
    badge: "Melati Segar",
    badgeColor: "bg-amber-700",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Es_Teh_Manis.JPG/640px-Es_Teh_Manis.JPG",
    fallbackImage: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=500&auto=format&fit=crop&q=60",
    icon: "🧋",
    desc: "Teh melati wangi dingin manis dengan gula pasir murni menyegarkan dahaga."
  },
  {
    id: "PK-010",
    name: "Es Tawar",
    category: "minuman",
    price: 2000,
    cost: 500,
    stock: 100,
    minStock: 20,
    badge: "Dingin Alami",
    badgeColor: "bg-cyan-600",
    image: "https://images.unsplash.com/photo-1517256064527-09c73fc73e38?w=500&auto=format&fit=crop&q=60",
    fallbackImage: "https://images.unsplash.com/photo-1548839140-29a749e1bc4e?w=500&auto=format&fit=crop&q=60",
    icon: "🧊",
    desc: "Teh tawar dingin beres batu kristal higienis, alami dan melegakan dahaga."
  }
];

const INITIAL_TRANSACTIONS = [
  {
    id: "TRX-20261122-0001",
    timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
    customerName: "Pak Hendra (Meja 03)",
    orderType: "dine-in",
    tableNumber: "Meja 03",
    items: [
      { id: "PK-001", name: "Pempek Kapal Selam", price: 18000, cost: 10000, qty: 2, notes: "Goreng garing" },
      { id: "PK-002", name: "Pempek Adaan", price: 5000, cost: 2500, qty: 4, notes: "" },
      { id: "PK-008", name: "Es Jeruk Segar", price: 8000, cost: 3000, qty: 2, notes: "" }
    ],
    subtotal: 72000,
    discountAmount: 0,
    discountPercent: 0,
    taxAmount: 0,
    total: 72000,
    totalCost: 36000,
    profit: 36000,
    paymentMethod: "tunai",
    amountPaid: 100000,
    changeAmount: 28000,
    cashier: "Siti Rahma"
  },
  {
    id: "TRX-20261122-0002",
    timestamp: new Date(Date.now() - 3600000 * 2.5).toISOString(),
    customerName: "Ibu Desi",
    orderType: "takeaway",
    tableNumber: "-",
    items: [
      { id: "PK-005", name: "Tekwan Palembang", price: 18000, cost: 9500, qty: 2, notes: "Kuah dipisah" },
      { id: "PK-006", name: "Model Ikan Palembang", price: 18000, cost: 9500, qty: 1, notes: "Pedas sedang" },
      { id: "PK-007", name: "Otak-Otak Bakar", price: 5000, cost: 2600, qty: 6, notes: "Bumbu kacang dobel" }
    ],
    subtotal: 84000,
    discountAmount: 4200,
    discountPercent: 5,
    taxAmount: 0,
    total: 79800,
    totalCost: 44100,
    profit: 35700,
    paymentMethod: "qris",
    amountPaid: 79800,
    changeAmount: 0,
    cashier: "Siti Rahma"
  },
  {
    id: "TRX-20261122-0003",
    timestamp: new Date(Date.now() - 3600000 * 1).toISOString(),
    customerName: "Rian Pratama",
    orderType: "dine-in",
    tableNumber: "Meja 01",
    items: [
      { id: "PK-001", name: "Pempek Kapal Selam", price: 18000, cost: 10000, qty: 1, notes: "" },
      { id: "PK-003", name: "Pempek Lenjer", price: 5000, cost: 2500, qty: 3, notes: "" },
      { id: "PK-004", name: "Pempek Telur", price: 5000, cost: 2600, qty: 2, notes: "" },
      { id: "PK-009", name: "Es Teh Manis", price: 5000, cost: 1500, qty: 2, notes: "" }
    ],
    subtotal: 53000,
    discountAmount: 0,
    discountPercent: 0,
    taxAmount: 0,
    total: 53000,
    totalCost: 25700,
    profit: 27300,
    paymentMethod: "tunai",
    amountPaid: 53000,
    changeAmount: 0,
    cashier: "Siti Rahma"
  }
];

const DEFAULT_EXPENSES = [
  { id: "EXP-01", date: new Date().toISOString().split('T')[0], note: "Es Batu Kristal (2 Karung)", amount: 20000, category: "Operasional" },
  { id: "EXP-02", date: new Date().toISOString().split('T')[0], note: "Timun Segar & Cabe Rawit Hijau", amount: 35000, category: "Bahan Dapur" },
  { id: "EXP-03", date: new Date().toISOString().split('T')[0], note: "Minyak Goreng Sawit 2 Liter", amount: 36000, category: "Bahan Dapur" }
];
