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

    public class SubCastesController : ControllerBase
    {
        private readonly ISubCasteService _subCasteService;

        public SubCastesController(ISubCasteService subCasteService)
        {
            _subCasteService = subCasteService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<SubCasteDto>>> GetAll()
        {
            var subCastes = await _subCasteService.GetAllAsync();
            return Ok(subCastes);
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<SubCasteDto>> GetById(int id)
        {
            var subCaste = await _subCasteService.GetByIdAsync(id);
            return Ok(subCaste);
        }

        [HttpGet("by-caste/{casteId:int}")]
        public async Task<ActionResult<IEnumerable<SubCasteDto>>> GetByCasteId(int casteId)
        {
            var subCastes = await _subCasteService.GetByCasteIdAsync(casteId);
            return Ok(subCastes);
        }

        [HttpPost]
        public async Task<ActionResult<int>> Create([FromBody] CreateSubCasteDto dto)
        {
            var id = await _subCasteService.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id }, id);
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateSubCasteDto dto)
        {
            if (id != dto.Id)
                return BadRequest("Mismatched SubCaste ID.");

            await _subCasteService.UpdateAsync(id, dto);
            return NoContent();
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _subCasteService.DeleteAsync(id);
            return NoContent();
        }
    }
}
