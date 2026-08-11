using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.DTOs
{
    public record VoterSearchRequestDto
    {
        public string? SearchTerm { get; set; }
        public int? VillageId { get; set; }
        public int? BoothId { get; set; }
        public int? CasteId { get; set; }
        public int? SubCasteId { get; set; }
        public string? Gender { get; set; }
        public string? Status { get; set; }
        public int? MinAge { get; set; }
        public int? MaxAge { get; set; }
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
        public string? SortBy { get; set; } = "FullName";
        public bool IsDescending { get; set; } = false;
    }

    public record PagedResultDto<T>(
        IEnumerable<T> Items,
        int TotalCount,
        int PageNumber,
        int PageSize,
        int TotalPages
    );
}
