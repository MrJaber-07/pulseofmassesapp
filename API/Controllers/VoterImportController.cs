using Application.UseCases;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class VoterImportController : ControllerBase
    {
        private readonly ImportVotersUseCase _importUseCase;

        public VoterImportController(ImportVotersUseCase importUseCase)
        {
            _importUseCase = importUseCase;
        }

        [HttpPost("upload-pdf")]
        public async Task<IActionResult> UploadVoterPdf(IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest("No file uploaded.");

            try
            {
                using var stream = file.OpenReadStream();

                // Pass to the Application Layer Use Case
                await _importUseCase.ExecuteAsync(stream, file.FileName);

                return Ok(new { Message = "Voter list successfully extracted and saved to database." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }
    }
}
