using Application.Abstractions;
using Application.Services;
using Domain.Entities;
using ExcelDataReader;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Infrastructure.Services
{
    public class ExcelImportService : IExcelImportService
    {
        private readonly IUnitOfWork _unitOfWork;

        public ExcelImportService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<int> ImportVotersFromExcelAsync(IFormFile file)
        {
            if (file == null || file.Length == 0)
                throw new ArgumentException("Uploaded file is empty.");

            // Register encoding provider for ExcelDataReader (.NET Core requirement)
            Encoding.RegisterProvider(CodePagesEncodingProvider.Instance);

            var villagesRepo = _unitOfWork.Repository<Village>();
            var boothsRepo = _unitOfWork.Repository<Booth>();
            var castesRepo = _unitOfWork.Repository<Caste>();
            var subCastesRepo = _unitOfWork.Repository<SubCaste>();
            var votersRepo = _unitOfWork.Repository<Voter>();

            // Load existing lookup data into memory for fast mapping
            var existingVillages = (await villagesRepo.GetAllAsync()).ToDictionary(v => v.Name.Trim().ToLower(), v => v);
            var existingCastes = (await castesRepo.GetAllAsync()).ToDictionary(c => c.Name.Trim().ToLower(), c => c);
            var existingBooths = (await boothsRepo.GetAllAsync()).ToList();
            var existingSubCastes = (await subCastesRepo.GetAllAsync()).ToList();
            var existingEpics = (await votersRepo.GetAllAsync()).Select(v => v.EPICNo).ToHashSet();

            int importedCount = 0;

            using var stream = file.OpenReadStream();
            using var reader = ExcelReaderFactory.CreateReader(stream);

            int row = 0;
            while (reader.Read())
            {
                row++;
                if (row == 1) continue; // Skip header row

                // Read cell values based on Excel column layout
                string villageName = reader.GetValue(0)?.ToString()?.Trim() ?? string.Empty;
                int boothNo = Convert.ToInt32(reader.GetValue(1) ?? 0);
                int srNo = Convert.ToInt32(reader.GetValue(2) ?? 0);
                string epicNo = reader.GetValue(3)?.ToString()?.Trim() ?? string.Empty;
                string fullName = reader.GetValue(4)?.ToString()?.Trim() ?? string.Empty;
                string fatherHusbandName = reader.GetValue(5)?.ToString()?.Trim();
                string surname = reader.GetValue(6)?.ToString()?.Trim();
                string casteName = reader.GetValue(7)?.ToString()?.Trim();
                string subCasteName = reader.GetValue(8)?.ToString()?.Trim();
                string houseNo = reader.GetValue(9)?.ToString()?.Trim();
                int age = Convert.ToInt32(reader.GetValue(10) ?? 0);
                string gender = reader.GetValue(11)?.ToString()?.Trim() ?? string.Empty;
                string status = reader.GetValue(12)?.ToString()?.Trim() ?? "Active";
                string? reason = reader.GetValue(13)?.ToString()?.Trim();

                if (string.IsNullOrEmpty(epicNo) || existingEpics.Contains(epicNo))
                    continue; // Skip invalid or duplicate EPIC numbers

                // 1. Get or Create Village
                if (!existingVillages.TryGetValue(villageName.ToLower(), out var village))
                {
                    village = new Village { Name = villageName };
                    await villagesRepo.AddAsync(village);
                    await _unitOfWork.Commit();
                    existingVillages[villageName.ToLower()] = village;
                }

                // 2. Get or Create Booth
                var booth = existingBooths.FirstOrDefault(b => b.VillageId == village.Id && b.BoothNumber == boothNo);
                if (booth == null)
                {
                    booth = new Booth { BoothNumber = boothNo, VillageId = village.Id };
                    await boothsRepo.AddAsync(booth);
                    await _unitOfWork.Commit();
                    existingBooths.Add(booth);
                }

                // 3. Get or Create Caste & SubCaste
                SubCaste? subCaste = null;
                if (!string.IsNullOrEmpty(casteName))
                {
                    if (!existingCastes.TryGetValue(casteName.ToLower(), out var caste))
                    {
                        caste = new Caste { Name = casteName };
                        await castesRepo.AddAsync(caste);
                        await _unitOfWork.Commit();
                        existingCastes[casteName.ToLower()] = caste;
                    }

                    if (!string.IsNullOrEmpty(subCasteName))
                    {
                        subCaste = existingSubCastes.FirstOrDefault(sc => sc.CasteId == caste.Id && sc.Name.Equals(subCasteName, StringComparison.OrdinalIgnoreCase));
                        if (subCaste == null)
                        {
                            subCaste = new SubCaste { Name = subCasteName, CasteId = caste.Id };
                            await subCastesRepo.AddAsync(subCaste);
                            await _unitOfWork.Commit();
                            existingSubCastes.Add(subCaste);
                        }
                    }
                }

                // 4. Create Voter Record
                var voter = new Voter
                {
                    EPICNo = epicNo,
                    SrNo = srNo,
                    FullName = fullName,
                    FatherOrHusbandName = fatherHusbandName,
                    Surname = surname,
                    HouseNo = houseNo,
                    Age = age,
                    Gender = gender,
                    Status = status,
                    Reason = reason,
                    BoothId = booth.Id,
                    SubCasteId = subCaste?.Id
                };

                await votersRepo.AddAsync(voter);
                existingEpics.Add(epicNo);
                importedCount++;
            }

            await _unitOfWork.Commit();
            return importedCount;
        }
    }
}
