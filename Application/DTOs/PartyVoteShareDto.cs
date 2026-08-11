using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.DTOs
{
    public class PartyVoteShareDto
    {
        public int PartyId { get; set; }
        public string PartyName { get; set; } = string.Empty;
        public string ColorHex { get; set; } = "#000000";
        public int VoteCount { get; set; }
        public double SharePercentage { get; set; }
    }
}
