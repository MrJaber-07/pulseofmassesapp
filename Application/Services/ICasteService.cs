using Application.DTOs;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Services
{
    public interface ICasteService
    {
        Task<IEnumerable<CasteDto>> GetAllAsync();
        Task<CasteDto> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateCasteDto dto);
        Task UpdateAsync(int id, UpdateCasteDto dto);
        Task DeleteAsync(int id);
    }
}
