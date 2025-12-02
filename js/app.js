
document.addEventListener("DOMContentLoaded", () => {
  initYear();
  initNav();
  initChatbot();
  initCartButtons();
  initCheckout();
  initContactForm();
});

function initYear() {
  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
}

function initNav() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".main-nav");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    nav.classList.toggle("open");
  });
}

/* Cart helpers */
function getCart() {
  try {
    const raw = localStorage.getItem("dakshinCart");
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem("dakshinCart", JSON.stringify(cart));
}

function addItemToCart(name, price) {
  let cart = getCart();
  const idx = cart.findIndex((i) => i.name === name);
  if (idx >= 0) {
    cart[idx].qty += 1;
  } else {
    cart.push({ name, price: Number(price), qty: 1 });
  }
  saveCart(cart);
  alert(name + " added to cart.");
}

function updateCartItem(name, delta) {
  let cart = getCart();
  const idx = cart.findIndex((i) => i.name === name);
  if (idx >= 0) {
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
  }
  saveCart(cart);
  renderCart();
}

function renderCart() {
  const container = document.getElementById("cartItems");
  const emptyMsg = document.getElementById("emptyCartMessage");
  const itemsTotalEl = document.getElementById("itemsTotal");
  const grandTotalEl = document.getElementById("grandTotal");
  const deliveryFeeEl = document.getElementById("deliveryFee");

  if (!container) return;

  const cart = getCart();
  container.innerHTML = "";

  if (cart.length === 0) {
    if (emptyMsg) emptyMsg.style.display = "block";
    if (itemsTotalEl) itemsTotalEl.textContent = "0";
    if (grandTotalEl && deliveryFeeEl) {
      grandTotalEl.textContent = "0";
      deliveryFeeEl.textContent = "30";
    }
    return;
  } else if (emptyMsg) {
    emptyMsg.style.display = "none";
  }

  let itemsTotal = 0;

  cart.forEach((item) => {
    const row = document.createElement("div");
    row.className = "cart-item";
    const left = document.createElement("div");
    left.innerHTML = `<div class="cart-title">${item.name}</div>
      <div class="cart-meta">₹${item.price} × ${item.qty}</div>`;
    const right = document.createElement("div");
    right.className = "cart-actions";
    right.innerHTML = `
      <button type="button" aria-label="Decrease">-</button>
      <span>${item.qty}</span>
      <button type="button" aria-label="Increase">+</button>
    `;
    const [minusBtn, , plusBtn] = right.querySelectorAll("button, span");
    minusBtn.addEventListener("click", () => updateCartItem(item.name, -1));
    plusBtn.addEventListener("click", () => updateCartItem(item.name, 1));

    row.appendChild(left);
    row.appendChild(right);
    container.appendChild(row);

    itemsTotal += item.price * item.qty;
  });

  if (itemsTotalEl) itemsTotalEl.textContent = itemsTotal.toString();
  if (deliveryFeeEl && grandTotalEl) {
    const delivery = cart.length > 0 ? 30 : 0;
    deliveryFeeEl.textContent = delivery.toString();
    grandTotalEl.textContent = (itemsTotal + delivery).toString();
  }
}

function initCartButtons() {
  const buttons = document.querySelectorAll(".add-to-cart");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.getAttribute("data-name");
      const price = btn.getAttribute("data-price");
      if (!name || !price) return;
      addItemToCart(name, price);
    });
  });

  if (document.body.dataset.page === "order") {
    renderCart();
  }
}

function initCheckout() {
  if (document.body.dataset.page !== "order") return;
  const form = document.getElementById("checkoutForm");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const cart = getCart();
    if (cart.length === 0) {
      alert("Your cart is empty. Please add at least one item from the menu.");
      return;
    }
    const name = document.getElementById("custName").value.trim();
    const phone = document.getElementById("custPhone").value.trim();
    const address = document.getElementById("custAddress").value.trim();
    const payment = form.querySelector("input[name='payment']:checked");

    if (!name || !phone || !address || !payment) {
      alert("Please fill all required fields and select a payment method.");
      return;
    }

    alert(
      "Payment simulated successfully!\n\nThank you " +
        name +
        ". Your Dakshin Spice House order is recorded in this demo. In production, this would be sent to the restaurant & payment gateway."
    );
    localStorage.removeItem("dakshinCart");
    form.reset();
    renderCart();
  });
}

