const { query } = require('../config/db');

exports.getClients = async (req, res) => {
  try {
    const clients = await query('SELECT * FROM clients ORDER BY company_name ASC');
    res.json(clients);
  } catch (err) {
    console.error('Fetch clients error:', err);
    res.status(500).json({ message: 'Server error fetching clients.' });
  }
};

exports.createClient = async (req, res) => {
  const { company_name, contact_number, email } = req.body;

  if (!company_name || !email) {
    return res.status(400).json({ message: 'Company name and email are required.' });
  }

  try {
    // Check if client email already exists
    const existing = await query('SELECT * FROM clients WHERE email = ?', [email.toLowerCase().trim()]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Client with this email already exists.' });
    }

    const result = await query(
      'INSERT INTO clients (company_name, contact_number, email) VALUES (?, ?, ?)',
      [company_name.trim(), contact_number ? contact_number.trim() : null, email.toLowerCase().trim()]
    );

    res.status(201).json({
      message: 'Client created successfully',
      client_id: result.insertId,
      company_name,
      contact_number,
      email
    });
  } catch (err) {
    console.error('Create client error:', err);
    res.status(500).json({ message: 'Server error creating client.' });
  }
};
