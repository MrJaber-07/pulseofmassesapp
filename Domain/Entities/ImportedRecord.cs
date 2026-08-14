using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Domain.Entities
{
    public class ImportedRecord
    {
        public int Id { get; set; }
        public string Column1 { get; set; }
        public string Column2 { get; set; }
        public decimal Column3 { get; set; }
        public DateTime ImportedAt { get; set; } = DateTime.UtcNow;
    }
}
