const pool = require('../db/pool')
const { v4: uuidv4 } = require('uuid')

async function listar(req, res) {
  try {
    const { rows } = await pool.query(
      `SELECT t.*, i.modelo AS impressora_modelo
       FROM toners t
       LEFT JOIN impressoras i ON t.impressora_id = i.id
       ORDER BY t.quantidade ASC`
    )
    res.json(rows)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

async function criar(req, res) {
  try {
    const { modelo, cor, quantidade, quantidade_minima, impressora_id } = req.body
    if (!modelo) return res.status(400).json({ error: 'Modelo é obrigatório' })

    const { rows } = await pool.query(
      `INSERT INTO toners (id, modelo, cor, quantidade, quantidade_minima, impressora_id)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [uuidv4(), modelo, cor || 'preto', quantidade || 0, quantidade_minima || 2, impressora_id]
    )
    res.status(201).json(rows[0])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

async function atualizar(req, res) {
  try {
    const { modelo, cor, quantidade, quantidade_minima, impressora_id } = req.body
    const { rows } = await pool.query(
      `UPDATE toners SET modelo=$1, cor=$2, quantidade=$3,
       quantidade_minima=$4, impressora_id=$5, atualizado_em=NOW()
       WHERE id=$6 RETURNING *`,
      [modelo, cor, quantidade, quantidade_minima, impressora_id, req.params.id]
    )
    if (!rows[0]) return res.status(404).json({ error: 'Toner não encontrado' })
    res.json(rows[0])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

async function remover(req, res) {
  try {
    const { rowCount } = await pool.query(
      'DELETE FROM toners WHERE id = $1', [req.params.id]
    )
    if (!rowCount) return res.status(404).json({ error: 'Toner não encontrado' })
    res.status(204).send()
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

module.exports = { listar, criar, atualizar, remover }
