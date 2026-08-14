using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Services
{
    public interface IMasterDataResolverService
    {
        Task<int> GetOrCreateVillageIdAsync(string villageName);
        Task<int> GetOrCreateBoothIdAsync(int villageId, int boothNumber);
        Task<int?> GetOrCreateCasteIdAsync(string? casteName);
        Task<int?> GetOrCreateSubCasteIdAsync(string? subCasteName, int? casteId);
    }
}
