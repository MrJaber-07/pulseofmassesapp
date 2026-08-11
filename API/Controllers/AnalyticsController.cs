using Application.DTOs;
using Application.Services;
using Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class AnalyticsController : ControllerBase
    {
        private readonly IAnalyticsService _analyticsService;

        public AnalyticsController(IAnalyticsService analyticsService)
        {
            _analyticsService = analyticsService;
        }

        [HttpGet("dashboard-stats")]
        public async Task<IActionResult> GetDashboardStats()
        {
            var stats = await _analyticsService.GetDashboardStatsAsync();
            return Ok(stats);
        }

        [HttpGet("party-wise-share")]
        public async Task<ActionResult<List<PartyVoteShareDto>>> GetPartyWiseShare([FromQuery] int? boothId)
        {
            var stats = await _analyticsService.GetPartyWiseVoteShareAsync(boothId);
            return Ok(stats);
        }

        // Endpoint delegates database fetching to AnalyticsService
        [HttpGet("parties")]
        public async Task<ActionResult<List<PoliticalParty>>> GetParties()
        {
            var parties = await _analyticsService.GetPartiesAsync();
            return Ok(parties);
        }
    }
}