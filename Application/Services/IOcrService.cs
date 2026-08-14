using Application.DTOs;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Services
{
    public interface IOcrService
    {
        Task<List<VoterOcrDto>> ExtractVotersFromPdfAsync(Stream pdfStream, string fileName);
    }
}
