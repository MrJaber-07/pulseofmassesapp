using Application.DTOs;
using Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class VotersController : ControllerBase
    {
        private readonly IVoterService _voterService;

        public VotersController(IVoterService voterService)
        {
            _voterService = voterService;
        }

        [HttpGet("master-search")]
        public async Task<ActionResult<PagedResultDto<VoterDto>>> MasterSearch([FromQuery] VoterSearchRequestDto request)
        {
            var result = await _voterService.MasterSearchAsync(request);
            return Ok(result);
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<VoterDto>>> GetAll()
        {
            var voters = await _voterService.GetAllAsync();
            return Ok(voters);
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<VoterDto>> GetById(int id)
        {
            var voter = await _voterService.GetByIdAsync(id);
            return Ok(voter);
        }

        [HttpPost]
        public async Task<ActionResult<int>> Create([FromBody] CreateVoterDto dto)
        {
            var id = await _voterService.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id }, id);
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateVoterDto dto)
        {
            if (id != dto.Id)
                return BadRequest("Mismatched Voter ID.");

            await _voterService.UpdateAsync(id, dto);
            return NoContent();
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _voterService.DeleteAsync(id);
            return NoContent();
        }
    }
}
