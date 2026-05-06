const STORAGE_KEY = "bookhub-state-v2";

const seedState = {
  users: [
    {
      id: 1,
      name: "Customer One",
      email: "customer@example.com",
      password: "Password123",
      role: "customer",
    },
    {
      id: 2,
      name: "Admin User",
      email: "admin@bookstore.com",
      password: "Admin123",
      role: "admin",
    },
  ],
  books: [
    {
      id: 101,
      title: "Fikir Eske Mekabir",
      author: "Haddis Alemayehu",
      category: "Ethiopian Literature",
      isbn: "978-100000001",
      price: 950,
      stock: 12,
    },
    {
      id: 102,
      title: "Oromay",
      author: "Baalu Girma",
      category: "Ethiopian Literature",
      isbn: "978-100000002",
      price: 780,
      stock: 6,
    },
    {
      id: 103,
      title: "Haddis",
      author: "Baalu Girma",
      category: "Ethiopian Literature",
      isbn: "978-100000003",
      price: 720,
      stock: 8,
    },
    {
      id: 104,
      title: "The Shadow King",
      author: "Maaza Mengiste",
      category: "Historical Fiction",
      isbn: "978-100000004",
      price: 1450,
      stock: 10,
    },
    {
      id: 105,
      title: "Beneath the Lion's Gaze",
      author: "Maaza Mengiste",
      category: "Historical Fiction",
      isbn: "978-100000005",
      price: 1380,
      stock: 5,
    },
    {
      id: 106,
      title: "All Our Names",
      author: "Dinaw Mengestu",
      category: "Fiction",
      isbn: "978-100000006",
      price: 1250,
      stock: 9,
    },
    {
      id: 107,
      title: "The Beautiful Things That Heaven Bears",
      author: "Dinaw Mengestu",
      category: "Fiction",
      isbn: "978-100000007",
      price: 1320,
      stock: 7,
    },
    {
      id: 108,
      title: "Tamra Tor",
      author: "Gebeyehu Ayele",
      category: "Ethiopian Literature",
      isbn: "978-100000008",
      price: 690,
      stock: 11,
    },
    {
      id: 109,
      title: "Enba ena Sak",
      author: "Gebeyehu Ayele",
      category: "Ethiopian Literature",
      isbn: "978-100000009",
      price: 650,
      stock: 10,
    },
    {
      id: 110,
      title: "My Life and Ethiopia's Progress",
      author: "Haile Selassie",
      category: "Memoir",
      isbn: "978-100000010",
      price: 1600,
      stock: 4,
    },
  ],
  orders: [],
  cart: [],
  currentUserId: null,
};

let state = loadState();

const els = {
  authView: document.querySelector("#authView"),
  appView: document.querySelector("#appView"),
  loginForm: document.querySelector("#loginForm"),
  email: document.querySelector("#email"),
  password: document.querySelector("#password"),
  loginMessage: document.querySelector("#loginMessage"),
  logoutBtn: document.querySelector("#logoutBtn"),
  navButtons: document.querySelectorAll("[data-view]"),
  adminOnly: document.querySelectorAll(".admin-only"),
  views: {
    catalog: document.querySelector("#catalogView"),
    cart: document.querySelector("#cartView"),
    orders: document.querySelector("#ordersView"),
    admin: document.querySelector("#adminView"),
  },
  searchInput: document.querySelector("#searchInput"),
  categoryFilter: document.querySelector("#categoryFilter"),
  booksGrid: document.querySelector("#booksGrid"),
  cartCount: document.querySelector("#cartCount"),
  cartItems: document.querySelector("#cartItems"),
  cartTotal: document.querySelector("#cartTotal"),
  placeOrderBtn: document.querySelector("#placeOrderBtn"),
  clearCartBtn: document.querySelector("#clearCartBtn"),
  orderMessage: document.querySelector("#orderMessage"),
  ordersList: document.querySelector("#ordersList"),
  bookForm: document.querySelector("#bookForm"),
  adminBooks: document.querySelector("#adminBooks"),
  adminMessage: document.querySelector("#adminMessage"),
};

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return structuredClone(seedState);

  try {
    return JSON.parse(saved);
  } catch {
    return structuredClone(seedState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function money(value) {
  return `${new Intl.NumberFormat("en-US").format(value)} Birr`;
}

function currentUser() {
  return state.users.find((user) => user.id === state.currentUserId) || null;
}

function showAppForCurrentUser() {
  const user = currentUser();
  const isLoggedIn = Boolean(user);

  els.authView.classList.toggle("hidden", isLoggedIn);
  els.appView.classList.toggle("hidden", !isLoggedIn);
  els.logoutBtn.classList.toggle("hidden", !isLoggedIn);
  els.adminOnly.forEach((element) => {
    element.classList.toggle("hidden", user?.role !== "admin");
  });

  if (isLoggedIn) {
    showView("catalog");
    renderAll();
  }
}

function showView(viewName) {
  Object.entries(els.views).forEach(([name, element]) => {
    element.classList.toggle("hidden", name !== viewName);
  });

  els.navButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.view === viewName);
  });

  els.orderMessage.textContent = "";
  renderAll();
}

