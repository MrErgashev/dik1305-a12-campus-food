export function createShop(rules) {
  const menu = [
    { id: 'burger', name: 'Campus Burger', price: rules.burgerPrice, category: 'main', limit: 6 },
    { id: 'chicken', name: 'Chicken Burger', price: 27000, category: 'main', limit: 6 },
    { id: 'pizza', name: 'Campus Pizza', price: rules.pizzaPrice, category: 'main', limit: rules.pizzaLimit },
    { id: 'fries', name: 'Fri kartoshka', price: 15000, category: 'side', limit: 8 },
    { id: 'cola', name: 'Cola', price: 10000, category: 'drink', limit: 9 },
  ];
  const quantities = new Map();
  const history = [];
  let orderNo = 0;
  let promoUses = 0;
  let delivery = 'pickup';
  const reset = () => { quantities.clear(); history.length = 0; orderNo = promoUses = 0; delivery = 'pickup'; };
  const search = (input, category) => {
    const query = rules.trimSearch ? input.trim() : input;
    const normalize = value => rules.ignoreSearchCase ? value.toLowerCase() : value;
    return menu.filter(item => (category === 'all' || item.category === (category === 'drink' ? rules.drinkCategory : category)) && normalize(item.name).includes(normalize(query)));
  };
  const change = (id, action) => {
    const item = menu.find(item => item.id === id);
    const count = quantities.get(id) ?? 0;
    if (action === 'remove' && rules.removeItem) quantities.delete(id);
    if (action === 'add' || action === 'increase') quantities.set(id, Math.min(item.limit, count ? count + 1 : rules.startQuantity));
    if (action === 'decrease' && rules.canDecrease && count > 1) quantities.set(id, count - 1);
    if (!quantities.size) promoUses = 0;
  };
  const cart = () => menu.filter(item => quantities.has(item.id)).map(item => ({...item, quantity: quantities.get(item.id)}));
  const subtotal = () => cart().reduce((sum, item) => sum + item.price * (rules.countQuantityInTotal ? item.quantity : 1), 0);
  const fee = () => delivery === 'delivery' ? rules.deliveryFee : rules.pickupFee;
  const total = () => Math.round(subtotal() * (1 - promoUses * rules.discountPercent / 100)) + (quantities.size ? fee() : 0);
  function promo(code) {
    if (!quantities.size) return 'Avval taom qo‘shing';
    if (code.trim().toUpperCase() !== rules.acceptedPromo) return 'Promo kod qabul qilinmadi';
    if (promoUses === rules.maxPromoUses) return 'Promo kod avval qo‘llangan';
    promoUses++;
    return 'Promo kod qabul qilindi';
  }
  function order() {
    if (!quantities.size && !rules.allowEmptyOrder) return 'Savatcha bo‘sh';
    const saved = { number: ++orderNo, status: rules.confirmedStatus, total: total() };
    for (let index = 0; index < rules.receiptCopies; index++) history.push(saved);
    if (rules.clearAfterOrder) quantities.clear();
    promoUses = 0;
    return saved.status;
  }
  return { search, change, cart, promo, order, fee, total, reset,
    setDelivery: type => { delivery = type; },
    orders: () => rules.newestFirst ? [...history].reverse() : [...history],
  };
}
