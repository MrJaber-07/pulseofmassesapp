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
 Task<IEnumerable<VoterDto>> GetAllAsync();
    Task<VoterDto> GetByIdAsync(int id);
    Task<PagedResultDto<VoterDto>> MasterSearchAsync(VoterSearchRequestDto request);
    Task<int> CreateAsync(CreateVoterDto dto);
    Task UpdateAsync(int id, UpdateVoterDto dto);
    Task DeleteAsync(int id);
    }
}
