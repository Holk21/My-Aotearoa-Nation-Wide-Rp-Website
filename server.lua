local URL = GetConvar('aotearoa_status_url', '')
local KEY = GetConvar('aotearoa_status_key', '')

local function send(state, note)
  if URL == '' or KEY == '' then return end
  PerformHttpRequest(URL, function() end, 'POST', json.encode({
    state = state,
    note = note or '',
    players = #GetPlayers(),
    max = GetConvarInt('sv_maxclients', 48),
  }), { ['Content-Type'] = 'application/json', ['x-api-key'] = KEY })
end

-- Heartbeat every minute. If it stops, the website shows "Offline" (crash detection).
CreateThread(function()
  Wait(5000)
  while true do
    send('online')
    Wait(60000)
  end
end)

-- txAdmin scheduled restart warnings
AddEventHandler('txAdmin:events:scheduledRestart', function(data)
  if data and data.secondsRemaining and data.secondsRemaining <= 300 then
    send('restarting', 'Scheduled restart in ' .. math.ceil(data.secondsRemaining / 60) .. ' min')
  end
end)

-- Restart or shutdown started from txAdmin
AddEventHandler('txAdmin:events:serverShuttingDown', function()
  send('restarting', 'Server is restarting')
end)
