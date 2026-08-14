using Application.Repositories;
using Domain.Entities;
using Infrastructure.Data;


namespace Infrastructure.Repositories
{
    public class VoterRepository : IVoterRepository
    {
        private readonly ApplicationDbContext _context; 
        public VoterRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task AddVotersBulkAsync(IEnumerable<VoterDataByPdf> voters)
        {
            await _context.Set<VoterDataByPdf>().AddRangeAsync(voters);
            await _context.SaveChangesAsync();
        }
    }
}
