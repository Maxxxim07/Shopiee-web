const products = [
  { id: 1, name: "Разделочная доска", description: "Натуральный бамбук", price: 1290, image: "doska", category: "Инвентарь" },
  { id: 2, name: "Заварочный чайник", description: "Керамика, 1 л", price: 2450, image: "pot", category: "Посуда" },
  { id: 3, name: "Кухонные полотенца", description: "100% хлопок, 4 шт.", price: 590, image: "towels", category: "Текстиль" }
];

const catalog = document.querySelector("#products-container");
const favoritesBtn = document.querySelector("#favorites");
const filters = document.querySelectorAll(".filters button");
const cartModal = document.querySelector("#cart-modal");
const checkoutBtn = document.querySelector("#checkout-btn");
const notice = document.querySelector("#notice");
const favorites = new Set();
const cart = new Map();
const rubles = value => value.toLocaleString("ru-RU") + " ₽";
let timer;

function notify(message) {
  clearTimeout(timer);
  notice.textContent = message;
  timer = setTimeout(() => { notice.textContent = ""; }, 2200);
}

function renderCatalog() {
  const savedOnly = favoritesBtn.getAttribute("aria-pressed") === "true";
  const category = document.querySelector('.filters [aria-pressed="true"]')?.textContent;
  document.querySelector("h1").textContent = savedOnly ? "Избранное" : "Всё для кухни";
  catalog.replaceChildren();
  for (const product of products) {
    if (savedOnly ? !favorites.has(product.id) : category !== "Все товары" && category !== product.category) continue;
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div class="photo" data-id="${product.id}">
        <picture>
          <source srcset="media/${product.image}.webp" type="image/webp">
          <img src="media/${product.image}.jpg" alt="${product.name}">
        </picture>
        <button class="favorite" aria-label="В избранное — ${product.name}" aria-pressed="${favorites.has(product.id)}">
          <svg aria-hidden="true"><use href="#heart"/></svg>
        </button>
      </div>
      <h3>${product.name}</h3>
      <p>${product.description}</p>
      <div class="purchase">
        <strong class="price">${rubles(product.price)}</strong>
        <button class="primary add">В корзину</button>
      </div>`;
    card.querySelector(".favorite").onclick = event => {
      if (favorites.has(product.id)) favorites.delete(product.id);
      else favorites.add(product.id);
      event.currentTarget.setAttribute("aria-pressed", favorites.has(product.id));
      if (savedOnly) renderCatalog();
    };
    card.querySelector(".add").onclick = () => {
      changeQuantity(product, 1);
      notify("В корзине · " + product.name);
    };
    catalog.append(card);
  }
  document.querySelector("#empty").hidden = catalog.childElementCount > 0;
}

function selectCategory(selected) {
  filters.forEach(button => button.setAttribute("aria-pressed", button === selected));
  favoritesBtn.setAttribute("aria-pressed", !selected);
  renderCatalog();
}

filters.forEach(button => { button.onclick = () => selectCategory(button); });
favoritesBtn.onclick = () => {
  selectCategory(favoritesBtn.getAttribute("aria-pressed") === "true" ? filters[0] : null);
};
document.querySelectorAll('a[href="#catalog"]').forEach(link => {
  link.onclick = () => selectCategory(filters[0]);
});

// Количество хранится отдельно для каждого товара. При нуле товар удаляется.
function changeQuantity(product, delta) {
  const quantity = (cart.get(product) || 0) + delta;
  if (quantity > 0) cart.set(product, quantity);
  else cart.delete(product);
  renderCart();
}

function renderCart() {
  const items = document.querySelector("#cart-items");
  items.textContent = cart.size ? "" : "Корзина пуста";
  let total = 0;
  let count = 0;
  for (const [product, quantity] of cart) {
    total += product.price * quantity;
    count += quantity;
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <div>${product.name}<br><strong>${rubles(product.price * quantity)}</strong></div>
      <div class="quantity">
        <button aria-label="Уменьшить — ${product.name}">−</button>
        ${quantity}
        <button aria-label="Увеличить — ${product.name}">+</button>
      </div>`;
    const [minus, plus] = row.querySelectorAll("button");
    minus.onclick = () => changeQuantity(product, -1);
    plus.onclick = () => changeQuantity(product, 1);
    items.append(row);
  }
  document.querySelector("#cart-count").textContent = count;
  document.querySelector("#total-price").textContent = rubles(total);
  checkoutBtn.disabled = cart.size === 0;
}

document.querySelector("#cart-btn").onclick = () => cartModal.showModal();
document.querySelector(".close").onclick = () => cartModal.close();
cartModal.onclick = event => {
  if (event.target !== cartModal) return;
  const box = cartModal.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) cartModal.close();
};
checkoutBtn.onclick = () => {
  cart.clear();
  renderCart();
  cartModal.close();
  notify("Учебный заказ оформлен");
};

renderCatalog();
renderCart();
