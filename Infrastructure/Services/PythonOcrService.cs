using Application.DTOs;
using Application.Services;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;

namespace Infrastructure.Services
{
    public class PythonOcrService : IOcrService
    {
        private readonly HttpClient _httpClient;

        public PythonOcrService(HttpClient httpClient)
        {
            _httpClient = httpClient;
            // Point to your running Python FastAPI instance
            _httpClient.BaseAddress = new Uri("http://127.0.0.1:8001/");
        }

        public async Task<List<VoterOcrDto>> ExtractVotersFromPdfAsync(Stream pdfStream, string fileName)
        {
            using var form = new MultipartFormDataContent();

            using var fileContent = new StreamContent(pdfStream);
            fileContent.Headers.ContentType = MediaTypeHeaderValue.Parse("application/pdf");

            form.Add(fileContent, "file", fileName);

            var response = await _httpClient.PostAsync("extract-voter-roll", form);
            response.EnsureSuccessStatusCode();

            var jsonResponse = await response.Content.ReadAsStringAsync();

            return JsonSerializer.Deserialize<List<VoterOcrDto>>(jsonResponse) ?? new List<VoterOcrDto>();
        }
    }
}
