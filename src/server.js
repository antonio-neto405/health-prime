const express = require('express');
const path = require('path');
require('dotenv').config();
const mysql = require('mysql2/promise');

const app = express();
const PORT = process.env.PORT || 3000;


// ========================================
// CONFIGURAÇÕES
// ========================================

app.use(express.json());

app.use(
  express.static(
    path.join(__dirname, '..', 'public')
  )
);


// ========================================
// CONEXÃO COM MYSQL
// ========================================

const pool = mysql.createPool({

  host: process.env.DB_HOST || 'localhost',

  user: process.env.DB_USER || 'root',

  password: process.env.DB_PASSWORD || '',

  database: process.env.DB_NAME || 'health_prime',

  waitForConnections: true,

  connectionLimit: 10

});


// ========================================
// DASHBOARD
// ========================================

app.get('/api/dashboard', async (_req, res) => {

  try {

    const [[p]] = await pool.query(
      'SELECT COUNT(*) total FROM pacientes'
    );

    const [[m]] = await pool.query(
      'SELECT COUNT(*) total FROM medicos'
    );

    const [[c]] = await pool.query(
      `SELECT COUNT(*) total
       FROM consultas
       WHERE DATE(data_hora) = CURDATE()`
    );

    const [proximas] = await pool.query(`
      SELECT
        c.id,
        p.nome paciente,
        m.nome medico,
        e.nome especialidade,
        c.data_hora,
        c.status

      FROM consultas c

      JOIN pacientes p
        ON p.id = c.paciente_id

      JOIN medicos m
        ON m.id = c.medico_id

      LEFT JOIN especialidades e
        ON e.id = m.especialidade_id

      WHERE c.data_hora >= NOW()

      ORDER BY c.data_hora

      LIMIT 6
    `);

    res.json({

      pacientes: p.total,

      medicos: m.total,

      consultasHoje: c.total,

      proximas

    });

  } catch (e) {

    res.status(500).json({

      error: 'Banco ainda não configurado',

      detail: e.message

    });

  }

});


// ========================================
// PACIENTES
// ========================================


// LISTAR PACIENTES

app.get('/api/pacientes', async (_req, res) => {

  try {

    const [resultado] = await pool.query(
      'SELECT * FROM pacientes ORDER BY id DESC'
    );

    res.json(resultado);

  } catch (e) {

    res.status(500).json({
      error: e.message
    });

  }

});


// CADASTRAR PACIENTE

app.post('/api/pacientes', async (req, res) => {

  try {

    const {
      nome,
      cpf,
      data_nascimento,
      telefone,
      email
    } = req.body;

    const [resultado] = await pool.query(

      `INSERT INTO pacientes
       (nome, cpf, data_nascimento, telefone, email)
       VALUES (?, ?, ?, ?, ?)`,

      [
        nome,
        cpf || null,
        data_nascimento || null,
        telefone || null,
        email || null
      ]

    );

    res.status(201).json({

      id: resultado.insertId,

      message: 'Paciente cadastrado com sucesso.'

    });

  } catch (e) {

    res.status(500).json({
      error: e.message
    });

  }

});


// EDITAR PACIENTE

app.put('/api/pacientes/:id', async (req, res) => {

  try {

    const { id } = req.params;

    const {
      nome,
      cpf,
      data_nascimento,
      telefone,
      email
    } = req.body;

    await pool.query(

      `UPDATE pacientes

       SET
         nome = ?,
         cpf = ?,
         data_nascimento = ?,
         telefone = ?,
         email = ?

       WHERE id = ?`,

      [
        nome,
        cpf || null,
        data_nascimento || null,
        telefone || null,
        email || null,
        id
      ]

    );

    res.json({
      message: 'Paciente atualizado com sucesso.'
    });

  } catch (e) {

    res.status(500).json({
      error: e.message
    });

  }

});


// EXCLUIR PACIENTE

app.delete('/api/pacientes/:id', async (req, res) => {

  try {

    const { id } = req.params;

    await pool.query(
      'DELETE FROM pacientes WHERE id = ?',
      [id]
    );

    res.json({
      message: 'Paciente excluído com sucesso.'
    });

  } catch (e) {

    res.status(500).json({
      error: e.message
    });

  }

});


