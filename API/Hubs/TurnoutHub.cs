using DocumentFormat.OpenXml.InkML;
using DocumentFormat.OpenXml.Spreadsheet;
using Microsoft.AspNetCore.SignalR;

namespace API.Hubs
{
    public class TurnoutHub : Hub
    {
        public async Task JoinBoothGroup(int boothId)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, $"Booth_{boothId}");
        }

        public async Task LeaveBoothGroup(int boothId)
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"Booth_{boothId}");
        }
    }
}
