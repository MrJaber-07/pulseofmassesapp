using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.DTOs
{
    public class VoterImportRowDto
    {
        public string VillageName { get; set; } = string.Empty;
        public int BoothNumber { get; set; }
        public int SrNo { get; set; }
        public string EPICNo { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string? FatherOrHusbandName { get; set; }
        public string? Surname { get; set; }
        public string? CasteName { get; set; }
        public string? SubCasteName { get; set; }
        public string? HouseNo { get; set; }
        public int Age { get; set; }
        public string Gender { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public string? Reason { get; set; }
    }
}
