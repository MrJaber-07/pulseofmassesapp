using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Domain.Entities
{
    public class Village
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public ICollection<Booth> Booths { get; set; } = new List<Booth>();
    }
}