function renderAll() {
  renderCategories();
  renderBooks();
  renderCart();
  renderOrders();
  renderAdminBooks();
}

function renderCategories() {
  const current = els.categoryFilter.value || "all";
  const categories = [...new Set(state.books.map((book) => book.category))].sort();
  els.categoryFilter.innerHTML = [
    '<option value="all">All categories</option>',
    ...categories.map((category) => `<option value="${category}">${category}</option>`),
  ].join("");
  els.categoryFilter.value = categories.includes(current) ? current : "all";
}

function filteredBooks() {
  const query = els.searchInput.value.trim().toLowerCase();
  const category = els.categoryFilter.value;

  return state.books.filter((book) => {
    const text = `${book.title} ${book.author} ${book.category} ${book.isbn}`.toLowerCase();
    const matchesQuery = !query || text.includes(query);
    const matchesCategory = category === "all" || book.category === category;
    return matchesQuery && matchesCategory;
  });
}

function renderBooks() {
  const books = filteredBooks();

  if (!books.length) {
    els.booksGrid.innerHTML = '<div class="panel auth-panel"><h3>No books found</h3><p class="message">Try another keyword or category.</p></div>';
    return;
  }

  els.booksGrid.innerHTML = books
    .map(
      (book) => `
        <article class="book-card">
          <div class="book-cover"><span>${book.title}</span></div>
          <div>
            <h3>${book.title}</h3>
            <p class="book-meta">${book.author} - ${book.category}<br>ISBN: ${book.isbn}</p>
          </div>
          <div class="book-actions">
            <div>
              <div class="price">${money(book.price)}</div>
              <div class="stock">${book.stock} in stock</div>
            </div>
            <button class="primary-btn" data-add-book="${book.id}" ${book.stock === 0 ? "disabled" : ""}>Add</button>
          </div>
        </article>
      `
    )
    .join("");
}

function renderCart() {
  els.cartCount.textContent = state.cart.reduce((total, item) => total + item.quantity, 0);

  if (!state.cart.length) {
    els.cartItems.innerHTML = '<p class="message">Your cart is empty.</p>';
    els.cartTotal.textContent = money(0);
    els.placeOrderBtn.disabled = true;
    return;
  }

  let total = 0;
  els.cartItems.innerHTML = state.cart
    .map((item) => {
      const book = state.books.find((entry) => entry.id === item.bookId);
      if (!book) return "";
      total += book.price * item.quantity;
      return `
        <div class="cart-row">
          <div>
            <strong>${book.title}</strong>
            <div class="message">${money(book.price)} each - ${book.stock} in stock</div>
          </div>
          <div class="qty-controls">
            <button data-change-qty="${book.id}" data-delta="-1" aria-label="Decrease quantity">-</button>
            <strong>${item.quantity}</strong>
            <button data-change-qty="${book.id}" data-delta="1" aria-label="Increase quantity">+</button>
          </div>
        </div>
      `;
    })
    .join("");

  els.cartTotal.textContent = money(total);
  els.placeOrderBtn.disabled = false;
}

function renderOrders() {
  const user = currentUser();
  if (!user) return;

  const orders = state.orders.filter((order) => order.userId === user.id || user.role === "admin");

  if (!orders.length) {
    els.ordersList.innerHTML = '<div class="panel auth-panel"><h3>No orders yet</h3><p class="message">Orders appear here after checkout.</p></div>';
    return;
  }

  els.ordersList.innerHTML = orders
    .slice()
    .reverse()
    .map(
      (order) => `
        <article class="panel order-card">
          <div>
            <strong>Order #${order.id}</strong>
            <p class="message">${order.date} - ${order.status} - ${money(order.total)}</p>
          </div>
          <ul class="order-items">
            ${order.items.map((item) => `<li>${item.title} x ${item.quantity} at ${money(item.unitPrice)}</li>`).join("")}
          </ul>
        </article>
      `
    )
    .join("");
}

