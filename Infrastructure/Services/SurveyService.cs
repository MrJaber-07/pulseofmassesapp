using Application.Abstractions;
using Application.Services;
using Domain.Entities;
using System;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using ClosedXML.Excel;

namespace Infrastructure.Services
{
    public class SurveyService : ISurveyService
    {
        private readonly IUnitOfWork _unitOfWork;

        public SurveyService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<byte[]> ExportVotersToExcelAsync()
        {
            var voters = await _unitOfWork.Repository<Voter>()
                .GetQueryable()
                .Include(v => v.Booth).ThenInclude(b => b.Village)
                .Include(v => v.SubCaste).ThenInclude(sc => sc.Caste)
                .AsNoTracking()
                .ToListAsync();

            using var workbook = new XLWorkbook();
            var worksheet = workbook.Worksheets.Add("Survey Export");

            // Headers
            worksheet.Cell(1, 1).Value = "Village";
            worksheet.Cell(1, 2).Value = "Booth No";
            worksheet.Cell(1, 3).Value = "Sr No";
            worksheet.Cell(1, 4).Value = "EPIC No";
            worksheet.Cell(1, 5).Value = "Full Name";
            worksheet.Cell(1, 6).Value = "Father/Husband Name";
            worksheet.Cell(1, 7).Value = "Surname";
            worksheet.Cell(1, 8).Value = "Caste";
            worksheet.Cell(1, 9).Value = "SubCaste";
            worksheet.Cell(1, 10).Value = "House No";
            worksheet.Cell(1, 11).Value = "Age";
            worksheet.Cell(1, 12).Value = "Gender";
            worksheet.Cell(1, 13).Value = "Status";

            int row = 2;
            foreach (var v in voters)
            {
                worksheet.Cell(row, 1).Value = v.Booth?.Village?.Name ?? "";
                worksheet.Cell(row, 2).Value = v.Booth?.BoothNumber ?? 0;
                worksheet.Cell(row, 3).Value = v.SrNo;
                worksheet.Cell(row, 4).Value = v.EPICNo;
                worksheet.Cell(row, 5).Value = v.FullName;
                worksheet.Cell(row, 6).Value = v.FatherOrHusbandName ?? "";
                worksheet.Cell(row, 7).Value = v.Surname ?? "";
                worksheet.Cell(row, 8).Value = v.SubCaste?.Caste?.Name ?? "";
                worksheet.Cell(row, 9).Value = v.SubCaste?.Name ?? "";
                worksheet.Cell(row, 10).Value = v.HouseNo ?? "";
                worksheet.Cell(row, 11).Value = v.Age;
                worksheet.Cell(row, 12).Value = v.Gender;
                worksheet.Cell(row, 13).Value = v.Status;
                row++;
            }

            using var stream = new MemoryStream();
            workbook.SaveAs(stream);
            return stream.ToArray();
        }

        public async Task<int> ResetVotedMarkingsAsync()
        {
            var voters = await _unitOfWork.Repository<Voter>().GetAllAsync();
            int updatedCount = 0;

            foreach (var v in voters.Where(v => v.Status == "Voted"))
            {
                v.Status = "Active";
                await _unitOfWork.Repository<Voter>().UpdateAsync(v);
                updatedCount++;
            }

            await _unitOfWork.Commit();
            return updatedCount;
        }
    }
}
