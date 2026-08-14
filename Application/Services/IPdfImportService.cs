using Application.DTOs;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Services
{
    public interface IPdfImportService
    {
        //Task<int> ImportVotersFromPdfAsync(IFormFile file);
        Task<ImportResultDto> ImportVotersFromPdfAsync(IFormFile file);
    }

}
