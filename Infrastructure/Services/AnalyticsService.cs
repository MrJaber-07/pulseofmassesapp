using Application.Abstractions;
using Application.DTOs;
using Application.Services;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Infrastructure.Services
{
    public class AnalyticsService : IAnalyticsService
    {
        private readonly IUnitOfWork _unitOfWork;

        public AnalyticsService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<DashboardStatsDto> GetDashboardStatsAsync()
        {
            var votersQuery = _unitOfWork.Repository<Voter>().GetQueryable().AsNoTracking();

            var totalVoters = await votersQuery.CountAsync();

            var genderStats = await votersQuery
                .GroupBy(v => v.Gender)
                .Select(g => new ChartDataDto { Label = g.Key ?? "Unknown", Value = g.Count() })
                .ToListAsync();

            var statusStats = await votersQuery
                .GroupBy(v => v.Status)
                .Select(g => new ChartDataDto { Label = g.Key ?? "Active", Value = g.Count() })
                .ToListAsync();

            var villageStats = await votersQuery
                .Where(v => v.Booth != null && v.Booth.Village != null)
                .GroupBy(v => v.Booth!.Village!.Name)
                .Select(g => new ChartDataDto { Label = g.Key, Value = g.Count() })
                .OrderByDescending(x => x.Value)
                .Take(10)
                .ToListAsync();

            var casteStats = await votersQuery
                .Where(v => v.SubCaste != null && v.SubCaste.Caste != null)
                .GroupBy(v => v.SubCaste!.Caste!.Name)
                .Select(g => new ChartDataDto { Label = g.Key, Value = g.Count() })
                .OrderByDescending(x => x.Value)
                .ToListAsync();

            var ageStats = await votersQuery
                .GroupBy(v => v.Age >= 18 && v.Age <= 25 ? "18-25 Yrs" :
                              v.Age >= 26 && v.Age <= 35 ? "26-35 Yrs" :
                              v.Age >= 36 && v.Age <= 50 ? "36-50 Yrs" :
                              v.Age >= 51 && v.Age <= 65 ? "51-65 Yrs" : "65+ Yrs")
                .Select(g => new ChartDataDto { Label = g.Key, Value = g.Count() })
                .ToListAsync();

            return new DashboardStatsDto
            {
                TotalVoters = totalVoters,
                GenderDistribution = genderStats,
                StatusBreakdown = statusStats,
                VillageWiseVoters = villageStats,
                CasteWiseVoters = casteStats,
                AgeDemographics = ageStats
            };
        }

        // Party-Wise Preference Analytics Logic
        public async Task<List<PartyVoteShareDto>> GetPartyWiseVoteShareAsync(int? boothId = null)
        {
            var query = _unitOfWork.Repository<Voter>().GetQueryable().AsNoTracking();

            if (boothId.HasValue)
                query = query.Where(v => v.BoothId == boothId.Value);

            var totalSample = await query.CountAsync(v => v.PreferredPartyId != null);
            if (totalSample == 0) return new List<PartyVoteShareDto>();

            return await query
                .Where(v => v.PreferredPartyId != null)
                .GroupBy(v => v.PreferredParty!)
                .Select(g => new PartyVoteShareDto
                {
                    PartyId = g.Key.Id,
                    PartyName = g.Key.Name,
                    ColorHex = g.Key.ColorHex,
                    VoteCount = g.Count(),
                    SharePercentage = Math.Round((double)g.Count() / totalSample * 100, 2)
                })
                .OrderByDescending(p => p.VoteCount)
                .ToListAsync();
        }

        // Master Lookup Query for Political Parties
        public async Task<List<PoliticalParty>> GetPartiesAsync()
        {
            return await _unitOfWork.Repository<PoliticalParty>()
                .GetQueryable()
                .AsNoTracking()
                .ToListAsync();
        }
    }
}