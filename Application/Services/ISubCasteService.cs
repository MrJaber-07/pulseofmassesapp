using Application.DTOs;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Services
{
    public interface ISubCasteService
    {
        Task<IEnumerable<SubCasteDto>> GetAllAsync();
        Task<SubCasteDto> GetByIdAsync(int id);
        Task<IEnumerable<SubCasteDto>> GetByCasteIdAsync(int casteId);
        Task<int> CreateAsync(CreateSubCasteDto dto);
        Task UpdateAsync(int id, UpdateSubCasteDto dto);
        Task DeleteAsync(int id);
    }
}
