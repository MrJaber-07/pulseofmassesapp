using Application.DTOs;
using Application.Repositories;
using Application.Services;
using Domain.Entities;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading.Tasks;

namespace Application.UseCases
{
    public class ImportVotersUseCase
    {
        private readonly IOcrService _ocrService;
        private readonly IVoterRepository _voterRepository;

        public ImportVotersUseCase(IOcrService ocrService, IVoterRepository voterRepository)
        {
            _ocrService = ocrService;
            _voterRepository = voterRepository;
        }

        public async Task ExecuteAsync(Stream pdfStream, string fileName)
        {
            // 1. Get raw data from Python Microservice
            List<VoterOcrDto> extractedData = await _ocrService.ExtractVotersFromPdfAsync(pdfStream, fileName);

            // 2. Map DTOs to Domain Entities & Clean OCR Artifacts
            var voters = extractedData.Select(dto => new VoterDataByPdf
            {
                SerialNumber = dto.SerialNo,
                EpicNumber = dto.EpicNo,
                // Clean up the OCR squashing
                FullName = CleanOcrArtifacts(dto.Name, dto.RelativeType),
                RelativeName = CleanOcrArtifacts(dto.RelativeName, "House Number"),
                RelationType = dto.RelativeType,

                // FIXED: Now actually calling your new helper method!
                HouseNumber = CleanHouseNumber(dto.HouseNo),

                Age = dto.Age ?? 0,
                Gender = dto.Gender,

                // Hardcoded from Page 1 headers
                Village = "VADHANE(KAULEVASTI)",
                Booth = "2 - Wadhane (Colevasti)"
            }).ToList();

            // 3. Save to Database
            await _voterRepository.AddVotersBulkAsync(voters);
        }

        // Helper to remove labels that accidentally got merged into names during OCR
        private string? CleanOcrArtifacts(string? input, string? artifactToRemove)
        {
            if (string.IsNullOrWhiteSpace(input) || string.IsNullOrWhiteSpace(artifactToRemove))
                return input;

            if (input.EndsWith(artifactToRemove, StringComparison.OrdinalIgnoreCase))
            {
                return input.Substring(0, input.Length - artifactToRemove.Length).Trim();
            }
            return input;
        }

        // Helper to remove OCR bleed-over when the House Number is blank
        private string? CleanHouseNumber(string? houseNo)
        {
            if (string.IsNullOrWhiteSpace(houseNo))
                return null;

            string lower = houseNo.Trim().ToLower();

            // If the OCR read straight across into the photo box, or down into the Age line
            if (lower == "photo" || lower.StartsWith("age") || lower == "available")
            {
                return null;
            }

            return houseNo.Trim();
        }
    }
}