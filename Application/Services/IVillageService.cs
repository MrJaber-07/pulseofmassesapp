using Application.DTOs;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Services
{
    public interface IVillageService
    {
        Task<IEnumerable<VillageDto>> GetAllAsync();
        Task<VillageDto> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateVillageDto dto);
        Task UpdateAsync(int id, UpdateVillageDto dto);
        Task DeleteAsync(int id);
    }
}
