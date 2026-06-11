const pool = require('../db/pool')

async function getDashboard(req, res) {
  try {
    // KPIs em paralelo
    const [
      impressoras,
      tonersLow,
      chamadosAbertos,
      impressorasOnline,
    ] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM impressoras'),
      pool.query("SELECT COUNT(*) FROM toners WHERE quantidade <= quantidade_minima"),
      pool.query("SELECT COUNT(*) FROM chamados WHERE status IN ('aberto','em_andamento')"),
      pool.query("SELECT COUNT(*) FROM impressoras WHERE status = 'online'"),
    ])

    // Receita dos últimos 8 meses (soma de contratos ativos por mês)
    const revenueResult = await pool.query(`
      SELECT
        TO_CHAR(DATE_TRUNC('month', generate_series), 'Mon') AS mes,
        COALESCE(SUM(c.valor_mensal), 0)::int AS valor
      FROM generate_series(
        DATE_TRUNC('month', NOW()) - INTERVAL '7 months',
        DATE_TRUNC('month', NOW()),
        '1 month'
      ) AS generate_series
      LEFT JOIN contratos c
        ON DATE_TRUNC('month', c.criado_em) <= generate_series
        AND (c.encerrado_em IS NULL OR DATE_TRUNC('month', c.encerrado_em) >= generate_series)
      GROUP BY generate_series
      ORDER BY generate_series
    `)

    // Chamados por status
    const ticketsResult = await pool.query(`
      SELECT status, COUNT(*)::int AS total
      FROM chamados
      GROUP BY status
    `)

    const statusColor = {
      aberto:        '#f59e0b',
      em_andamento:  '#5E6AD2',
      resolvido:     '#34d399',
      fechado:       '#8A8F98',
    }

    const tickets = ticketsResult.rows.map(r => ({
      status: r.status.replace('_', ' '),
      total:  r.total,
      color:  statusColor[r.status] || '#8A8F98',
    }))

    // Receita do mês atual
    const receitaMes = revenueResult.rows.at(-1)?.valor || 0

    return res.json({
      kpis: {
        impressoras:      parseInt(impressoras.rows[0].count),
        toners:           parseInt(tonersLow.rows[0].count),
        chamadosAbertos:  parseInt(chamadosAbertos.rows[0].count),
        impressorasOnline: parseInt(impressorasOnline.rows[0].count),
        receitaMes,
      },
      revenue: revenueResult.rows,
      tickets,
    })
  } catch (err) {
    console.error('Erro no dashboard:', err.message)
    return res.status(500).json({ error: 'Erro ao carregar dashboard' })
  }
}

module.exports = { getDashboard }
