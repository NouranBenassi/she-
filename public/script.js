const API = 'http://localhost:3000/products';

document.getElementById('productForm').addEventListener('submit', async function (e) {
  e.preventDefault();

  const name = document.getElementById('name').value;
  const description = document.getElementById('description').value;
  const price = document.getElementById('price').value;
  const stock = document.getElementById('stock').value;

  await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, description, price, stock })
  });

  this.reset();
  loadProducts();
});

async function loadProducts() {
  const res = await fetch(API);
  const products = await res.json();

  const tbody = document.getElementById('productTableBody');
  tbody.innerHTML = '';

  products.forEach(p => {
    tbody.innerHTML += `
      <tr>
        <td>${p.id}</td>
        <td>${p.name}</td>
        <td>${p.description}</td>
        <td>$${p.price}</td>
        <td>${p.stock}</td>
        <td>
          <button class="btn btn-danger btn-sm" onclick="deleteProduct(${p.id})">Delete</button>
        </td>
      </tr>
    `;
  });
}

async function deleteProduct(id) {
  await fetch(`${API}/${id}`, { method: 'DELETE' });
  loadProducts();
}

document.getElementById('searchInput').addEventListener('input', async function () {
  const query = this.value.trim();
  const res = await fetch(`${API}/search?q=${query}`);
  const products = await res.json();

  const tbody = document.getElementById('productTableBody');
  tbody.innerHTML = '';
  products.forEach(p => {
    tbody.innerHTML += `
      <tr>
        <td>${p.id}</td>
        <td>${p.name}</td>
        <td>${p.description}</td>
        <td>$${p.price}</td>
        <td>${p.stock}</td>
        <td>
          <button class="btn btn-danger btn-sm" onclick="deleteProduct(${p.id})">Delete</button>
        </td>
      </tr>
    `;
  });
});

loadProducts();
