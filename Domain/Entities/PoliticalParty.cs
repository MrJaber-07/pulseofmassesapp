using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Domain.Entities
{
    public class PoliticalParty
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty; // e.g., "Party A", "Party B"
        public string Code { get; set; } = string.Empty; // e.g., "PTY-A"
        public string ColorHex { get; set; } = "#1976d2"; // For chart UI styling
    }
}
