using Application.DTOs;
using Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Services
{
    public interface IAnalyticsService
    {
        Task<DashboardStatsDto> GetDashboardStatsAsync();
        Task<List<PartyVoteShareDto>> GetPartyWiseVoteShareAsync(int? boothId = null);
        Task<List<PoliticalParty>> GetPartiesAsync();
    }
}
