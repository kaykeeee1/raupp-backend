const router = require('express').Router()
const { auth, adminOnly } = require('../middleware/auth')

const authCtrl        = require('../controllers/authController')
const dashCtrl        = require('../controllers/dashboardController')
const impressorasCtrl = require('../controllers/impressorasController')
const chamadosCtrl    = require('../controllers/chamadosController')
const tonersCtrl      = require('../controllers/tonersController')

// Auth (público)
router.post('/auth/login', authCtrl.login)

// Dashboard (admin)
router.get('/dashboard', auth, adminOnly, dashCtrl.getDashboard)

// Impressoras
router.get   ('/impressoras',      auth, impressorasCtrl.listar)
router.get   ('/impressoras/:id',  auth, impressorasCtrl.buscar)
router.post  ('/impressoras',      auth, adminOnly, impressorasCtrl.criar)
router.put   ('/impressoras/:id',  auth, adminOnly, impressorasCtrl.atualizar)
router.delete('/impressoras/:id',  auth, adminOnly, impressorasCtrl.remover)

// Chamados
router.get ('/chamados',     auth, chamadosCtrl.listar)
router.get ('/chamados/:id', auth, chamadosCtrl.buscar)
router.post('/chamados',     auth, chamadosCtrl.criar)
router.put ('/chamados/:id', auth, chamadosCtrl.atualizar)

// Toners
router.get   ('/toners',     auth, tonersCtrl.listar)
router.post  ('/toners',     auth, adminOnly, tonersCtrl.criar)
router.put   ('/toners/:id', auth, adminOnly, tonersCtrl.atualizar)
router.delete('/toners/:id', auth, adminOnly, tonersCtrl.remover)

module.exports = router
