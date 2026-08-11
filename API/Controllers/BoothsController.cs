using Application.DTOs;
using Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]

    public class BoothsController : ControllerBase
    {
        private readonly IBoothService _boothService;

        public BoothsController(IBoothService boothService)
        {
            _boothService = boothService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<BoothDto>>> GetAll()
        {
            var booths = await _boothService.GetAllAsync();
            return Ok(booths);
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<BoothDto>> GetById(int id)
        {
            var booth = await _boothService.GetByIdAsync(id);
            return Ok(booth);
        }

        [HttpGet("by-village/{villageId:int}")]
        public async Task<ActionResult<IEnumerable<BoothDto>>> GetByVillageId(int villageId)
        {
            var booths = await _boothService.GetByVillageIdAsync(villageId);
            return Ok(booths);
        }

        [HttpPost]
        public async Task<ActionResult<int>> Create([FromBody] CreateBoothDto dto)
        {
            var id = await _boothService.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id }, id);
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateBoothDto dto)
        {
            if (id != dto.Id)
                return BadRequest("Mismatched Booth ID.");

            await _boothService.UpdateAsync(id, dto);
            return NoContent();
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _boothService.DeleteAsync(id);
            return NoContent();
        }
    }
}
