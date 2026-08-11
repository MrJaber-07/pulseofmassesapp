using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Domain.Entities
{
    public class Booth
    {
        public int Id { get; set; }
        public int BoothNumber { get; set; }
        public int VillageId { get; set; }
        public Village Village { get; set; } = null!;
        public ICollection<Voter> Voters { get; set; } = new List<Voter>();
    }
}
