Config = {}

Config.ServerId = 'main-fivem-01'
Config.PanelApiUrl = 'http://127.0.0.1:4000/api/fivem'
Config.PanelApiKey = 'CHANGE_ME_FIVEM_KEY'

Config.CheckIntervals = {
  movement = 1000,
  weapon = 800,
  heartbeat = 3000,
  actionPoll = 5000
}

Config.Limits = {
  maxSpeed = 12.5,
  maxTeleportDistance = 120.0,
  maxHeightDelta = 8.0,
  autoBanFlags = 8,
  warningFlags = 4
}

Config.IllegalWeapons = {
  'WEAPON_RAILGUN',
  'WEAPON_MINIGUN',
  'WEAPON_RPG',
  'WEAPON_HOMINGLAUNCHER',
  'WEAPON_COMPACTLAUNCHER'
}

Config.Replay = {
  maxPoints = 240,
  sendEveryTicks = 2
}
