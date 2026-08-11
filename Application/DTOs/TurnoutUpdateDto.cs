using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.DTOs
{
    public class TurnoutUpdateDto
    {
        public int BoothId { get; set; }
        public int TotalVoters { get; set; }
        public int VotedCount { get; set; }
        public double Percentage { get; set; }
        public DateTime Timestamp { get; set; }
    }
}
