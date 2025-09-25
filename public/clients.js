const api = 'http://localhost:3000/clients';
const tableBody = document.getElementById('clientTableBody');
const form = document.getElementById('clientForm');

// Fetch and display all clients
async function fetchClients() {
  try {
    const res = await fetch(api);
    const clients = await res.json();
    tableBody.innerHTML = '';

    clients.forEach((c) => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${c.id}</td>
        <td>${c.name}</td>
        <td>${c.email}</td>
        <td>${c.phone}</td>
        <td>${c.address}</td>
        <td>
          <button onclick="deleteClient(${c.id})">Delete</button>
        </td>
      `;
      tableBody.appendChild(row);
    });
  } catch (error) {
    console.error('Error fetching clients:', error);
  }
}

// Handle form submission to add new client
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  const phone = document.getElementById('phone').value;
  const address = document.getElementById('address').value;

  try {
    const response = await fetch(api, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, phone, address })
    });
    const data = await response.json();
    alert('Client added successfully!');
    console.log(data);
    form.reset();
    fetchClients();
  } catch (error) {
    console.error('Error adding client:', error);
  }
});

// Delete client
async function deleteClient(id) {
  try {
    await fetch(`${api}/${id}`, { method: 'DELETE' });
    fetchClients();
  } catch (error) {
    console.error('Error deleting client:', error);
  }
}

// Initial load
fetchClients();