/* Chatbot */
function initChatbot() {
  const root = document.getElementById("chatbot-root");
  if (!root) return;

  const toggle = document.createElement("button");
  toggle.className = "chatbot-toggle";
  toggle.textContent = "🍽";
  root.appendChild(toggle);

  const win = document.createElement("div");
  win.className = "chatbot-window";
  win.style.display = "none";
  win.innerHTML = `
    <div class="chatbot-header">
      <span>Dakshin Assistant</span>
      <small style="font-size:0.7rem;">Time · Dish · Suggestion</small>
    </div>
    <div class="chatbot-body" id="chatBody"></div>
    <div class="chatbot-input">
      <input type="text" id="chatInput" placeholder="Type: breakfast, lunch, dinner, dosa, parotta, catering..." />
      <button id="chatSend">Send</button>
    </div>
  `;
  root.appendChild(win);

  const body = win.querySelector("#chatBody");
  const input = win.querySelector("#chatInput");
  const send = win.querySelector("#chatSend");

  function addMessage(text, type) {
    const msg = document.createElement("div");
    msg.className = "chat-msg " + type;
    msg.textContent = text;
    body.appendChild(msg);
    body.scrollTop = body.scrollHeight;
  }

  addMessage(
    "Vanakkam! I’m the Dakshin Assistant. Tell me your mood – breakfast, lunch, dinner, tiffin, catering or coffee – and I’ll suggest where to order from.",
    "bot"
  );

  toggle.addEventListener("click", () => {
    win.style.display = win.style.display === "none" ? "flex" : "none";
  });

  function handleSend() {
    const text = input.value.trim();
    if (!text) return;
    addMessage(text, "user");
    input.value = "";
    respondToUser(text, addMessage);
  }

  send.addEventListener("click", handleSend);
  input.addEventListener("keyup", (e) => {
    if (e.key === "Enter") handleSend();
  });
}

function respondToUser(text, addMessage) {
  const t = text.toLowerCase();

  if (t.includes("breakfast") || t.includes("tiffin") || t.includes("idli") || t.includes("dosa")) {
    addMessage(
      "For breakfast & tiffin, open the ‘Menu’ page and scroll to Breakfast. You can add idli, dosa and pongal directly to cart.",
      "bot"
    );
  } else if (t.includes("lunch") || t.includes("meals") || t.includes("biryani")) {
    addMessage(
      "For lunch, see the Lunch section in the Menu – veg meals, biryani and curd rice combos. Then go to Order Online to checkout.",
      "bot"
    );
  } else if (t.includes("dinner") || t.includes("parotta") || t.includes("night")) {
    addMessage(
      "For dinner cravings, try ghee roast, kal dosa, parotta and kothu parotta in the Dinner section on the Menu page.",
      "bot"
    );
  } else if (t.includes("cater") || t.includes("party") || t.includes("function") || t.includes("bulk")) {
    addMessage(
      "For functions and bulk orders, check the Catering page – it lists breakfast, meals and snack box packages. Use Contact to share event details.",
      "bot"
    );
  } else if (t.includes("coffee") || t.includes("snack") || t.includes("evening")) {
    addMessage(
      "For snacks and coffee-time items, mix Breakfast and Dinner sections in the Menu – mini tiffin + bajji/bonda would be perfect.",
      "bot"
    );
  } else if (t.includes("order") || t.includes("checkout") || t.includes("payment")) {
    addMessage(
      "Use the Order Online page to review your cart, fill delivery details and pick a payment mode. This demo simulates payment – no real charge is made.",
      "bot"
    );
  } else {
    addMessage(
      "Start with Menu → add your favourites to cart → Order Online to checkout. If it’s for an event, jump to Catering + Contact.",
      "bot"
    );
  }
}

/* Contact form */
function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    alert(
      "Thank you for reaching out! In a production app, this message would be sent to the Dakshin Spice House team. This demo only shows this confirmation."
    );
    form.reset();
  });
}
