using Application.Abstractions;
using Application.DTOs;
using Application.Services;
using Domain.Entities;
using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using System.Linq;
using System.Text;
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

            var voters = await votersQuery.Select(v => v.Age).ToListAsync();
            var ageStats = new List<ChartDataDto>
        {
            new() { Label = "18-25 Yrs", Value = voters.Count(a => a >= 18 && a <= 25) },
            new() { Label = "26-35 Yrs", Value = voters.Count(a => a >= 26 && a <= 35) },
            new() { Label = "36-50 Yrs", Value = voters.Count(a => a >= 36 && a <= 50) },
            new() { Label = "51-65 Yrs", Value = voters.Count(a => a >= 51 && a <= 65) },
            new() { Label = "65+ Yrs", Value = voters.Count(a => a > 65) }
        };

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
    }
}
