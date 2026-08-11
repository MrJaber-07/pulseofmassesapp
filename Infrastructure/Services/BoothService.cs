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
    public class BoothService : IBoothService
    {
        private readonly IUnitOfWork _unitOfWork;

        public BoothService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IEnumerable<BoothDto>> GetAllAsync()
        {
            var booths = await _unitOfWork.Repository<Booth>().GetAllAsync();

            return booths.Select(b => new BoothDto(
                b.Id,
                b.BoothNumber,
                b.VillageId,
                b.Village?.Name
            ));
        }

        public async Task<BoothDto> GetByIdAsync(int id)
        {
            var b = await _unitOfWork.Repository<Booth>().GetByIdAsync(id);

            return new BoothDto(
                b.Id,
                b.BoothNumber,
                b.VillageId,
                b.Village?.Name
            );
        }

        public async Task<IEnumerable<BoothDto>> GetByVillageIdAsync(int villageId)
        {
            var booths = await _unitOfWork.Repository<Booth>().GetAllAsync();

            return booths
                .Where(b => b.VillageId == villageId)
                .Select(b => new BoothDto(
                    b.Id,
                    b.BoothNumber,
                    b.VillageId,
                    b.Village?.Name
                ));
        }

        public async Task<int> CreateAsync(CreateBoothDto dto)
        {
            var booth = new Booth
            {
                BoothNumber = dto.BoothNumber,
                VillageId = dto.VillageId
            };

            await _unitOfWork.Repository<Booth>().AddAsync(booth);
            await _unitOfWork.Commit();

            return booth.Id;
        }

        public async Task UpdateAsync(int id, UpdateBoothDto dto)
        {
            var booth = await _unitOfWork.Repository<Booth>().GetByIdAsync(id);

            booth.BoothNumber = dto.BoothNumber;
            booth.VillageId = dto.VillageId;

            await _unitOfWork.Repository<Booth>().UpdateAsync(booth);
            await _unitOfWork.Commit();
        }

        public async Task DeleteAsync(int id)
        {
            await _unitOfWork.Repository<Booth>().DeleteAsync(id);
            await _unitOfWork.Commit();
        }
    }
}
