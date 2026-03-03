require('dotenv').config();
const path = require('path');
const express = require('express');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

// Serve frontend so same-origin requests work (no API_BASE needed)
const fs = require('fs');
const frontendDir = path.join(__dirname, 'frontend');
if (fs.existsSync(frontendDir)) {
  app.use(express.static(frontendDir));
}

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'concord',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : false,
});

// CORS: allow frontend (same origin or static files)
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Health
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, db: 'connected' });
  } catch (e) {
    res.status(503).json({ ok: false, error: e.message });
  }
});

// POST /api/survey — survey form (Final_concord_safety_survey_v5.html)
app.post('/api/survey', async (req, res) => {
  try {
    const payload = req.body && typeof req.body === 'object' ? req.body : {};
    await pool.query(
      'INSERT INTO survey_responses (payload) VALUES ($1)',
      [JSON.stringify(payload)]
    );
    res.status(201).json({ success: true });
  } catch (e) {
    console.error('Survey error:', e);
    res.status(500).json({ success: false, error: 'Failed to save survey' });
  }
});

// POST /api/complaints — map complaints (final concord_ss4a_webpage v1.html)
app.post('/api/complaints', async (req, res) => {
  try {
    const { name, contact, complaint, lat, lng, location_address } = req.body || {};
    if (complaint == null || complaint.trim() === '') {
      return res.status(400).json({ success: false, error: 'Complaint description is required' });
    }
    const latNum = Number(lat);
    const lngNum = Number(lng);
    if (Number.isNaN(latNum) || Number.isNaN(lngNum)) {
      return res.status(400).json({ success: false, error: 'Valid lat and lng are required' });
    }
    await pool.query(
      `INSERT INTO map_complaints (name, contact, complaint, lat, lng, location_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        (name && String(name).trim()) || 'Anonymous',
        contact ? String(contact).trim() : null,
        String(complaint).trim(),
        latNum,
        lngNum,
        location_address ? String(location_address).trim() : null,
      ]
    );
    res.status(201).json({ success: true });
  } catch (e) {
    console.error('Complaint error:', e);
    res.status(500).json({ success: false, error: 'Failed to save complaint' });
  }
});

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
