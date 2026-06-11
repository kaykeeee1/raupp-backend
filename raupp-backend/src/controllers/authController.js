const bcrypt = require('bcryptjs')
const jwt    = require('jsonwebtoken')
const pool   = require('../db/pool')

async function login(req, res) {
  try {
    const { email, senha } = req.body
    if (!email || !senha) {
      return res.status(400).json({ error: 'E-mail e senha são obrigatórios' })
    }

    const { rows } = await pool.query(
      'SELECT * FROM usuarios WHERE email = $1 AND ativo = true',
      [email.toLowerCase().trim()]
    )
    const user = rows[0]
    if (!user) {
      return res.status(401).json({ error: 'E-mail ou senha incorretos' })
    }

    const valid = await bcrypt.compare(senha, user.senha_hash)
    if (!valid) {
      return res.status(401).json({ error: 'E-mail ou senha incorretos' })
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    )

    return res.json({
      token,
      user: { id: user.id, nome: user.nome, email: user.email, role: user.role },
    })
  } catch (err) {
    console.error('Erro no login:', err.message)
    return res.status(500).json({ error: 'Erro interno do servidor' })
  }
}

module.exports = { login }
