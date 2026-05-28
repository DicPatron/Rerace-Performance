const DEFAULT_PRODUCT = {
  id: "mtb-mass-damper",
  name: "Rerace MTB Mass Damper",
  price: 199,
  image: "assets/mtb-damper-side.png",
  status: "In stock",
  featuredPlatform: "MTB",
};

const PRICE_MATRIX = {
  "Carbon fiber": {
    "Non-adjustable": 199,
    Adjustable: 299,
  },
  Aluminum: {
    "Non-adjustable": 149,
    Adjustable: 249,
  },
};

const PRODUCT = {
  ...DEFAULT_PRODUCT,
  ...JSON.parse(localStorage.getItem("rerace-product") || "{}"),
};

const cart = JSON.parse(localStorage.getItem("rerace-cart") || "[]");

const cartCount = document.querySelector("#cartCount");
const cartItems = document.querySelector("#cartItems");
const cartSubtotal = document.querySelector("#cartSubtotal");
const cartDrawer = document.querySelector(".cart-drawer");
const orderMessage = document.querySelector("#orderMessage");
const adminMessage = document.querySelector("#adminMessage");

function currency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function persistCart() {
  localStorage.setItem("rerace-cart", JSON.stringify(cart));
}

function renderCart() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  cartCount.textContent = totalItems;
  cartSubtotal.textContent = currency(subtotal);

  if (!cart.length) {
    cartItems.innerHTML = '<p class="product-copy">Your cart is ready for a tuned build.</p>';
    return;
  }

  cartItems.innerHTML = cart
    .map(
      (item, index) => `
        <article class="cart-item">
          <img src="${item.image}" alt="">
          <div>
            <h3>${item.name}</h3>
            <p>${item.category} / ${item.material} / ${item.mount}</p>
            <p>${item.finish}</p>
            <p>${item.quantity} x ${currency(item.price)}</p>
          </div>
          <button class="cart-remove" type="button" data-index="${index}" aria-label="Remove item">Remove</button>
        </article>
      `
    )
    .join("");
}

function renderProduct() {
  document.querySelectorAll("[data-product-name]").forEach((node) => {
    node.textContent = PRODUCT.name;
  });
  renderConfiguredPrice();
  document.querySelector("[name='adminName']").value = PRODUCT.name;
  document.querySelector("[name='adminPrice']").value = PRODUCT.price;
  document.querySelector("[name='adminStatus']").value = PRODUCT.status;
  document.querySelector("[name='adminPlatform']").value = PRODUCT.featuredPlatform;
}

function getProductConfig() {
  const form = document.querySelector("#productForm");
  const formData = new FormData(form);
  const material = formData.get("material");
  const category = formData.get("category");

  return {
    category,
    material,
    mount: formData.get("mount"),
    finish: formData.get("finish"),
    price: PRICE_MATRIX[material][category],
  };
}

function renderConfiguredPrice() {
  const config = getProductConfig();
  document.querySelector("#productPrice").textContent = currency(config.price);
}

function openCart() {
  document.body.classList.add("cart-open");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  document.body.classList.remove("cart-open");
  cartDrawer.setAttribute("aria-hidden", "true");
}

document.querySelectorAll(".thumb").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".gallery-main").src = button.dataset.image;
    document.querySelectorAll(".thumb").forEach((thumb) => thumb.classList.remove("active"));
    button.classList.add("active");
  });
});

document.querySelector("#productForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const quantity = Number(form.get("quantity"));
  const config = getProductConfig();

  cart.push({
    ...PRODUCT,
    price: config.price,
    category: config.category,
    material: config.material,
    mount: config.mount,
    finish: config.finish,
    quantity,
  });

  persistCart();
  renderCart();
  openCart();
});

document.querySelector("#productForm").addEventListener("change", renderConfiguredPrice);

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest(".cart-remove");
  if (!button) return;
  cart.splice(Number(button.dataset.index), 1);
  persistCart();
  renderCart();
});

document.querySelector(".cart-toggle").addEventListener("click", openCart);
document.querySelector(".cart-close").addEventListener("click", closeCart);
document.querySelector(".scrim").addEventListener("click", closeCart);

document.querySelector(".cart-footer .button").addEventListener("click", closeCart);

document.querySelector("#checkoutForm").addEventListener("submit", (event) => {
  event.preventDefault();

  if (!cart.length) {
    orderMessage.textContent = "Please add a Mass Damper system to your cart first.";
    return;
  }

  const orderId = `RER-${Date.now().toString().slice(-6)}`;
  orderMessage.textContent = `Order ${orderId} created. Payment gateway connection is ready for backend integration.`;
  cart.length = 0;
  persistCart();
  renderCart();
  event.currentTarget.reset();
});

document.querySelector("#adminForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);

  PRODUCT.name = form.get("adminName");
  PRODUCT.price = Number(form.get("adminPrice"));
  PRODUCT.status = form.get("adminStatus");
  PRODUCT.featuredPlatform = form.get("adminPlatform");

  localStorage.setItem("rerace-product", JSON.stringify(PRODUCT));
  renderProduct();
  adminMessage.textContent = "Product updated locally. Connect this to a secure backend for production.";
});

renderProduct();
renderCart();
