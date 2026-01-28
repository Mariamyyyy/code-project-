import { getCart, deleteCartItem } from './api.js';

const list = document.getElementById('cartList');
const totalEl = document.getElementById('total');

const user = JSON.parse(localStorage.getItem('user'));
if (!user) location.href = 'register.html';

loadCart();

async function loadCart() {
  const cart = await getCart(user.id);
  list.innerHTML = '';
  let total = 0;

  cart.forEach(i => {
    total += i.Price * i.qty;

    const li = document.createElement('li');
    li.innerHTML = `
      ${i.Tittle} - $${i.Price}
      <button onclick="remove('${i.id}')">❌</button>
    `;
    list.appendChild(li);
  });

  totalEl.textContent = 'Total: $' + total;
}

window.remove = async id => {
  await deleteCartItem(id);
  loadCart();
};
