const pool = require('../db/pool')
const { v4: uuidv4 } = require('uuid')

async function listar(req, res) {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM impressoras ORDER BY criado_em DESC'
    )
    res.json(rows)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

async function buscar(req, res) {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM impressoras WHERE id = $1',
      [req.params.id]
    )
    if (!rows[0]) return res.status(404).json({ error: 'Impressora não encontrada' })
    res.json(rows[0])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

async function criar(req, res) {
  try {
    const { modelo, marca, numero_serie, localizacao, status, cliente } = req.body
    if (!modelo || !numero_serie) {
      return res.status(400).json({ error: 'Modelo e número de série são obrigatórios' })
    }
    const { rows } = await pool.query(
      `INSERT INTO impressoras (id, modelo, marca, numero_serie, localizacao, status, cliente)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [uuidv4(), modelo, marca, numero_serie, localizacao, status || 'online', cliente]
    )
    res.status(201).json(rows[0])
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Número de série já cadastrado' })
    res.status(500).json({ error: err.message })
  }
}

async function atualizar(req, res) {
  try {
    const { modelo, marca, numero_serie, localizacao, status, cliente } = req.body
    const { rows } = await pool.query(
      `UPDATE impressoras SET modelo=$1, marca=$2, numero_serie=$3,
       localizacao=$4, status=$5, cliente=$6, atualizado_em=NOW()
       WHERE id=$7 RETURNING *`,
      [modelo, marca, numero_serie, localizacao, status, cliente, req.params.id]
    )
    if (!rows[0]) return res.status(404).json({ error: 'Impressora não encontrada' })
    res.json(rows[0])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

async function remover(req, res) {
  try {
    const { rowCount } = await pool.query(
      'DELETE FROM impressoras WHERE id = $1', [req.params.id]
    )
    if (!rowCount) return res.status(404).json({ error: 'Impressora não encontrada' })
    res.status(204).send()
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

module.exports = { listar, buscar, criar, atualizar, remover }
