using Application.DTOs;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Services
{
    public interface IBoothService
    {
        Task<IEnumerable<BoothDto>> GetAllAsync();
        Task<BoothDto> GetByIdAsync(int id);
        Task<IEnumerable<BoothDto>> GetByVillageIdAsync(int villageId);
        Task<int> CreateAsync(CreateBoothDto dto);
        Task UpdateAsync(int id, UpdateBoothDto dto);
        Task DeleteAsync(int id);
    }
}
