using Application.DTOs;
using Application.Services;
using Domain.Entities;
using Infrastructure.Data;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using Microsoft.EntityFrameworkCore;
using System.Threading.Tasks;

namespace Infrastructure.Services
{



    public class VoterImportProcessor : IVoterImportProcessor
    {
        private readonly ApplicationDbContext _context;
        private readonly IMasterDataResolverService _resolver;

        public VoterImportProcessor(ApplicationDbContext context, IMasterDataResolverService resolver)
        {
            _context = context;
            _resolver = resolver;
        }

        public async Task<ImportResultDto> ProcessAsync(List<VoterImportRowDto> rows)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                var voters = new List<Voter>();
                var skippedEpics = new List<string>();

                var epicsInBatch = rows
                    .Select(r => r.EPICNo)
                    .Where(e => !string.IsNullOrWhiteSpace(e))
                    .Distinct()
                    .ToList();

                var existingEpics = await _context.Voters
                    .Where(v => epicsInBatch.Contains(v.EPICNo))
                    .Select(v => v.EPICNo)
                    .ToListAsync();

                var existingSet = new HashSet<string>(existingEpics, StringComparer.OrdinalIgnoreCase);
                var seenInThisBatch = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

                foreach (var row in rows)
                {
                    if (string.IsNullOrWhiteSpace(row.EPICNo)) continue;

                    // already in DB, or duplicated within the same file
                    if (existingSet.Contains(row.EPICNo) || !seenInThisBatch.Add(row.EPICNo))
                    {
                        skippedEpics.Add(row.EPICNo);
                        continue;
                    }

                    var villageId = await _resolver.GetOrCreateVillageIdAsync(row.VillageName);
                    var boothId = await _resolver.GetOrCreateBoothIdAsync(villageId, row.BoothNumber);
                    var casteId = await _resolver.GetOrCreateCasteIdAsync(row.CasteName);
                    var subCasteId = await _resolver.GetOrCreateSubCasteIdAsync(row.SubCasteName, casteId);

                    voters.Add(new Voter
                    {
                        EPICNo = row.EPICNo,
                        SrNo = row.SrNo,
                        FullName = row.FullName,
                        FatherOrHusbandName = row.FatherOrHusbandName,
                        Surname = row.Surname,
                        HouseNo = row.HouseNo,
                        Age = row.Age,
                        Gender = row.Gender,
                        Status = string.IsNullOrWhiteSpace(row.Status) ? "Active" : row.Status,
                        Reason = row.Reason,
                        BoothId = boothId,
                        SubCasteId = subCasteId
                    });
                }

                await _context.Voters.AddRangeAsync(voters);
                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return new ImportResultDto
                {
                    Imported = voters.Count,
                    Skipped = skippedEpics.Count,
                    SkippedEpicNumbers = skippedEpics
                };
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }
    }








    //public class VoterImportProcessor : IVoterImportProcessor
    //{
    //    private readonly ApplicationDbContext _context;
    //    private readonly IMasterDataResolverService _resolver;

    //    public VoterImportProcessor(ApplicationDbContext context, IMasterDataResolverService resolver)
    //    {
    //        _context = context;
    //        _resolver = resolver;
    //    }

    //    public async Task<int> ProcessAsync(List<VoterImportRowDto> rows)
    //    {
    //        using var transaction = await _context.Database.BeginTransactionAsync();
    //        try
    //        {
    //            var voters = new List<Voter>();

    //            foreach (var row in rows)
    //            {
    //                if (string.IsNullOrWhiteSpace(row.EPICNo)) continue; // skip junk/blank rows

    //                var villageId = await _resolver.GetOrCreateVillageIdAsync(row.VillageName);
    //                var boothId = await _resolver.GetOrCreateBoothIdAsync(villageId, row.BoothNumber);
    //                var casteId = await _resolver.GetOrCreateCasteIdAsync(row.CasteName);
    //                var subCasteId = await _resolver.GetOrCreateSubCasteIdAsync(row.SubCasteName, casteId);

    //                voters.Add(new Voter
    //                {
    //                    EPICNo = row.EPICNo,
    //                    SrNo = row.SrNo,
    //                    FullName = row.FullName,
    //                    FatherOrHusbandName = row.FatherOrHusbandName,
    //                    Surname = row.Surname,
    //                    HouseNo = row.HouseNo,
    //                    Age = row.Age,
    //                    Gender = row.Gender,
    //                    Status = string.IsNullOrWhiteSpace(row.Status) ? "Active" : row.Status,
    //                    Reason = row.Reason,
    //                    BoothId = boothId,
    //                    SubCasteId = subCasteId
    //                });
    //            }

    //            await _context.Voters.AddRangeAsync(voters);
    //            await _context.SaveChangesAsync();

    //            await transaction.CommitAsync();
    //            return voters.Count;
    //        }
    //        catch
    //        {
    //            await transaction.RollbackAsync();
    //            throw;
    //        }
    //    }
    //}
}
