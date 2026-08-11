using API.Hubs;
using Application.Services;
using Microsoft.AspNetCore.SignalR;

namespace API.Services
{
    public class TurnoutHubService : ITurnoutHubService
    {
        private readonly IHubContext<TurnoutHub> _hubContext;

        public TurnoutHubService(IHubContext<TurnoutHub> hubContext)
        {
            _hubContext = hubContext;
        }

        public async Task BroadcastTurnoutUpdateAsync(object data)
        {
            await _hubContext.Clients.All.SendAsync("ReceiveGlobalTurnoutUpdate", data);
        }

        public async Task NotifyBoothGroupAsync(int boothId, object data)
        {
            await _hubContext.Clients.Group($"Booth_{boothId}").SendAsync("ReceiveTurnoutUpdate", data);
        }
    }
}