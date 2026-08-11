using Application.Abstractions;
using Application.DTOs;
using Application.Services;
using Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Infrastructure.Services
{
    public class CasteService : ICasteService
    {
        private readonly IUnitOfWork _unitOfWork;

        public CasteService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IEnumerable<CasteDto>> GetAllAsync()
        {
            var castes = await _unitOfWork.Repository<Caste>().GetAllAsync();

            return castes.Select(c => new CasteDto(
                c.Id,
                c.Name,
                c.SubCastes?.Select(sc => new SubCasteDto(sc.Id, sc.Name, sc.CasteId, c.Name))
            ));
        }

        public async Task<CasteDto> GetByIdAsync(int id)
        {
            var caste = await _unitOfWork.Repository<Caste>().GetByIdAsync(id);

            return new CasteDto(
                caste.Id,
                caste.Name,
                caste.SubCastes?.Select(sc => new SubCasteDto(sc.Id, sc.Name, sc.CasteId, caste.Name))
            );
        }

        public async Task<int> CreateAsync(CreateCasteDto dto)
        {
            var caste = new Caste
            {
                Name = dto.Name
            };

            await _unitOfWork.Repository<Caste>().AddAsync(caste);
            await _unitOfWork.Commit();

            return caste.Id;
        }

        public async Task UpdateAsync(int id, UpdateCasteDto dto)
        {
            var caste = await _unitOfWork.Repository<Caste>().GetByIdAsync(id);

            caste.Name = dto.Name;

            await _unitOfWork.Repository<Caste>().UpdateAsync(caste);
            await _unitOfWork.Commit();
        }

        public async Task DeleteAsync(int id)
        {
            await _unitOfWork.Repository<Caste>().DeleteAsync(id);
            await _unitOfWork.Commit();
        }
    }
}