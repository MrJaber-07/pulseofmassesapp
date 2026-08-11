using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.DTOs
{
    public record BoothDto(
        int Id,
        int BoothNumber,
        int VillageId,
        string? VillageName
    );

    public record CreateBoothDto(
        int BoothNumber,
        int VillageId
    );

    public record UpdateBoothDto(
        int Id,
        int BoothNumber,
        int VillageId
    );
}
