using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Domain.Entities
{
    public class VoterDataByPdf
    {
        public int Id { get; set; } // Primary Key
        public int SerialNumber { get; set; }
        public string? EpicNumber { get; set; }
        public string? FullName { get; set; }
        public string? RelativeName { get; set; }
        public string? RelationType { get; set; }
        public string? HouseNumber { get; set; }
        public int Age { get; set; }
        public string? Gender { get; set; }

        // Document-level headers applied to all voters in the list[cite: 1]
        public string? Village { get; set; }
        public string? Booth { get; set; }
    }
}
