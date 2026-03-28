# CloudShield FiveM Anticheat + Web Panel

## Estrutura
- `anticheat/`: resource FiveM (1 `client.lua` e 1 `server.lua`).
- `backend/`: API Node.js + JWT + Socket.IO + base MySQL.
- `web/public/`: painel web dark responsivo com mapa, replay, ban/kick e denúncias.

## Execução

### 1) Backend + Web
```bash
cd backend
cp .env.example .env
npm install
npm start
```
Painel: `http://localhost:4000`

Login padrão:
- usuário: `admin`
- senha: `admin123`

### 2) FiveM
1. Copie a pasta `anticheat` para `resources/[local]/cloudshield-anticheat`.
2. Configure `Config.PanelApiUrl` e `Config.PanelApiKey` em `anticheat/config.lua`.
3. No `server.cfg` adicione:
```cfg
ensure cloudshield-anticheat
```

## Recursos prontos
- Token anti-bypass com validação server-side.
- Detecção: godmode, speedhack, teleport, noclip (altura), armas ilegais.
- Flags + autoban.
- Comportamento suspeito (IA simples por padrão de movimento).
- Replay de movimentação + posição em tempo real.
- Dashboard com mapa 2D GTA e pontos em tempo real.
- Replay visual em linha no mapa.
- Ban/Kick via painel (queue backend -> FiveM poll).
- Denúncias, logs e rotas protegidas com JWT.

## Produção
- Trocar secrets no `.env` e `config.lua`.
- Conectar persistência MySQL (estrutura em `backend/schema.sql`).
- Configurar proxy reverso (Nginx) + HTTPS.