// ========================================
// ESPECIALIDADES
// ========================================


// LISTAR ESPECIALIDADES

app.get('/api/especialidades', async (_req, res) => {

  try {

    const [resultado] = await pool.query(
      'SELECT * FROM especialidades ORDER BY nome'
    );

    res.json(resultado);

  } catch (e) {

    res.status(500).json({
      error: e.message
    });

  }

});


// ========================================
// MÉDICOS
// ========================================


// LISTAR MÉDICOS

app.get('/api/medicos', async (_req, res) => {

  try {

    const [resultado] = await pool.query(`

      SELECT
        m.*,
        e.nome especialidade

      FROM medicos m

      LEFT JOIN especialidades e
        ON e.id = m.especialidade_id

      ORDER BY m.nome

    `);

    res.json(resultado);

  } catch (e) {

    res.status(500).json({
      error: e.message
    });

  }

});


// CADASTRAR MÉDICO

app.post('/api/medicos', async (req, res) => {

  try {

    const {
      nome,
      crm,
      especialidade_id,
      telefone,
      email
    } = req.body;


    if (!nome || !crm) {

      return res.status(400).json({
        error: 'Nome e CRM são obrigatórios.'
      });

    }


    const [resultado] = await pool.query(

      `INSERT INTO medicos
       (nome, crm, especialidade_id, telefone, email)

       VALUES (?, ?, ?, ?, ?)`,

      [
        nome,
        crm,
        especialidade_id || null,
        telefone || null,
        email || null
      ]

    );


    res.status(201).json({

      id: resultado.insertId,

      message: 'Médico cadastrado com sucesso.'

    });

  } catch (e) {

    res.status(500).json({
      error: e.message
    });

  }

});


// EDITAR MÉDICO

app.put('/api/medicos/:id', async (req, res) => {

  try {

    const { id } = req.params;

    const {
      nome,
      crm,
      especialidade_id,
      telefone,
      email
    } = req.body;


    if (!nome || !crm) {

      return res.status(400).json({
        error: 'Nome e CRM são obrigatórios.'
      });

    }


    const [resultado] = await pool.query(

      `UPDATE medicos

       SET
         nome = ?,
         crm = ?,
         especialidade_id = ?,
         telefone = ?,
         email = ?

       WHERE id = ?`,

      [
        nome,
        crm,
        especialidade_id || null,
        telefone || null,
        email || null,
        id
      ]

    );


    if (resultado.affectedRows === 0) {

      return res.status(404).json({
        error: 'Médico não encontrado.'
      });

    }


    res.json({
      message: 'Médico atualizado com sucesso.'
    });

  } catch (e) {

    res.status(500).json({
      error: e.message
    });

  }

});


// EXCLUIR MÉDICO

app.delete('/api/medicos/:id', async (req, res) => {

  try {

    const { id } = req.params;


    const [resultado] = await pool.query(
      'DELETE FROM medicos WHERE id = ?',
      [id]
    );


    if (resultado.affectedRows === 0) {

      return res.status(404).json({
        error: 'Médico não encontrado.'
      });

    }


    res.json({
      message: 'Médico excluído com sucesso.'
    });

  } catch (e) {

    res.status(500).json({
      error: e.message
    });

  }

});


// ========================================
// CONSULTAS
// ========================================

app.get('/api/consultas', async (_req, res) => {

  try {

    const [resultado] = await pool.query(`

      SELECT
        c.*,
        p.nome paciente,
        m.nome medico,
        e.nome especialidade

      FROM consultas c

      JOIN pacientes p
        ON p.id = c.paciente_id

      JOIN medicos m
        ON m.id = c.medico_id

      LEFT JOIN especialidades e
        ON e.id = m.especialidade_id

      ORDER BY c.data_hora DESC

    `);

    res.json(resultado);

  } catch (e) {

    res.status(500).json({
      error: e.message
    });

  }

});


// ========================================
// INICIAR SERVIDOR
// ========================================

app.listen(PORT, () => {

  console.log(
    `🏥 HealthPrime: http://localhost:${PORT}`
  );

});