local playerToken = nil
local movementHistory = {}
local tickCounter = 0
local behaviorScore = 0.0
local lastCoords = nil
local lastHeight = nil

local function vecDistance(a, b)
  local dx, dy, dz = a.x - b.x, a.y - b.y, a.z - b.z
  return math.sqrt(dx * dx + dy * dy + dz * dz)
end

local function pushHistory(point)
  movementHistory[#movementHistory + 1] = point
  if #movementHistory > Config.Replay.maxPoints then
    table.remove(movementHistory, 1)
  end
end

local function sendDetection(detectionType, severity, metadata)
  TriggerServerEvent('cloudshield:reportDetection', {
    token = playerToken,
    detectionType = detectionType,
    severity = severity,
    metadata = metadata,
    position = GetEntityCoords(PlayerPedId()),
    ts = GetGameTimer()
  })
end

RegisterNetEvent('cloudshield:setToken', function(token)
  playerToken = token
end)

CreateThread(function()
  while true do
    Wait(Config.CheckIntervals.movement)
    local ped = PlayerPedId()
    if not DoesEntityExist(ped) then goto continue end

    local coords = GetEntityCoords(ped)
    local speed = GetEntitySpeed(ped)

    pushHistory({ x = coords.x, y = coords.y, z = coords.z, speed = speed, ts = GetGameTimer() })

    if GetPlayerInvincible(PlayerId()) or GetEntityHealth(ped) > 200 then
      sendDetection('godmode', 2, { health = GetEntityHealth(ped), armor = GetPedArmour(ped) })
    end

    if speed > Config.Limits.maxSpeed then
      sendDetection('speedhack', 2, { speed = speed })
      behaviorScore = behaviorScore + 1.2
    end

    if lastCoords then
      local dist = vecDistance(coords, lastCoords)
      if dist > Config.Limits.maxTeleportDistance and not IsPedInAnyVehicle(ped, false) then
        sendDetection('teleport', 3, { distance = dist })
        behaviorScore = behaviorScore + 2.0
      end
    end

    if lastHeight then
      local heightDelta = math.abs(coords.z - lastHeight)
      if not IsPedFalling(ped) and not IsPedInAnyVehicle(ped, false) and heightDelta > Config.Limits.maxHeightDelta then
        sendDetection('noclip_height', 2, { heightDelta = heightDelta })
        behaviorScore = behaviorScore + 1.0
      end
    end

    if behaviorScore >= 5 then
      sendDetection('behavior_pattern', 3, { score = behaviorScore })
      behaviorScore = behaviorScore * 0.6
    else
      behaviorScore = math.max(0, behaviorScore - 0.4)
    end

    lastCoords = coords
    lastHeight = coords.z

    tickCounter = tickCounter + 1
    if tickCounter % Config.Replay.sendEveryTicks == 0 then
      TriggerServerEvent('cloudshield:movementSnapshot', {
        token = playerToken,
        position = { x = coords.x, y = coords.y, z = coords.z },
        speed = speed,
        replay = movementHistory,
        ts = GetGameTimer()
      })
    end

    ::continue::
  end
end)

CreateThread(function()
  while true do
    Wait(Config.CheckIntervals.weapon)
    local ped = PlayerPedId()
    if not DoesEntityExist(ped) then goto continue end

    for i = 1, #Config.IllegalWeapons do
      local hash = GetHashKey(Config.IllegalWeapons[i])
      if HasPedGotWeapon(ped, hash, false) then
        sendDetection('illegal_weapon_spawn', 3, { weapon = Config.IllegalWeapons[i] })
        RemoveWeaponFromPed(ped, hash)
      end
    end

    ::continue::
  end
end)

CreateThread(function()
  while true do
    Wait(Config.CheckIntervals.heartbeat)
    if not playerToken then goto continue end

    local ped = PlayerPedId()
    local coords = GetEntityCoords(ped)
    TriggerServerEvent('cloudshield:heartbeat', {
      token = playerToken,
      position = { x = coords.x, y = coords.y, z = coords.z },
      ts = GetGameTimer()
    })

    ::continue::
  end
end)
