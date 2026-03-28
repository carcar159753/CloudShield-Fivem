fx_version 'cerulean'
game 'gta5'

name 'cloudshield-anticheat'
author 'CloudShield'
description 'Advanced anticheat with backend integration'
version '1.0.0'

lua54 'yes'

shared_scripts {
  'config.lua'
}

client_scripts {
  'client.lua'
}

server_scripts {
  'server.lua'
}
