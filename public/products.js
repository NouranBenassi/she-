const api = 'http://localhost:3000/products';
const tableBody = document.getElementById('productTableBody');
const form = document.getElementById('productForm');

async function fetchProducts() {
  const res = await fetch(api);
  const products = await res.json();
  tableBody.innerHTML = '';
  products.forEach((p) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${p.id}</td>
      <td>${p.name}</td>
      <td>${p.description}</td>
      <td>${p.price}</td>
      <td>${p.stock}</td>
      <td>
        <button onclick="deleteProduct(${p.id})">Delete</button>
      </td>
    `;
    tableBody.appendChild(row);
  });
}
function showCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    document.getElementById("cart-count").innerText = cart.length;
  }
  
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('name').value;
  const description = document.getElementById('description').value;
  const price = document.getElementById('price').value;
  const stock = document.getElementById('stock').value;

  await fetch(api, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, description, price, quantity: stock })
  });
  document.querySelectorAll('.add-to-cart').forEach(button => {
    button.addEventListener('click', () => {
        alert('Product added to cart!');
    });
});
function addToCart(productId) {
    // You can store in localStorage, or send to backend
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const existing = cart.find(item => item.id === productId);
  
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ id: productId, quantity: 1 });
    }
  
    localStorage.setItem('cart', JSON.stringify(cart));
    alert("Product added to cart!");
  }
button.addEventListener('click', () => addToCart(product.id));
function addToCart(productId, price) {
    const clientId = 1; // static for now, change as needed
    const quantity = 1; // or get from a form/input
    const totalPrice = price * quantity;
  
    fetch('http://localhost:3000/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: clientId,
        product_id: productId,
        quantity: quantity,
        total_price: totalPrice
      })
    })
    .then(res => res.json())
    .then(data => {
      alert('Product added to orders!');
      console.log(data);
    })
    .catch(err => console.error('Order failed', err));
  }
  


  form.reset();
  fetchProducts();
});

async function deleteProduct(id) {
  await fetch(`${api}/${id}`, {
    method: 'DELETE'
  });
  fetchProducts();
}

// Initial fetch
fetchProducts();
