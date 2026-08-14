using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.Json.Serialization;
using System.Threading.Tasks;

namespace Application.DTOs
{
    public class VoterOcrDto
    {
        [JsonPropertyName("serial_no")]
        public int SerialNo { get; set; }

        [JsonPropertyName("epic_no")]
        public string? EpicNo { get; set; }

        [JsonPropertyName("name")]
        public string? Name { get; set; }

        [JsonPropertyName("relative_name")]
        public string? RelativeName { get; set; }

        [JsonPropertyName("relative_type")]
        public string? RelativeType { get; set; }

        [JsonPropertyName("house_no")]
        public string? HouseNo { get; set; }

        [JsonPropertyName("age")]
        public int? Age { get; set; }

        [JsonPropertyName("gender")]
        public string? Gender { get; set; }
    }
}
