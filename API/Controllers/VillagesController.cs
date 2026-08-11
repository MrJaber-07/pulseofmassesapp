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

    public class VillagesController : ControllerBase
    {
        private readonly IVillageService _villageService;

        public VillagesController(IVillageService villageService)
        {
            _villageService = villageService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<VillageDto>>> GetAll()
        {
            var villages = await _villageService.GetAllAsync();
            return Ok(villages);
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<VillageDto>> GetById(int id)
        {
            var village = await _villageService.GetByIdAsync(id);
            return Ok(village);
        }

        [HttpPost]
        public async Task<ActionResult<int>> Create([FromBody] CreateVillageDto dto)
        {
            var id = await _villageService.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id }, id);
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateVillageDto dto)
        {
            if (id != dto.Id)
                return BadRequest("Mismatched Village ID.");

            await _villageService.UpdateAsync(id, dto);
            return NoContent();
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _villageService.DeleteAsync(id);
            return NoContent();
        }
    }
}
