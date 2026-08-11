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
        private readonly ITurnoutHubService _turnoutHubService;

        public VotersController(IVoterService voterService, ITurnoutHubService turnoutHubService)
        {
            _voterService = voterService;
            _turnoutHubService = turnoutHubService;
        }

        [HttpGet("master-search")]
        public async Task<ActionResult<PagedResultDto<VoterDto>>> MasterSearch([FromQuery] VoterSearchRequestDto request)
        {
            var result = await _voterService.MasterSearchAsync(request);
            return Ok(result);
        }

        // EPIC Search for Booth In-Charge Volunteers
        [HttpGet("search-epic")]
        public async Task<ActionResult<VoterDto>> GetByEpic([FromQuery] string epicNo)
        {
            if (string.IsNullOrWhiteSpace(epicNo))
                return BadRequest("EPIC number is required.");

            var voter = await _voterService.GetByEpicAsync(epicNo);
            if (voter == null)
                return NotFound("Voter not found with the provided EPIC number.");

            return Ok(voter);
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
            if (voter == null)
                return NotFound($"Voter with ID {id} was not found.");

            return Ok(voter);
        }

        [HttpPost]
        public async Task<ActionResult<int>> Create([FromBody] CreateVoterDto dto)
        {
            var id = await _voterService.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id }, id);
        }

        // Mark Voter as Voted & Broadcast SignalR Updates
        [HttpPost("{id:int}/mark-voted")]
        public async Task<IActionResult> MarkVoted(int id, [FromBody] MarkVotedDto dto)
        {
            var turnoutData = await _voterService.MarkVotedAsync(id, dto?.PreferredPartyId);
            if (turnoutData == null)
                return BadRequest("Voter not found or already marked as voted.");

            // Trigger real-time SignalR notifications via clean service abstraction
            await _turnoutHubService.NotifyBoothGroupAsync(turnoutData.BoothId, turnoutData);
            await _turnoutHubService.BroadcastTurnoutUpdateAsync(turnoutData);

            return Ok(turnoutData);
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