using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.DTOs
{
    public class ChartDataDto
    {
        public string Label { get; set; } = string.Empty;
        public int Value { get; set; }
    }

    public class DashboardStatsDto
    {
        public int TotalVoters { get; set; }
        public List<ChartDataDto> GenderDistribution { get; set; } = new();
        public List<ChartDataDto> StatusBreakdown { get; set; } = new();
        public List<ChartDataDto> VillageWiseVoters { get; set; } = new();
        public List<ChartDataDto> CasteWiseVoters { get; set; } = new();
        public List<ChartDataDto> AgeDemographics { get; set; } = new();
    }
}
