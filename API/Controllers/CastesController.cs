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
    
    public class CastesController : ControllerBase
    {

            private readonly ICasteService _casteService;

            public CastesController(ICasteService casteService)
            {
                _casteService = casteService;
            }

            [HttpGet]
            public async Task<ActionResult<IEnumerable<CasteDto>>> GetAll()
            {
                var castes = await _casteService.GetAllAsync();
                return Ok(castes);
            }

            [HttpGet("{id:int}")]
            public async Task<ActionResult<CasteDto>> GetById(int id)
            {
                var caste = await _casteService.GetByIdAsync(id);
                return Ok(caste);
            }

            [HttpPost]
            public async Task<ActionResult<int>> Create([FromBody] CreateCasteDto dto)
            {
                var id = await _casteService.CreateAsync(dto);
                return CreatedAtAction(nameof(GetById), new { id }, id);
            }

            [HttpPut("{id:int}")]
            public async Task<IActionResult> Update(int id, [FromBody] UpdateCasteDto dto)
            {
                if (id != dto.Id)
                    return BadRequest("Mismatched Caste ID.");

                await _casteService.UpdateAsync(id, dto);
                return NoContent();
            }

            [HttpDelete("{id:int}")]
            public async Task<IActionResult> Delete(int id)
            {
                await _casteService.DeleteAsync(id);
                return NoContent();
            }
        }
    }
