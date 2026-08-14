using Application.Services;
using Infrastructure.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;

namespace API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ImportController : ControllerBase
    {
        private readonly IExcelImportService _excelImportService;
        private readonly IPdfImportService _pdfImportService;

        public ImportController(IExcelImportService excelImportService, IPdfImportService pdfImportService)
        {
            _excelImportService = excelImportService;
            _pdfImportService = pdfImportService;
        }

        [HttpPost("upload-excel")]
        public async Task<IActionResult> UploadExcel(IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest("Please upload a valid Excel file.");

            try
            {
                var result = await _excelImportService.ImportVotersFromExcelAsync(file);
                return Ok(new
                {
                    Message = "Excel processed.",
                    result.Imported,
                    result.Skipped,
                    result.SkippedEpicNumbers
                });
            }
            catch (Exception ex)
            {
                var inner = ex.InnerException?.Message ?? ex.Message;
                return StatusCode(500, $"Failed to process Excel: {inner}");
            }
        }

        [HttpPost("upload-pdf")]
        [RequestSizeLimit(20_000_000)]
        public async Task<IActionResult> UploadPdf(IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest("Please upload a valid PDF file.");

            try
            {
                var result = await _pdfImportService.ImportVotersFromPdfAsync(file);
                return Ok(new
                {
                    Message = "PDF processed.",
                    result.Imported,
                    result.Skipped,
                    result.SkippedEpicNumbers
                });
            }
            catch (Exception ex)
            {
                var inner = ex.InnerException?.Message ?? ex.Message;
                return StatusCode(500, $"Failed to process Excel: {inner}");
            }
        }
    }
}


//[HttpPost("upload-pdf")]
//[RequestSizeLimit(20_000_000)]
//public async Task<IActionResult> UploadPdf(IFormFile file)
//{
//    if (file == null || file.Length == 0)
//        return BadRequest("Please upload a valid PDF file.");

//    if (Path.GetExtension(file.FileName).ToLower() != ".pdf")
//        return BadRequest("Only PDF files are allowed.");

//    try
//    {
//        var count = await _pdfImportService.ImportVotersFromPdfAsync(file);

//        if (count == 0)
//            return UnprocessableEntity("No valid voter records found in PDF.");

//        return Ok(new { Message = "PDF imported successfully.", TotalImported = count });
//    }
//    catch (Exception ex)
//    {
//        var inner = ex.InnerException?.Message ?? ex.Message;
//        return StatusCode(500, $"Failed to process PDF: {inner}");
//    }
//}