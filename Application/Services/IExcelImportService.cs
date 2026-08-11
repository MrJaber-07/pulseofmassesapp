using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Services
{
    public interface IExcelImportService
    {
        Task<int> ImportVotersFromExcelAsync(IFormFile file);
    }
}
