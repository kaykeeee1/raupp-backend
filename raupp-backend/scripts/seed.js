require('dotenv').config()
const pool   = require('../src/db/pool')
const bcrypt = require('bcryptjs')
const { v4: uuidv4 } = require('uuid')

async function seed() {
  console.log('🌱 Criando tabelas e dados iniciais...\n')

  await pool.query(`
    -- Usuários
    CREATE TABLE IF NOT EXISTS usuarios (
      id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      nome        TEXT NOT NULL,
      email       TEXT UNIQUE NOT NULL,
      senha_hash  TEXT NOT NULL,
      role        TEXT NOT NULL DEFAULT 'tecnico' CHECK (role IN ('admin','tecnico')),
      ativo       BOOLEAN NOT NULL DEFAULT true,
      criado_em   TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    -- Impressoras
    CREATE TABLE IF NOT EXISTS impressoras (
      id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      modelo       TEXT NOT NULL,
      marca        TEXT,
      numero_serie TEXT UNIQUE NOT NULL,
      localizacao  TEXT,
      cliente      TEXT,
      status       TEXT NOT NULL DEFAULT 'online' CHECK (status IN ('online','offline','manutencao')),
      criado_em    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    -- Toners
    CREATE TABLE IF NOT EXISTS toners (
      id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      modelo           TEXT NOT NULL,
      cor              TEXT NOT NULL DEFAULT 'preto',
      quantidade       INT NOT NULL DEFAULT 0,
      quantidade_minima INT NOT NULL DEFAULT 2,
      impressora_id    UUID REFERENCES impressoras(id) ON DELETE SET NULL,
      criado_em        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      atualizado_em    TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    -- Chamados
    CREATE TABLE IF NOT EXISTS chamados (
      id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      titulo        TEXT NOT NULL,
      descricao     TEXT,
      status        TEXT NOT NULL DEFAULT 'aberto' CHECK (status IN ('aberto','em_andamento','resolvido','fechado')),
      prioridade    TEXT NOT NULL DEFAULT 'normal' CHECK (prioridade IN ('baixa','normal','alta','urgente')),
      impressora_id UUID REFERENCES impressoras(id) ON DELETE SET NULL,
      criado_por    UUID REFERENCES usuarios(id) ON DELETE SET NULL,
      resolvido_em  TIMESTAMPTZ,
      criado_em     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    -- Contratos (para cálculo de receita no dashboard)
    CREATE TABLE IF NOT EXISTS contratos (
      id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      cliente       TEXT NOT NULL,
      valor_mensal  NUMERIC(10,2) NOT NULL,
      criado_em     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      encerrado_em  TIMESTAMPTZ
    );
  `)
  console.log('✅ Tabelas criadas')

  // Admin
  const adminHash = await bcrypt.hash('admin123', 10)
  const tecnicoHash = await bcrypt.hash('tecnico123', 10)

  await pool.query(`
    INSERT INTO usuarios (id, nome, email, senha_hash, role)
    VALUES
      ($1, 'Administrador', 'admin@raupp.com', $2, 'admin'),
      ($3, 'Técnico Padrão', 'tecnico@raupp.com', $4, 'tecnico')
    ON CONFLICT (email) DO NOTHING
  `, [uuidv4(), adminHash, uuidv4(), tecnicoHash])
  console.log('✅ Usuários criados')

  // Impressoras de exemplo
  const imp1 = uuidv4()
  const imp2 = uuidv4()
  const imp3 = uuidv4()
  await pool.query(`
    INSERT INTO impressoras (id, modelo, marca, numero_serie, localizacao, cliente, status)
    VALUES
      ($1, 'LaserJet Pro M401', 'HP',     'SN-HP-001',  'Sala 1',    'Cliente A', 'online'),
      ($2, 'ECOTANK L3150',    'Epson',   'SN-EP-002',  'Sala 2',    'Cliente B', 'online'),
      ($3, 'DCP-L2540DW',     'Brother', 'SN-BR-003',  'Recepção',  'Cliente A', 'manutencao')
    ON CONFLICT (numero_serie) DO NOTHING
  `, [imp1, imp2, imp3])
  console.log('✅ Impressoras criadas')

  // Toners
  await pool.query(`
    INSERT INTO toners (id, modelo, cor, quantidade, quantidade_minima, impressora_id)
    VALUES
      ($1, 'CF226A',  'preto',  5, 2, $4),
      ($2, '664XL',   'preto',  1, 2, $5),
      ($3, 'TN-2370', 'preto',  0, 2, $6)
    ON CONFLICT DO NOTHING
  `, [uuidv4(), uuidv4(), uuidv4(), imp1, imp2, imp3])
  console.log('✅ Toners criados')

  // Chamados
  const adminUser = await pool.query("SELECT id FROM usuarios WHERE email = 'admin@raupp.com'")
  const adminId = adminUser.rows[0].id
  await pool.query(`
    INSERT INTO chamados (id, titulo, descricao, status, prioridade, impressora_id, criado_por)
    VALUES
      ($1, 'Papel preso',          'Papel preso na bandeja 2',        'aberto',       'alta',   $5, $8),
      ($2, 'Toner acabando',       'Toner preto abaixo do mínimo',    'em_andamento', 'normal', $6, $8),
      ($3, 'Impressora offline',   'Não aparece na rede',             'aberto',       'urgente',$7, $8),
      ($4, 'Manutenção preventiva','Revisão semestral concluída',     'resolvido',    'baixa',  $5, $8)
    ON CONFLICT DO NOTHING
  `, [uuidv4(), uuidv4(), uuidv4(), uuidv4(), imp1, imp2, imp3, adminId])
  console.log('✅ Chamados criados')

  // Contratos (para gráfico de receita)
  await pool.query(`
    INSERT INTO contratos (id, cliente, valor_mensal, criado_em)
    VALUES
      ($1, 'Cliente A', 3500, NOW() - INTERVAL '8 months'),
      ($2, 'Cliente B', 2800, NOW() - INTERVAL '5 months'),
      ($3, 'Cliente C', 1900, NOW() - INTERVAL '2 months')
    ON CONFLICT DO NOTHING
  `, [uuidv4(), uuidv4(), uuidv4()])
  console.log('✅ Contratos criados')

  console.log('\n🎉 Seed concluído com sucesso!')
  console.log('\n📋 Credenciais de acesso:')
  console.log('   Admin:   admin@raupp.com   / admin123')
  console.log('   Técnico: tecnico@raupp.com / tecnico123')

  await pool.end()
}

seed().catch(err => {
  console.error('\n❌ Erro no seed:', err.message)
  pool.end()
  process.exit(1)
})
