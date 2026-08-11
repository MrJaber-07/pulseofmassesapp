using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Services
{
    public interface ISurveyService
    {
        Task<byte[]> ExportVotersToExcelAsync();
        Task<int> ResetVotedMarkingsAsync();
    }
}
