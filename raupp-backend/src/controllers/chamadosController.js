const pool = require('../db/pool')
const { v4: uuidv4 } = require('uuid')

async function listar(req, res) {
  try {
    const { status } = req.query
    const base = `
      SELECT c.*, i.modelo AS impressora_modelo, i.localizacao
      FROM chamados c
      LEFT JOIN impressoras i ON c.impressora_id = i.id
    `
    const query = status
      ? `${base} WHERE c.status = $1 ORDER BY c.criado_em DESC`
      : `${base} ORDER BY c.criado_em DESC`

    const { rows } = await pool.query(query, status ? [status] : [])
    res.json(rows)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

async function buscar(req, res) {
  try {
    const { rows } = await pool.query(
      `SELECT c.*, i.modelo AS impressora_modelo FROM chamados c
       LEFT JOIN impressoras i ON c.impressora_id = i.id
       WHERE c.id = $1`,
      [req.params.id]
    )
    if (!rows[0]) return res.status(404).json({ error: 'Chamado não encontrado' })
    res.json(rows[0])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

async function criar(req, res) {
  try {
    const { titulo, descricao, impressora_id, prioridade } = req.body
    if (!titulo) return res.status(400).json({ error: 'Título é obrigatório' })

    const { rows } = await pool.query(
      `INSERT INTO chamados (id, titulo, descricao, impressora_id, prioridade, status, criado_por)
       VALUES ($1,$2,$3,$4,$5,'aberto',$6) RETURNING *`,
      [uuidv4(), titulo, descricao, impressora_id, prioridade || 'normal', req.user.id]
    )
    res.status(201).json(rows[0])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

async function atualizar(req, res) {
  try {
    const { titulo, descricao, status, prioridade, impressora_id } = req.body
    const resolvido_em = status === 'resolvido' ? 'NOW()' : 'resolvido_em'

    const { rows } = await pool.query(
      `UPDATE chamados SET titulo=$1, descricao=$2, status=$3,
       prioridade=$4, impressora_id=$5,
       resolvido_em = CASE WHEN $3='resolvido' THEN NOW() ELSE resolvido_em END,
       atualizado_em = NOW()
       WHERE id=$6 RETURNING *`,
      [titulo, descricao, status, prioridade, impressora_id, req.params.id]
    )
    if (!rows[0]) return res.status(404).json({ error: 'Chamado não encontrado' })
    res.json(rows[0])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

module.exports = { listar, buscar, criar, atualizar }
