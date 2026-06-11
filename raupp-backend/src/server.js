require('dotenv').config()
const express = require('express')
const cors    = require('cors')
const path    = require('path')
const pool    = require('./db/pool')
const routes  = require('./routes')

const app  = express()
const PORT = process.env.PORT || 3000

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000'] }))
app.use(express.json())

// API routes
app.use('/api', routes)

// Serve frontend build in production
const frontendDist = path.join(__dirname, '../../raupp-frontend/dist')
app.use(express.static(frontendDist))
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(frontendDist, 'index.html'), (err) => {
      if (err) res.status(200).send('Frontend não encontrado. Rode: cd raupp-frontend && npm run build')
    })
  }
})

// Start
async function start() {
  try {
    await pool.query('SELECT 1')
    console.log('✅ Banco de dados conectado')
    app.listen(PORT, () => {
      console.log(`🚀 Servidor rodando em http://localhost:${PORT}`)
      console.log(`   API disponível em http://localhost:${PORT}/api`)
    })
  } catch (err) {
    console.error('❌ Erro ao conectar no banco:', err.message)
    console.error('   Verifique as configurações no arquivo .env')
    process.exit(1)
  }
}

start()
