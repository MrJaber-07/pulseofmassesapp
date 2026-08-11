using Application.Abstractions;
using Application.DTOs;
using Application.Services;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Infrastructure.Services
{
    public class VoterService : IVoterService
    {
        private readonly IUnitOfWork _unitOfWork;

        public VoterService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<PagedResultDto<VoterDto>> MasterSearchAsync(VoterSearchRequestDto request)
        {
            var query = _unitOfWork.Repository<Voter>()
                .GetQueryable()
                .Include(v => v.Booth).ThenInclude(b => b.Village)
                .Include(v => v.SubCaste).ThenInclude(sc => sc.Caste)
                .AsNoTracking();

            // 1. Global Search Term
            if (!string.IsNullOrWhiteSpace(request.SearchTerm))
            {
                var term = request.SearchTerm.Trim().ToLower();

                query = query.Where(v =>
                    v.EPICNo.ToLower().Contains(term) ||
                    v.FullName.ToLower().Contains(term) ||
                    (v.FatherOrHusbandName != null && v.FatherOrHusbandName.ToLower().Contains(term)) ||
                    (v.Surname != null && v.Surname.ToLower().Contains(term)) ||
                    (v.HouseNo != null && v.HouseNo.ToLower().Contains(term)) ||
                    v.Booth.Village.Name.ToLower().Contains(term) ||
                    (v.SubCaste != null && v.SubCaste.Name.ToLower().Contains(term)) ||
                    (v.SubCaste != null && v.SubCaste.Caste.Name.ToLower().Contains(term))
                );
            }

            // 2. Specific Field Filters
            if (request.VillageId.HasValue)
                query = query.Where(v => v.Booth.VillageId == request.VillageId.Value);

            if (request.BoothId.HasValue)
                query = query.Where(v => v.BoothId == request.BoothId.Value);

            if (request.CasteId.HasValue)
                query = query.Where(v => v.SubCaste != null && v.SubCaste.CasteId == request.CasteId.Value);

            if (request.SubCasteId.HasValue)
                query = query.Where(v => v.SubCasteId == request.SubCasteId.Value);

            if (!string.IsNullOrWhiteSpace(request.Gender))
                query = query.Where(v => v.Gender.ToLower() == request.Gender.Trim().ToLower());

            if (!string.IsNullOrWhiteSpace(request.Status))
                query = query.Where(v => v.Status.ToLower() == request.Status.Trim().ToLower());

            if (request.MinAge.HasValue)
                query = query.Where(v => v.Age >= request.MinAge.Value);

            if (request.MaxAge.HasValue)
                query = query.Where(v => v.Age <= request.MaxAge.Value);

            // 3. Dynamic Sorting
            query = request.SortBy?.ToLower() switch
            {
                "epicno" => request.IsDescending ? query.OrderByDescending(v => v.EPICNo) : query.OrderBy(v => v.EPICNo),
                "age" => request.IsDescending ? query.OrderByDescending(v => v.Age) : query.OrderBy(v => v.Age),
                "srno" => request.IsDescending ? query.OrderByDescending(v => v.SrNo) : query.OrderBy(v => v.SrNo),
                "houseno" => request.IsDescending ? query.OrderByDescending(v => v.HouseNo) : query.OrderBy(v => v.HouseNo),
                _ => request.IsDescending ? query.OrderByDescending(v => v.FullName) : query.OrderBy(v => v.FullName)
            };

            // 4. Pagination
            var totalCount = await query.CountAsync();
            var pageNumber = request.PageNumber < 1 ? 1 : request.PageNumber;
            var pageSize = request.PageSize < 1 ? 10 : request.PageSize;

            var items = await query
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .Select(v => new VoterDto(
                    v.Id,
                    v.EPICNo,
                    v.SrNo,
                    v.FullName,
                    v.FatherOrHusbandName,
                    v.Surname,
                    v.HouseNo,
                    v.Age,
                    v.Gender,
                    v.Status,
                    v.Reason,
                    v.BoothId,
                    v.Booth.Village.Name,
                    v.Booth.BoothNumber,
                    v.SubCasteId,
                    v.SubCaste != null ? v.SubCaste.Name : null,
                    v.SubCaste != null && v.SubCaste.Caste != null ? v.SubCaste.Caste.Name : null
                ))
                .ToListAsync();

            var totalPages = (int)Math.Ceiling(totalCount / (double)pageSize);

            return new PagedResultDto<VoterDto>(items, totalCount, pageNumber, pageSize, totalPages);
        }

        public async Task<IEnumerable<VoterDto>> GetAllAsync()
        {
            var voters = await _unitOfWork.Repository<Voter>()
                .GetQueryable()
                .Include(v => v.Booth).ThenInclude(b => b.Village)
                .Include(v => v.SubCaste).ThenInclude(sc => sc.Caste)
                .AsNoTracking()
                .ToListAsync();

            return voters.Select(v => new VoterDto(
                v.Id,
                v.EPICNo,
                v.SrNo,
                v.FullName,
                v.FatherOrHusbandName,
                v.Surname,
                v.HouseNo,
                v.Age,
                v.Gender,
                v.Status,
                v.Reason,
                v.BoothId,
                v.Booth?.Village?.Name,
                v.Booth?.BoothNumber,
                v.SubCasteId,
                v.SubCaste?.Name,
                v.SubCaste?.Caste?.Name
            ));
        }

        public async Task<VoterDto?> GetByIdAsync(int id)
        {
            // Fixed: Added Includes so Village & Caste names are populated
            var v = await _unitOfWork.Repository<Voter>()
                .GetQueryable()
                .Include(v => v.Booth).ThenInclude(b => b.Village)
                .Include(v => v.SubCaste).ThenInclude(sc => sc.Caste)
                .AsNoTracking()
                .FirstOrDefaultAsync(v => v.Id == id);

            if (v == null) return null;

            return new VoterDto(
                v.Id,
                v.EPICNo,
                v.SrNo,
                v.FullName,
                v.FatherOrHusbandName,
                v.Surname,
                v.HouseNo,
                v.Age,
                v.Gender,
                v.Status,
                v.Reason,
                v.BoothId,
                v.Booth?.Village?.Name,
                v.Booth?.BoothNumber,
                v.SubCasteId,
                v.SubCaste?.Name,
                v.SubCaste?.Caste?.Name
            );
        }

        public async Task<VoterDto?> GetByEpicAsync(string epicNo)
        {
            if (string.IsNullOrWhiteSpace(epicNo)) return null;

            var cleanEpic = epicNo.Trim().ToLower();
            var v = await _unitOfWork.Repository<Voter>()
                .GetQueryable()
                .Include(v => v.Booth).ThenInclude(b => b.Village)
                .Include(v => v.SubCaste).ThenInclude(sc => sc.Caste)
                .AsNoTracking()
                .FirstOrDefaultAsync(v => v.EPICNo.ToLower() == cleanEpic);

            if (v == null) return null;

            return new VoterDto(
                v.Id,
                v.EPICNo,
                v.SrNo,
                v.FullName,
                v.FatherOrHusbandName,
                v.Surname,
                v.HouseNo,
                v.Age,
                v.Gender,
                v.Status,
                v.Reason,
                v.BoothId,
                v.Booth?.Village?.Name,
                v.Booth?.BoothNumber,
                v.SubCasteId,
                v.SubCaste?.Name,
                v.SubCaste?.Caste?.Name
            );
        }

        public async Task<int> CreateAsync(CreateVoterDto dto)
        {
            var voter = new Voter
            {
                EPICNo = dto.EPICNo,
                SrNo = dto.SrNo,
                FullName = dto.FullName,
                FatherOrHusbandName = dto.FatherOrHusbandName,
                Surname = dto.Surname,
                HouseNo = dto.HouseNo,
                Age = dto.Age,
                Gender = dto.Gender,
                Status = dto.Status,
                Reason = dto.Reason,
                BoothId = dto.BoothId,
                SubCasteId = dto.SubCasteId
            };

            await _unitOfWork.Repository<Voter>().AddAsync(voter);
            await _unitOfWork.Commit();

            return voter.Id;
        }

        // Fixed: Assigns PreferredPartyId if provided
        public async Task<TurnoutUpdateDto?> MarkVotedAsync(int id, int? preferredPartyId = null)
        {
            var voter = await _unitOfWork.Repository<Voter>().GetByIdAsync(id);
            if (voter == null || voter.IsVoted)
                return null;

            voter.IsVoted = true;
            voter.VotedTime = DateTime.UtcNow;

            if (preferredPartyId.HasValue)
            {
                voter.PreferredPartyId = preferredPartyId.Value;
            }

            await _unitOfWork.Repository<Voter>().UpdateAsync(voter);
            await _unitOfWork.Commit();

            var boothVotersQuery = _unitOfWork.Repository<Voter>()
                .GetQueryable()
                .Where(v => v.BoothId == voter.BoothId);

            var totalVoters = await boothVotersQuery.CountAsync();
            var votedCount = await boothVotersQuery.CountAsync(v => v.IsVoted);
            var percentage = totalVoters > 0 ? Math.Round((double)votedCount / totalVoters * 100, 2) : 0;

            return new TurnoutUpdateDto
            {
                BoothId = voter.BoothId,
                TotalVoters = totalVoters,
                VotedCount = votedCount,
                Percentage = percentage,
                Timestamp = voter.VotedTime ?? DateTime.UtcNow
            };
        }

        public async Task UpdateAsync(int id, UpdateVoterDto dto)
        {
            var voter = await _unitOfWork.Repository<Voter>().GetByIdAsync(id);

            voter.EPICNo = dto.EPICNo;
            voter.SrNo = dto.SrNo;
            voter.FullName = dto.FullName;
            voter.FatherOrHusbandName = dto.FatherOrHusbandName;
            voter.Surname = dto.Surname;
            voter.HouseNo = dto.HouseNo;
            voter.Age = dto.Age;
            voter.Gender = dto.Gender;
            voter.Status = dto.Status;
            voter.Reason = dto.Reason;
            voter.BoothId = dto.BoothId;
            voter.SubCasteId = dto.SubCasteId;

            await _unitOfWork.Repository<Voter>().UpdateAsync(voter);
            await _unitOfWork.Commit();
        }

        public async Task DeleteAsync(int id)
        {
            await _unitOfWork.Repository<Voter>().DeleteAsync(id);
            await _unitOfWork.Commit();
        }
    }
}