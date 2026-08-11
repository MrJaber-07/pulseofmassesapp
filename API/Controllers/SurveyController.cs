using Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class SurveyController : ControllerBase
    {
        private readonly ISurveyService _surveyService;

        public SurveyController(ISurveyService surveyService)
        {
            _surveyService = surveyService;
        }

        [HttpGet("export-excel")]
        public async Task<IActionResult> ExportExcel()
        {
            var fileBytes = await _surveyService.ExportVotersToExcelAsync();
            return File(fileBytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "SurveyData.xlsx");
        }

        [HttpPost("reset-voted")]
        public async Task<IActionResult> ResetVotedMarkings()
        {
            var count = await _surveyService.ResetVotedMarkingsAsync();
            return Ok(new { Message = "Voted markings reset successfully.", ResetCount = count });
        }
    }
}
