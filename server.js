const express = require('express');
const path = require('path');
const cors = require('cors');
const mysql = require('mysql2');
const app = express();

app.use(express.static(path.join(__dirname, 'public')));
app.use(cors());
app.use(express.json());

// MySQL Connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'ecommerce_db'
});

db.connect((err) => {
  if (err) throw err;
  console.log('MySQL Connected...');
});

// PRODUCTS ROUTES
app.get('/products', (req, res) => {
  db.query('SELECT * FROM products', (err, result) => {
    if (err) return res.status(500).json({ error: 'Error retrieving products' });
    res.json(result);
  });
});

app.get('/products/search', (req, res) => {
  const searchTerm = req.query.name || '';
  db.query('SELECT * FROM products WHERE name LIKE ?', [`%${searchTerm}%`], (err, result) => {
    if (err) return res.status(500).json({ error: 'Error searching for products' });
    res.json(result);
  });
});

app.post('/products', (req, res) => {
  const { name, description, price, stock } = req.body;
  db.query(
    'INSERT INTO products (name, description, price, stock) VALUES (?, ?, ?, ?)',
    [name, description, price, stock],
    (err, result) => {
      if (err) return res.status(500).json({ error: 'Error inserting product' });
      res.status(201).json({ message: 'Product added successfully!', productId: result.insertId });
    }
  );
});

app.put('/products/:id', (req, res) => {
  const { id } = req.params;
  const { name, description, price, stock } = req.body;
  db.query(
    'UPDATE products SET name = ?, description = ?, price = ?, stock = ? WHERE id = ?',
    [name, description, price, stock, id],
    (err, result) => {
      if (err) return res.status(500).json({ error: 'Error updating product' });
      if (result.affectedRows === 0) return res.status(404).json({ message: 'Product not found' });
      res.json({ message: 'Product updated successfully!' });
    }
  );
});

app.delete('/products/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM products WHERE id = ?', [id], (err, result) => {
    if (err) return res.status(500).json({ error: 'Error deleting product' });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted successfully!' });
  });
});

// CLIENTS ROUTES
app.get('/clients', (req, res) => {
  db.query('SELECT * FROM clients', (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

app.get('/clients/:id', (req, res) => {
  const { id } = req.params;
  db.query('SELECT * FROM clients WHERE id = ?', [id], (err, result) => {
    if (err) return res.status(500).json(err);
    if (result.length === 0) return res.status(404).json({ message: 'Client not found' });
    res.json(result[0]);
  });
});

app.post('/clients', (req, res) => {
  const { name, email, phone, address } = req.body;
  db.query(
    'INSERT INTO clients (name, email, phone, address) VALUES (?, ?, ?, ?)',
    [name, email, phone, address],
    (err, result) => {
      if (err) return res.status(500).json({ error: 'Failed to add client' });
      res.json({ message: 'Client added successfully!', clientId: result.insertId });
    }
  );
});

app.delete('/clients/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM clients WHERE id = ?', [id], (err, result) => {
    if (err) return res.status(500).json(err);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Client not found' });
    res.json({ message: 'Client deleted successfully' });
  });
});

app.get('/clients/search/:keyword', (req, res) => {
  const { keyword } = req.params;
  const likeKeyword = `%${keyword}%`;
  db.query(
    'SELECT * FROM clients WHERE name LIKE ? OR email LIKE ?',
    [likeKeyword, likeKeyword],
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json(result);
    }
  );
});

// ORDERS ROUTES

// 🔄 POST: Place a new order
app.post('/orders', (req, res) => {
  const { client_id, products, total_price } = req.body;

  if (!client_id || !products || !Array.isArray(products) || products.length === 0) {
    return res.status(400).json({ error: 'Invalid order data' });
  }

  const orderDate = new Date();

  const insertOrderSql = 'INSERT INTO orders (client_id, order_date, total_price) VALUES (?, ?, ?)';
  db.query(insertOrderSql, [client_id, orderDate, total_price], (err, result) => {
    if (err) return res.status(500).json({ error: 'Failed to place order' });

    const orderId = result.insertId;

    const orderItems = products.map(p => [orderId, p.product_id, p.quantity, p.price]);
    const insertItemsSql = 'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ?';

    db.query(insertItemsSql, [orderItems], (err2) => {
      if (err2) return res.status(500).json({ error: 'Failed to insert order items' });

      res.status(201).json({ message: 'Order placed successfully', orderId });
    });
  });
});

// GET: Get all orders with items
app.get('/orders', (req, res) => {
  const sql = `
    SELECT 
      o.id AS order_id,
      o.client_id,
      o.order_date,
      o.total_price,
      oi.product_id,
      oi.quantity,
      oi.price AS product_price
    FROM orders o
    JOIN order_items oi ON o.id = oi.order_id
    ORDER BY o.id DESC
  `;

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ error: 'Error retrieving orders with items' });

    const orders = [];
    result.forEach(row => {
      const order = orders.find(o => o.order_id === row.order_id);
      if (order) {
        order.items.push({
          product_id: row.product_id,
          quantity: row.quantity,
          product_price: row.product_price
        });
      } else {
        orders.push({
          order_id: row.order_id,
          client_id: row.client_id,
          order_date: row.order_date,
          total_price: row.total_price,
          items: [{
            product_id: row.product_id,
            quantity: row.quantity,
            product_price: row.product_price
          }]
        });
      }
    });

    res.json(orders);
  });
});

// DELETE: Remove an order and its items
app.delete('/orders/:id', (req, res) => {
  const id = req.params.id;

  const deleteItemsSql = 'DELETE FROM order_items WHERE order_id = ?';
  db.query(deleteItemsSql, [id], (err) => {
    if (err) return res.status(500).json({ error: 'Failed to delete order items' });

    const deleteOrderSql = 'DELETE FROM orders WHERE id = ?';
    db.query(deleteOrderSql, [id], (err, result) => {
      if (err) return res.status(500).json({ error: 'Failed to delete order' });

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Order not found' });
      }

      res.json({ message: 'Order and related items deleted successfully' });
    });
  });
});

// START SERVER
app.listen(3000, () => {
  console.log('Server started on http://localhost:3000');
});