function renderAdminBooks() {
  const user = currentUser();
  if (user?.role !== "admin") return;

  els.adminBooks.innerHTML = state.books
    .map(
      (book) => `
        <div class="admin-book-row">
          <div>
            <strong>${book.title}</strong>
            <span class="message">${book.author} - ${book.category} - ${money(book.price)} - Stock: ${book.stock}</span>
          </div>
          <button class="danger-btn" data-delete-book="${book.id}">Delete</button>
        </div>
      `
    )
    .join("");
}

function addToCart(bookId) {
  const book = state.books.find((entry) => entry.id === bookId);
  if (!book || book.stock === 0) return;

  const existing = state.cart.find((item) => item.bookId === bookId);
  if (existing) {
    if (existing.quantity < book.stock) existing.quantity += 1;
  } else {
    state.cart.push({ bookId, quantity: 1 });
  }

  saveState();
  renderCart();
}

function changeQuantity(bookId, delta) {
  const item = state.cart.find((entry) => entry.bookId === bookId);
  const book = state.books.find((entry) => entry.id === bookId);
  if (!item || !book) return;

  item.quantity += delta;
  if (item.quantity <= 0) {
    state.cart = state.cart.filter((entry) => entry.bookId !== bookId);
  } else if (item.quantity > book.stock) {
    item.quantity = book.stock;
  }

  saveState();
  renderCart();
}

function placeOrder() {
  const user = currentUser();
  if (!user || !state.cart.length) return;

  for (const item of state.cart) {
    const book = state.books.find((entry) => entry.id === item.bookId);
    if (!book || book.stock < item.quantity) {
      els.orderMessage.textContent = "Order failed because one book is no longer available.";
      renderAll();
      return;
    }
  }

  const items = state.cart.map((item) => {
    const book = state.books.find((entry) => entry.id === item.bookId);
    return {
      bookId: book.id,
      title: book.title,
      quantity: item.quantity,
      unitPrice: book.price,
    };
  });

  items.forEach((item) => {
    const book = state.books.find((entry) => entry.id === item.bookId);
    book.stock -= item.quantity;
  });

  const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const order = {
    id: Date.now(),
    userId: user.id,
    status: "confirmed",
    total,
    items,
    date: new Date().toLocaleString(),
  };

  state.orders.push(order);
  state.cart = [];
  saveState();
  els.orderMessage.textContent = `Order #${order.id} confirmed.`;
  renderAll();
}

els.loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = els.email.value.trim().toLowerCase();
  const password = els.password.value;
  const user = state.users.find((entry) => entry.email === email && entry.password === password);

  if (!user) {
    els.loginMessage.textContent = "Invalid email or password.";
    return;
  }

  state.currentUserId = user.id;
  saveState();
  els.loginMessage.textContent = "";
  showAppForCurrentUser();
});

els.logoutBtn.addEventListener("click", () => {
  state.currentUserId = null;
  state.cart = [];
  saveState();
  showAppForCurrentUser();
});

els.navButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const user = currentUser();
    if (button.dataset.view === "admin" && user?.role !== "admin") return;
    showView(button.dataset.view);
  });
});

els.searchInput.addEventListener("input", renderBooks);
els.categoryFilter.addEventListener("change", renderBooks);

els.booksGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add-book]");
  if (!button) return;
  addToCart(Number(button.dataset.addBook));
});

els.cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-change-qty]");
  if (!button) return;
  changeQuantity(Number(button.dataset.changeQty), Number(button.dataset.delta));
});

els.clearCartBtn.addEventListener("click", () => {
  state.cart = [];
  saveState();
  renderCart();
});

els.placeOrderBtn.addEventListener("click", placeOrder);

els.bookForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const book = {
    id: Date.now(),
    title: document.querySelector("#bookTitle").value.trim(),
    author: document.querySelector("#bookAuthor").value.trim(),
    category: document.querySelector("#bookCategory").value.trim(),
    isbn: document.querySelector("#bookIsbn").value.trim(),
    price: Number(document.querySelector("#bookPrice").value),
    stock: Number(document.querySelector("#bookStock").value),
  };

  state.books.push(book);
  saveState();
  form.reset();
  els.adminMessage.textContent = "Book added to catalog.";
  renderAll();
});

els.adminBooks.addEventListener("click", (event) => {
  const button = event.target.closest("[data-delete-book]");
  if (!button) return;
  const bookId = Number(button.dataset.deleteBook);
  state.books = state.books.filter((book) => book.id !== bookId);
  state.cart = state.cart.filter((item) => item.bookId !== bookId);
  saveState();
  renderAll();
});

showAppForCurrentUser();
