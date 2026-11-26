const cart = new Map(); // id -> { product, qty }
const $ = (id) => document.getElementById(id);
const rupees = (n) => `Rs ${n.toLocaleString('en-PK')}`;

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

async function loadProducts() {
  const params = new URLSearchParams({ search: $('search').value, type: $('type').value });
  const list = await (await fetch(`/api/products?${params}`)).json();

  $('products').replaceChildren(...list.map((p) => {
    const card = el('article', '', 'card');
    const art = el('div', '', 'art');
    const bag = el('div', '', 'bag');
    bag.style.background = p.color;
    bag.style.borderColor = p.color;
    art.append(bag);

    const button = el('button', 'Add to cart');
    button.onclick = () => {
      const line = cart.get(p.id) || { product: p, qty: 0 };
      line.qty = Math.min(line.qty + 1, 10);
      cart.set(p.id, line);
      renderCart();
    };

    card.append(art, el('h3', p.name), el('p', p.description),
      el('p', `Fits up to ${p.size}" laptops`), el('p', rupees(p.price), 'price'), button);
    return card;
  }));

  if (list.length === 0) $('products').append(el('p', 'No bags found.'));
}

function renderCart() {
  let total = 0;
  $('cart').replaceChildren(...[...cart.values()].map(({ product, qty }) => {
    total += product.price * qty;
    const li = el('li');
    const remove = el('button', '×');
    remove.setAttribute('aria-label', `Remove ${product.name}`);
    remove.onclick = () => { cart.delete(product.id); renderCart(); };
    li.append(el('span', `${product.name} × ${qty}`), el('span', rupees(product.price * qty)), remove);
    return li;
  }));
  $('total').textContent = rupees(total);
}

$('order').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.target;
  const body = {
    ...Object.fromEntries(new FormData(form)),
    items: [...cart.values()].map(({ product, qty }) => ({ id: product.id, qty }))
  };
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const data = await res.json();
  if (!res.ok) {
    $('message').textContent = data.error;
    return;
  }
  $('message').textContent = `Order ${data.orderId} placed. Total ${rupees(data.total)}.`;
  cart.clear();
  form.reset();
  renderCart();
});

$('search').addEventListener('input', loadProducts);
$('type').addEventListener('change', loadProducts);
loadProducts();
