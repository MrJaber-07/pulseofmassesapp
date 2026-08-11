using Application.DTOs;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Services
{
    public interface IVoterService
    {
        Task<PagedResultDto<VoterDto>> MasterSearchAsync(VoterSearchRequestDto request);
        Task<IEnumerable<VoterDto>> GetAllAsync();
        Task<VoterDto?> GetByIdAsync(int id);
        Task<VoterDto?> GetByEpicAsync(string epicNo);
        Task<int> CreateAsync(CreateVoterDto dto);

        // Updated to accept optional preferredPartyId parameter
        Task<TurnoutUpdateDto?> MarkVotedAsync(int id, int? preferredPartyId = null);

        Task UpdateAsync(int id, UpdateVoterDto dto);
        Task DeleteAsync(int id);
    }
}