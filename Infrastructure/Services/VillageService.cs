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
    public class VillageService : IVillageService
    {
        private readonly IUnitOfWork _unitOfWork;

        public VillageService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IEnumerable<VillageDto>> GetAllAsync()
        {
            var villages = await _unitOfWork.Repository<Village>().GetAllAsync();

            return villages.Select(v => new VillageDto(
                v.Id,
                v.Name,
                v.Booths?.Select(b => new BoothDto(b.Id, b.BoothNumber, b.VillageId, v.Name))
            ));
        }

        public async Task<VillageDto> GetByIdAsync(int id)
        {
            var village = await _unitOfWork.Repository<Village>().GetByIdAsync(id);

            return new VillageDto(
                village.Id,
                village.Name,
                village.Booths?.Select(b => new BoothDto(b.Id, b.BoothNumber, b.VillageId, village.Name))
            );
        }

        public async Task<int> CreateAsync(CreateVillageDto dto)
        {
            var village = new Village
            {
                Name = dto.Name
            };

            await _unitOfWork.Repository<Village>().AddAsync(village);
            await _unitOfWork.Commit();

            return village.Id;
        }

        public async Task UpdateAsync(int id, UpdateVillageDto dto)
        {
            var village = await _unitOfWork.Repository<Village>().GetByIdAsync(id);

            village.Name = dto.Name;

            await _unitOfWork.Repository<Village>().UpdateAsync(village);
            await _unitOfWork.Commit();
        }

        public async Task DeleteAsync(int id)
        {
            await _unitOfWork.Repository<Village>().DeleteAsync(id);
            await _unitOfWork.Commit();
        }
    }
}
