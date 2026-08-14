using Application.DTOs;
using Application.Services;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using UglyToad.PdfPig;

namespace Infrastructure.Services
{
    public class PdfImportService : IPdfImportService
    {
        private readonly IVoterImportProcessor _processor;

        public PdfImportService(IVoterImportProcessor processor)
        {
            _processor = processor;
        }

        public async Task<ImportResultDto> ImportVotersFromPdfAsync(IFormFile file)
        {
            var rows = new List<VoterImportRowDto>();

            using var stream = file.OpenReadStream();
            using var pdf = PdfDocument.Open(stream);

            foreach (var page in pdf.GetPages())
            {
                var words = page.GetWords().OrderByDescending(w => w.BoundingBox.Top).ToList();

                var lines = words
                    .GroupBy(w => Math.Round(w.BoundingBox.Top / 4) * 4)
                    .OrderByDescending(g => g.Key)
                    .Select(g => g.OrderBy(w => w.BoundingBox.Left).Select(w => w.Text).ToList())
                    .ToList();

                foreach (var line in lines)
                {
                    if (line.Count < 12) continue;
                    if (line[0].Equals("Villages", StringComparison.OrdinalIgnoreCase)) continue;

                    rows.Add(new VoterImportRowDto
                    {
                        VillageName = line[0],
                        BoothNumber = int.TryParse(line[1], out var b) ? b : 0,
                        SrNo = int.TryParse(line[2], out var sr) ? sr : 0,
                        EPICNo = line[3],
                        FullName = line[4],
                        FatherOrHusbandName = line.Count > 5 ? line[5] : null,
                        Surname = line.Count > 6 ? line[6] : null,
                        CasteName = line.Count > 7 ? line[7] : null,
                        SubCasteName = line.Count > 8 ? line[8] : null,
                        HouseNo = line.Count > 9 ? line[9] : null,
                        Age = line.Count > 10 && int.TryParse(line[10], out var age) ? age : 0,
                        Gender = line.Count > 11 ? line[11] : "",
                        Status = line.Count > 12 ? line[12] : "Active"
                    });
                }
            }

            return await _processor.ProcessAsync(rows);
        }
    }
}



    //public class PdfImportService : IPdfImportService
    //{
    //    private readonly ApplicationDbContext _context;

    //    public PdfImportService(ApplicationDbContext context)
    //    {
    //        _context = context;
    //    }

    //    public async Task<int> ImportVotersFromPdfAsync(IFormFile file)
    //    {
    //        var voters = new List<Voter>();

    //        using var stream = file.OpenReadStream();
    //        using var pdf = PdfDocument.Open(stream);

    //        foreach (var page in pdf.GetPages())
    //        {
    //            var text = page.Text;

    //            // Split into voter blocks - adjust delimiter to match your PDF
    //            // Common pattern: each voter block starts with "EPIC No" or similar marker
    //            var blocks = Regex.Split(text, @"(?=EPIC\s*No[:\s])")
    //                              .Where(b => !string.IsNullOrWhiteSpace(b));

    //            foreach (var block in blocks)
    //            {
    //                var epic = Regex.Match(block, @"EPIC\s*No[:\s]+([A-Z0-9]+)").Groups[1].Value.Trim();
    //                if (string.IsNullOrWhiteSpace(epic)) continue;

    //                var srNo = Regex.Match(block, @"Sr\.?\s*No[:\s]+(\d+)").Groups[1].Value.Trim();
    //                var name = Regex.Match(block, @"Name[:\s]+([A-Za-z\s]+)").Groups[1].Value.Trim();
    //                var relation = Regex.Match(block, @"(Father|Husband)('s)?\s*Name[:\s]+([A-Za-z\s]+)").Groups[3].Value.Trim();
    //                var house = Regex.Match(block, @"House\s*No[:\s]+([A-Za-z0-9\/\-]+)").Groups[1].Value.Trim();
    //                var age = Regex.Match(block, @"Age[:\s]+(\d+)").Groups[1].Value.Trim();
    //                var gender = Regex.Match(block, @"Gender[:\s]+([A-Za-z]+)").Groups[1].Value.Trim();

    //                voters.Add(new Voter
    //                {
    //                    EPICNo = epic,
    //                    SrNo = int.TryParse(srNo, out var sr) ? sr : 0,
    //                    FullName = name,
    //                    FatherOrHusbandName = string.IsNullOrWhiteSpace(relation) ? null : relation,
    //                    HouseNo = string.IsNullOrWhiteSpace(house) ? null : house,
    //                    Age = int.TryParse(age, out var a) ? a : 0,
    //                    Gender = string.IsNullOrWhiteSpace(gender) ? "Unknown" : gender,
    //                    Status = "Active"
    //                });
    //            }
    //        }

    //        if (!voters.Any())
    //            return 0;

    //        await _context.Voters.AddRangeAsync(voters);
    //        await _context.SaveChangesAsync();

    //        return voters.Count;
    //    }
    //}
//}
