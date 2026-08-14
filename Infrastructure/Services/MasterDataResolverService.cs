using Application.Services;
using Domain.Entities;
using Infrastructure.Data;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services
{
    public class MasterDataResolverService : IMasterDataResolverService
    {
        private readonly ApplicationDbContext _context;

        private readonly Dictionary<string, int> _villageCache = new(StringComparer.OrdinalIgnoreCase);
        private readonly Dictionary<(int villageId, int boothNo), int> _boothCache = new();
        private readonly Dictionary<string, int> _casteCache = new(StringComparer.OrdinalIgnoreCase);
        private readonly Dictionary<(string name, int? casteId), int> _subCasteCache = new();

        public MasterDataResolverService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<int> GetOrCreateVillageIdAsync(string villageName)
        {
            var key = villageName.Trim();
            if (_villageCache.TryGetValue(key, out var cachedId))
                return cachedId;

            var existing = await _context.Villages
                .FirstOrDefaultAsync(v => v.Name.ToLower() == key.ToLower());

            if (existing != null)
            {
                _villageCache[key] = existing.Id;
                return existing.Id;
            }

            var village = new Village { Name = key };
            _context.Villages.Add(village);
            await _context.SaveChangesAsync(); // need Id immediately for Booth FK

            _villageCache[key] = village.Id;
            return village.Id;
        }

        public async Task<int> GetOrCreateBoothIdAsync(int villageId, int boothNumber)
        {
            var cacheKey = (villageId, boothNumber);
            if (_boothCache.TryGetValue(cacheKey, out var cachedId))
                return cachedId;

            var existing = await _context.Booths
                .FirstOrDefaultAsync(b => b.VillageId == villageId && b.BoothNumber == boothNumber);

            if (existing != null)
            {
                _boothCache[cacheKey] = existing.Id;
                return existing.Id;
            }

            var booth = new Booth { VillageId = villageId, BoothNumber = boothNumber };
            _context.Booths.Add(booth);
            await _context.SaveChangesAsync();

            _boothCache[cacheKey] = booth.Id;
            return booth.Id;
        }

        public async Task<int?> GetOrCreateCasteIdAsync(string? casteName)
        {
            if (string.IsNullOrWhiteSpace(casteName))
                return null;

            var key = casteName.Trim();
            if (_casteCache.TryGetValue(key, out var cachedId))
                return cachedId;

            var existing = await _context.Castes
                .FirstOrDefaultAsync(c => c.Name.ToLower() == key.ToLower());

            if (existing != null)
            {
                _casteCache[key] = existing.Id;
                return existing.Id;
            }

            var caste = new Caste { Name = key };
            _context.Castes.Add(caste);
            await _context.SaveChangesAsync();

            _casteCache[key] = caste.Id;
            return caste.Id;
        }

        public async Task<int?> GetOrCreateSubCasteIdAsync(string? subCasteName, int? casteId)
        {
            if (string.IsNullOrWhiteSpace(subCasteName))
                return null;

            var key = subCasteName.Trim();
            var cacheKey = (key.ToLowerInvariant(), casteId);
            if (_subCasteCache.TryGetValue(cacheKey, out var cachedId))
                return cachedId;

            var existing = await _context.SubCastes
                .FirstOrDefaultAsync(s => s.Name.ToLower() == key.ToLower() && s.CasteId == casteId);

            if (existing != null)
            {
                _subCasteCache[cacheKey] = existing.Id;
                return existing.Id;
            }

            var subCaste = new SubCaste { Name = key, CasteId = casteId ?? 0 };
            _context.SubCastes.Add(subCaste);
            await _context.SaveChangesAsync();

            _subCasteCache[cacheKey] = subCaste.Id;
            return subCaste.Id;
        }
    }
}
