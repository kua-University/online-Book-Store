const API_BASE = "/api";

const state = {
  user: null,
  token: null,
  books: [],
  cart: [],
  orders: [],
  activeView: "catalog",
};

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

async function api(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || "Request failed");
  }

  return payload;
}

function money(value) {
  return `${new Intl.NumberFormat("en-US").format(value)} Birr`;
}

function showMessage(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle("error", isError);
}

function requireAdmin() {
  return state.user?.role === "admin";
}

async function bootstrap() {
  await loadCatalog();
  renderAuthState();
}

async function loadCatalog() {
  const query = els.searchInput.value.trim();
  const category = els.categoryFilter.value || "all";
  const params = new URLSearchParams();

  if (query) params.set("q", query);
  if (category !== "all") params.set("category", category);

  const payload = await api(`/books${params.toString() ? `?${params}` : ""}`);
  state.books = payload.books;
  renderCategories(payload.categories);
  renderBooks();
}

async function loadCart() {
  const payload = await api("/cart");
  state.cart = payload.cart;
  renderCart();
}

async function loadOrders() {
  const payload = await api("/orders");
  state.orders = payload.orders;
  renderOrders();
}

function renderAuthState() {
  const isLoggedIn = Boolean(state.user);

  els.authView.classList.toggle("hidden", isLoggedIn);
  els.appView.classList.toggle("hidden", !isLoggedIn);
  els.logoutBtn.classList.toggle("hidden", !isLoggedIn);
  els.adminOnly.forEach((element) => {
    element.classList.toggle("hidden", !requireAdmin());
  });

  if (isLoggedIn) {
    showView("catalog");
    loadCart();
    loadOrders();
  }
}

function showView(viewName) {
  state.activeView = viewName;

  Object.entries(els.views).forEach(([name, element]) => {
    element.classList.toggle("hidden", name !== viewName);
  });

  els.navButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.view === viewName);
  });

  showMessage(els.orderMessage, "");
  if (viewName === "orders") loadOrders();
  if (viewName === "admin") renderAdminBooks();
}

function renderCategories(categories = []) {
  const current = els.categoryFilter.value || "all";
  els.categoryFilter.innerHTML = [
    '<option value="all">All categories</option>',
    ...categories.map((category) => `<option value="${category}">${category}</option>`),
  ].join("");
  els.categoryFilter.value = categories.includes(current) ? current : "all";
}

function renderBooks() {
  if (!state.books.length) {
    els.booksGrid.innerHTML =
      '<div class="panel empty-state"><h3>No books found</h3><p class="message">Try another keyword or category.</p></div>';
    return;
  }

  els.booksGrid.innerHTML = state.books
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
            <button class="primary-btn" data-add-book="${book.id}" ${book.stock === 0 || !state.user ? "disabled" : ""}>Add</button>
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

  const total = state.cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  els.cartItems.innerHTML = state.cart
    .map(
      (item) => `
        <div class="cart-row">
          <div>
            <strong>${item.title}</strong>
            <div class="message">${money(item.unitPrice)} each - ${item.stock} in stock</div>
          </div>
          <div class="qty-controls">
            <button data-change-qty="${item.bookId}" data-delta="-1" aria-label="Decrease quantity">-</button>
            <strong>${item.quantity}</strong>
            <button data-change-qty="${item.bookId}" data-delta="1" aria-label="Increase quantity">+</button>
          </div>
        </div>
      `
    )
    .join("");

  els.cartTotal.textContent = money(total);
  els.placeOrderBtn.disabled = false;
}

function renderOrders() {
  if (!state.orders.length) {
    els.ordersList.innerHTML =
      '<div class="panel empty-state"><h3>No orders yet</h3><p class="message">Orders appear here after checkout.</p></div>';
    return;
  }

  els.ordersList.innerHTML = state.orders
    .map(
      (order) => `
        <article class="panel order-card">
          <div>
            <strong>Order #${order.id}</strong>
            <p class="message">${new Date(order.createdAt).toLocaleString()} - ${order.status} - ${money(order.total)}</p>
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
  if (!requireAdmin()) return;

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

els.loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  showMessage(els.loginMessage, "Signing in...");

  try {
    const payload = await api("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: els.email.value.trim().toLowerCase(),
        password: els.password.value,
      }),
    });

    state.user = payload.user;
    state.token = payload.token;
    showMessage(els.loginMessage, "");
    renderAuthState();
  } catch (error) {
    showMessage(els.loginMessage, error.message, true);
  }
});

els.logoutBtn.addEventListener("click", () => {
  state.user = null;
  state.token = null;
  state.cart = [];
  state.orders = [];
  renderAuthState();
});

els.navButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.view === "admin" && !requireAdmin()) return;
    showView(button.dataset.view);
  });
});

els.searchInput.addEventListener("input", loadCatalog);
els.categoryFilter.addEventListener("change", loadCatalog);

els.booksGrid.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-add-book]");
  if (!button) return;

  try {
    const payload = await api("/cart/items", {
      method: "POST",
      body: JSON.stringify({ bookId: Number(button.dataset.addBook), quantity: 1 }),
    });
    state.cart = payload.cart;
    renderCart();
  } catch (error) {
    showMessage(els.orderMessage, error.message, true);
  }
});

els.cartItems.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-change-qty]");
  if (!button) return;

  const existing = state.cart.find((item) => item.bookId === Number(button.dataset.changeQty));
  if (!existing) return;

  const nextQuantity = existing.quantity + Number(button.dataset.delta);
  const payload = await api(`/cart/items/${existing.bookId}`, {
    method: "PATCH",
    body: JSON.stringify({ quantity: nextQuantity }),
  });
  state.cart = payload.cart;
  renderCart();
});

els.clearCartBtn.addEventListener("click", async () => {
  const payload = await api("/cart", { method: "DELETE" });
  state.cart = payload.cart;
  renderCart();
});

els.placeOrderBtn.addEventListener("click", async () => {
  try {
    const payload = await api("/orders", { method: "POST" });
    state.cart = [];
    state.orders = payload.orders;
    showMessage(els.orderMessage, `Order #${payload.order.id} confirmed.`);
    await loadCatalog();
    renderCart();
    renderOrders();
  } catch (error) {
    showMessage(els.orderMessage, error.message, true);
  }
});

els.bookForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  try {
    await api("/books", {
      method: "POST",
      body: JSON.stringify({
        title: document.querySelector("#bookTitle").value.trim(),
        author: document.querySelector("#bookAuthor").value.trim(),
        category: document.querySelector("#bookCategory").value.trim(),
        isbn: document.querySelector("#bookIsbn").value.trim(),
        price: Number(document.querySelector("#bookPrice").value),
        stock: Number(document.querySelector("#bookStock").value),
      }),
    });
    event.currentTarget.reset();
    showMessage(els.adminMessage, "Book added to catalog.");
    await loadCatalog();
    renderAdminBooks();
  } catch (error) {
    showMessage(els.adminMessage, error.message, true);
  }
});

els.adminBooks.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-delete-book]");
  if (!button) return;

  await api(`/books/${button.dataset.deleteBook}`, { method: "DELETE" });
  await loadCatalog();
  await loadCart();
  renderAdminBooks();
});

bootstrap().catch((error) => {
  els.booksGrid.innerHTML = `<div class="panel empty-state"><h3>API unavailable</h3><p class="message">${error.message}</p></div>`;
});
