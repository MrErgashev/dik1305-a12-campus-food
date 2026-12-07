import { createShop } from './shop.mjs';

const el = id => document.getElementById(id);
const money = amount => `${new Intl.NumberFormat('uz-UZ').format(amount)} so‘m`;
async function json(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error('Fayl ochilmadi');
  return response.json();
}
function node(tag, text, css) {
  const element = document.createElement(tag);
  element.textContent = text;
  if (css) element.className = css;
  return element;
}
function button(text, action, label = text) {
  const control = node('button', text);
  control.type = 'button';
  control.setAttribute('aria-label', label);
  control.addEventListener('click', action);
  return control;
}
function line(title, subtitle, controls) {
  const section = node('div', '', 'row');
  const copy = node('div', '');
  copy.append(node('strong', title), node('span', subtitle));
  section.append(copy);
  if (controls.length) {
    const actions = node('div', '');
    actions.append(...controls);
    section.append(actions);
  }
  return section;
}

try {
  const [rules, task] = await Promise.all([json('/rules.json'), json('/task.json')]);
  const shop = createShop(rules);
  el('variant').textContent = task.id;
  el('task-title').textContent = task.title;
  el('step').textContent = task.step;
  el('expected').textContent = `Kutilgan natija — ${task.expect}`;
  function draw() {
    const menu = shop.search(el('search').value, el('category').value);
    el('menu').replaceChildren(...(menu.length ? menu.map(item => line(item.name, money(item.price), [button('Qo‘shish', () => change(item.id, 'add'), `${item.name} — qo‘shish`)])) : [node('p', 'Hech narsa topilmadi')]));
    const cart = shop.cart();
    el('cart').replaceChildren(...(cart.length ? cart.map(item => line(item.name, `${item.quantity} ta · ${money(item.price)}`, [
      button('−', () => change(item.id, 'decrease'), `${item.name} — kamaytirish`),
      button('+', () => change(item.id, 'increase'), `${item.name} — oshirish`),
      button('O‘chirish', () => change(item.id, 'remove'), `${item.name} — o‘chirish`),
    ])) : [node('p', 'Savatcha bo‘sh')]));
    el('fee').textContent = money(shop.fee());
    el('total').textContent = money(shop.total());
    const orders = shop.orders();
    el('orders').replaceChildren(...(orders.length ? orders.map(order => line(`№${order.number}`, `${order.status} · ${money(order.total)}`, [])) : [node('p', 'Buyurtma yo‘q')]));
  }
  function change(id, action) {
    shop.change(id, action);
    el('message').textContent = '';
    draw();
  }
  el('search').addEventListener('input', draw);
  el('category').addEventListener('change', draw);
  el('delivery').addEventListener('change', () => { shop.setDelivery(el('delivery').value); draw(); });
  el('promo-form').addEventListener('submit', event => { event.preventDefault(); el('message').textContent = shop.promo(el('promo').value); draw(); });
  el('order').addEventListener('click', () => { el('message').textContent = shop.order(); draw(); });
  el('reset').addEventListener('click', () => {
    shop.reset();
    el('category').value = 'all'; el('search').value = ''; el('promo').value = '';
    el('delivery').value = 'pickup'; el('message').textContent = '';
    draw();
  });
  draw();
} catch {
  el('task-title').textContent = 'Variant fayllari yuklanmadi';
  el('step').textContent = 'GitHub yo‘riqnomasidagi review branch’ini oching, npm run dev ni ishga tushiring va sahifani qayta yuklang.';
}
