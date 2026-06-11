# Raupp — Guia de Instalação no Windows

## Passo 1 — Instalar o PostgreSQL

1. Acesse: https://www.postgresql.org/download/windows/
2. Clique em **"Download the installer"** (versão 16 ou 17)
3. Execute o instalador:
   - Marque: **PostgreSQL Server** + **pgAdmin 4** + **Command Line Tools**
   - Porta: **5432** (padrão, não altere)
   - **Defina uma senha** para o usuário `postgres` — guarde ela, vai precisar
4. Finalize a instalação (pode desmarcar o Stack Builder no final)

---

## Passo 2 — Criar o banco de dados

Abra o **pgAdmin 4** (foi instalado junto):

1. Expanda **Servers → PostgreSQL 16 → Databases**
2. Clique com botão direito em **Databases → Create → Database...**
3. Nome: `raupp_db`
4. Clique em **Save**

---

## Passo 3 — Configurar o backend

Extraia a pasta `raupp-backend` para onde quiser (ex: `C:\raupp\backend`).

Abra o PowerShell nessa pasta e rode:

```powershell
# Instalar dependências
npm install

# Criar o arquivo .env a partir do exemplo
copy .env.example .env
```

Abra o arquivo `.env` com o Bloco de Notas e preencha sua senha:

```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=raupp_db
DB_USER=postgres
DB_PASSWORD=SUA_SENHA_AQUI   ← troque aqui
JWT_SECRET=raupp_secret_2024
PORT=3000
```

---

## Passo 4 — Criar as tabelas e dados iniciais

```powershell
npm run seed
```

Você deve ver:
```
✅ Tabelas criadas
✅ Usuários criados
✅ Impressoras criadas
✅ Toners criados
✅ Chamados criados
✅ Contratos criados
🎉 Seed concluído!

📋 Credenciais de acesso:
   Admin:   admin@raupp.com   / admin123
   Técnico: tecnico@raupp.com / tecnico123
```

---

## Passo 5 — Iniciar o backend

```powershell
npm run dev
```

Saída esperada:
```
✅ Banco de dados conectado
🚀 Servidor rodando em http://localhost:3000
```

---

## Passo 6 — Iniciar o frontend

Abra **outro** PowerShell na pasta `raupp-frontend` e rode:

```powershell
npm install
npm run dev
```

Acesse: **http://localhost:5173**

Login: `admin@raupp.com` / `admin123`

---

## Estrutura de pastas recomendada

```
C:\raupp\
├── raupp-backend\     ← API Express + PostgreSQL
│   ├── src\
│   ├── scripts\
│   ├── .env
│   └── package.json
└── raupp-frontend\    ← Interface React
    ├── src\
    └── package.json
```

---

## Problemas comuns

**"password authentication failed for user postgres"**
→ A senha no `.env` está errada. Abra o pgAdmin, clique com botão direito no servidor → Properties → Connection, e redefina a senha se necessário.

**"database raupp_db does not exist"**
→ Crie o banco no pgAdmin conforme o Passo 2.

**"connect ECONNREFUSED 127.0.0.1:5432"**
→ O PostgreSQL não está rodando. Abra o Windows Services (`Win + R` → `services.msc`) e inicie o serviço **postgresql-x64-16**.

**Erro 502 no login**
→ O backend não está rodando. Certifique-se de ter feito `npm run dev` na pasta do backend.
