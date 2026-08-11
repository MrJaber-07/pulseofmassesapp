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
    public class SubCasteService : ISubCasteService
    {
        private readonly IUnitOfWork _unitOfWork;

        public SubCasteService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IEnumerable<SubCasteDto>> GetAllAsync()
        {
            var subCastes = await _unitOfWork.Repository<SubCaste>().GetAllAsync();

            return subCastes.Select(sc => new SubCasteDto(
                sc.Id,
                sc.Name,
                sc.CasteId,
                sc.Caste?.Name
            ));
        }

        public async Task<SubCasteDto> GetByIdAsync(int id)
        {
            var sc = await _unitOfWork.Repository<SubCaste>().GetByIdAsync(id);

            return new SubCasteDto(
                sc.Id,
                sc.Name,
                sc.CasteId,
                sc.Caste?.Name
            );
        }

        public async Task<IEnumerable<SubCasteDto>> GetByCasteIdAsync(int casteId)
        {
            var subCastes = await _unitOfWork.Repository<SubCaste>().GetAllAsync();

            return subCastes
                .Where(sc => sc.CasteId == casteId)
                .Select(sc => new SubCasteDto(
                    sc.Id,
                    sc.Name,
                    sc.CasteId,
                    sc.Caste?.Name
                ));
        }

        public async Task<int> CreateAsync(CreateSubCasteDto dto)
        {
            var subCaste = new SubCaste
            {
                Name = dto.Name,
                CasteId = dto.CasteId
            };

            await _unitOfWork.Repository<SubCaste>().AddAsync(subCaste);
            await _unitOfWork.Commit();

            return subCaste.Id;
        }

        public async Task UpdateAsync(int id, UpdateSubCasteDto dto)
        {
            var subCaste = await _unitOfWork.Repository<SubCaste>().GetByIdAsync(id);

            subCaste.Name = dto.Name;
            subCaste.CasteId = dto.CasteId;

            await _unitOfWork.Repository<SubCaste>().UpdateAsync(subCaste);
            await _unitOfWork.Commit();
        }

        public async Task DeleteAsync(int id)
        {
            await _unitOfWork.Repository<SubCaste>().DeleteAsync(id);
            await _unitOfWork.Commit();
        }
    }
}
