using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Domain.Entities
{
    public class Voter
    {
        public int Id { get; set; }
        public string EPICNo { get; set; } = string.Empty;
        public int SrNo { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string? FatherOrHusbandName { get; set; }
        public string? Surname { get; set; }
        public string? HouseNo { get; set; }
        public int Age { get; set; }
        public string Gender { get; set; } = string.Empty;
        public string Status { get; set; } = "Active";
        public string? Reason { get; set; }

        public int BoothId { get; set; }
        public Booth Booth { get; set; } = null!;

        public int? SubCasteId { get; set; }
        public SubCaste? SubCaste { get; set; }
    }
}
