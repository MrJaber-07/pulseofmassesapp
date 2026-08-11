using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.DTOs
{
    public record SubCasteDto(
       int Id,
       string Name,
       int CasteId,
       string? CasteName
   );

    public record CreateSubCasteDto(
        string Name,
        int CasteId
    );

    public record UpdateSubCasteDto(
        int Id,
        string Name,
        int CasteId
    );
}
