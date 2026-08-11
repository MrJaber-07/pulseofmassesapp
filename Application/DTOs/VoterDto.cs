using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.DTOs
{
    public record VoterDto(
        int Id,
        string EPICNo,
        int SrNo,
        string FullName,
        string? FatherOrHusbandName,
        string? Surname,
        string? HouseNo,
        int Age,
        string Gender,
        string Status,
        string? Reason,
        int BoothId,
        string? VillageName,
        int? BoothNumber,
        int? SubCasteId,
        string? SubCasteName,
        string? CasteName
    );

    public record CreateVoterDto(
        string EPICNo,
        int SrNo,
        string FullName,
        string? FatherOrHusbandName,
        string? Surname,
        string? HouseNo,
        int Age,
        string Gender,
        string Status,
        string? Reason,
        int BoothId,
        int? SubCasteId
    );

    public record UpdateVoterDto(
        int Id,
        string EPICNo,
        int SrNo,
        string FullName,
        string? FatherOrHusbandName,
        string? Surname,
        string? HouseNo,
        int Age,
        string Gender,
        string Status,
        string? Reason,
        int BoothId,
        int? SubCasteId
    );
}
