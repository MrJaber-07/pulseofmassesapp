using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Domain.Entities
{
    public class SubCaste
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public int CasteId { get; set; }
        public Caste Caste { get; set; } = null!;
        public ICollection<Voter> Voters { get; set; } = new List<Voter>();
    }
}
