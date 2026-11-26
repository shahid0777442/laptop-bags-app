// Business logic (kept separate from HTTP so it is easy to test).
const { products } = require('./products');

const MAX_QTY = 10;

function listProducts({ type, search } = {}) {
  const term = (search || '').trim().toLowerCase();
  return products.filter(
    (p) =>
      (!type || p.type === type) &&
      (!term || `${p.name} ${p.description}`.toLowerCase().includes(term))
  );
}

function createOrder(input) {
  const { name, phone, address, items } = input || {};
  const text = (v) => typeof v === 'string' && v.trim().length > 0;

  if (!text(name) || !text(address)) throw new Error('Name and address are required');
  if (!text(phone) || !/^\+?[0-9\- ]{7,15}$/.test(phone.trim())) throw new Error('A valid phone number is required');
  if (!Array.isArray(items) || items.length === 0) throw new Error('Cart is empty');

  // Prices always come from the server, never from the browser.
  const lines = items.map((item) => {
    const product = products.find((p) => p.id === item?.id);
    if (!product) throw new Error('Unknown product');
    if (!Number.isInteger(item.qty) || item.qty < 1 || item.qty > MAX_QTY) {
      throw new Error(`Quantity must be between 1 and ${MAX_QTY}`);
    }
    return { id: product.id, name: product.name, qty: item.qty, subtotal: product.price * item.qty };
  });

  return {
    orderId: `ORD-${Date.now().toString(36).toUpperCase()}`,
    lines,
    total: lines.reduce((sum, l) => sum + l.subtotal, 0)
  };
}

module.exports = { listProducts, createOrder };
