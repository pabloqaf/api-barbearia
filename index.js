const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());


const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
database: 'barbearia',
  password: 'senai',
  port: 5432,
});


pool.connect((err) => {
  if (err) {
    console.error('Erro ao conectar no banco:', err.message);
  } else {
    console.log('Conectado ao PostgreSQL com sucesso!');
  }
});

app.get('/clientes', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM clientes');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});


app.post('/clientes', async (req, res) => {
  const { nome, email, telefone } = req.body;
  try {
    const query = `
      INSERT INTO clientes (nome, email, telefone)
      VALUES ($1, $2, $3) RETURNING *;
    `;
    const { rows } = await pool.query(query, [nome, email, telefone]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});


app.get('/barbeiros', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM barbeiros');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});


app.get('/agendamentos', async (req, res) => {
  try {
    const query = `
      SELECT 
        a.id, 
        c.nome AS cliente, 
        b.nome AS barbeiro, 
        s.nome AS servico, 
        a.data, 
        a.horario
      FROM agendamentos a
      JOIN clientes c ON a.cliente_id = c.id
      JOIN barbeiros b ON a.barbeiro_id = b.id
      JOIN servicos s ON a.servico_id = s.id;
    `;
    const { rows } = await pool.query(query);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});


app.post('/agendamentos', async (req, res) => {
  const { cliente_id, barbeiro_id, servico_id, data, horario } = req.body;
  try {
    const query = `
      INSERT INTO agendamentos (cliente_id, barbeiro_id, servico_id, data, horario)
      VALUES ($1, $2, $3, $4, $5) RETURNING *;
    `;
    const { rows } = await pool.query(query, [cliente_id, barbeiro_id, servico_id, data, horario]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ erro: 'Horário indisponível para este barbeiro.' });
    }
    res.status(500).json({ erro: err.message });
  }
});


app.listen(3000, () => {
  console.log('Servidor rodando em http://localhost:3000');
});