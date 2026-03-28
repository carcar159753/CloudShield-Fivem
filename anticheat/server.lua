local playerStates = {}
local pendingActions = {}

local function jsonDecode(raw)
  local ok, decoded = pcall(function() return json.decode(raw) end)
  if ok then return decoded end
  return nil
end

local function randomToken()
  local template = 'xxxxxxxxxxxx4xxxyxxxxxxxxxxxxxxx'
  return string.gsub(template, '[xy]', function(c)
    local v = (c == 'x') and math.random(0, 15) or math.random(8, 11)
    return string.format('%x', v)
  end)
end

local function nowIso()
  return os.date('!%Y-%m-%dT%H:%M:%SZ')
end

local function post(path, payload, cb)
  PerformHttpRequest(('%s%s'):format(Config.PanelApiUrl, path), function(code, body)
    if cb then cb(code, body) end
  end, 'POST', json.encode(payload), {
    ['Content-Type'] = 'application/json',
    ['x-fivem-key'] = Config.PanelApiKey
  })
end

local function get(path, cb)
  PerformHttpRequest(('%s%s'):format(Config.PanelApiUrl, path), function(code, body)
    if cb then cb(code, body) end
  end, 'GET', '', {
    ['Content-Type'] = 'application/json',
    ['x-fivem-key'] = Config.PanelApiKey
  })
end

local function addFlag(source, reason, severity, metadata)
  local state = playerStates[source]
  if not state then return end

  state.flags = state.flags + severity
  state.lastReason = reason

  post('/detection', {
    serverId = Config.ServerId,
    player = state.player,
    reason = reason,
    severity = severity,
    totalFlags = state.flags,
    metadata = metadata,
    at = nowIso()
  })

  if state.flags >= Config.Limits.autoBanFlags then
    post('/enforcement', {
      serverId = Config.ServerId,
      player = state.player,
      action = 'ban',
      reason = ('AutoBan: %s'):format(reason),
      at = nowIso()
    })
    DropPlayer(source, '[CloudShield] Banido automaticamente por trapaça detectada.')
  elseif state.flags >= Config.Limits.warningFlags then
    TriggerClientEvent('chat:addMessage', source, {
      color = {255, 50, 50},
      args = {'CloudShield', 'Comportamento suspeito detectado. Continue e você será banido.'}
    })
  end
end

AddEventHandler('playerConnecting', function(_, _, _)
  local source = source
  local token = randomToken()
  playerStates[source] = {
    token = token,
    flags = 0,
    player = {
      id = source,
      name = GetPlayerName(source),
      identifiers = GetPlayerIdentifiers(source)
    }
  }
end)

AddEventHandler('playerJoining', function(source)
  local state = playerStates[source]
  if state then
    TriggerClientEvent('cloudshield:setToken', source, state.token)
  end
end)

AddEventHandler('playerDropped', function(reason)
  local source = source
  local state = playerStates[source]
  if state then
    post('/disconnect', {
      serverId = Config.ServerId,
      player = state.player,
      reason = reason,
      at = nowIso()
    })
  end
  playerStates[source] = nil
end)

RegisterNetEvent('cloudshield:reportDetection', function(payload)
  local source = source
  local state = playerStates[source]
  if not state or not payload or payload.token ~= state.token then
    if state then addFlag(source, 'token_bypass', 3, {}) end
    return
  end

  local severity = tonumber(payload.severity) or 1
  addFlag(source, payload.detectionType or 'unknown', severity, payload.metadata or {})
end)

RegisterNetEvent('cloudshield:heartbeat', function(payload)
  local source = source
  local state = playerStates[source]
  if not state or not payload or payload.token ~= state.token then return end

  post('/heartbeat', {
    serverId = Config.ServerId,
    player = state.player,
    position = payload.position,
    flags = state.flags,
    at = nowIso()
  })
end)

RegisterNetEvent('cloudshield:movementSnapshot', function(payload)
  local source = source
  local state = playerStates[source]
  if not state or not payload or payload.token ~= state.token then return end

  post('/movement', {
    serverId = Config.ServerId,
    player = state.player,
    position = payload.position,
    speed = payload.speed,
    replay = payload.replay,
    at = nowIso()
  })
end)

CreateThread(function()
  while true do
    Wait(Config.CheckIntervals.actionPoll)
    get(('/actions/%s'):format(Config.ServerId), function(code, body)
      if code ~= 200 or not body or body == '' then return end
      local data = jsonDecode(body)
      if not data or not data.actions then return end

      for i = 1, #data.actions do
        local action = data.actions[i]
        local playerId = tonumber(action.playerId)
        if playerId and GetPlayerName(playerId) then
          if action.type == 'kick' then
            DropPlayer(playerId, action.reason or '[CloudShield] Kick administrativo.')
          elseif action.type == 'ban' then
            DropPlayer(playerId, action.reason or '[CloudShield] Ban administrativo.')
          end
        end
      end
    end)
  end
end)
