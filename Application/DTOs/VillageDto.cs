using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.DTOs
{
    public record VillageDto(
     int Id,
     string Name,
     IEnumerable<BoothDto>? Booths // Uses BoothDto from BoothDtos.cs automatically
 );

    public record CreateVillageDto(
        string Name
    );

    public record UpdateVillageDto(
        int Id,
        string Name
    );
}
