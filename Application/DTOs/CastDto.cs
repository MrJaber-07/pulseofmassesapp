using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.DTOs
{
    public record CasteDto(
       int Id,
       string Name,
       IEnumerable<SubCasteDto>? SubCastes
   );

    public record CreateCasteDto(
        string Name
    );

    public record UpdateCasteDto(
        int Id,
        string Name
    );
}
