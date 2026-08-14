using API.Extensions;
using API.Hubs;
using API.Services;
using Application.Services;
using Infrastructure.Data;
using Infrastructure.Extensions;
using Infrastructure.Security.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Serilog;

try
{
    Log.Information("Starting web host");

    var builder = WebApplication.CreateBuilder(args);

    builder.Services.AddDbContext<ApplicationDbContext>(options =>
        options.UseSqlServer(builder.Configuration.GetConnectionString("SqlServerConnection")));

    builder.Services.AddIdentity<ApplicationUser, IdentityRole>(options =>
    {
        options.Password.RequireDigit = true;
        options.Password.RequiredLength = 8;
    })
        .AddEntityFrameworkStores<ApplicationDbContext>()
        .AddDefaultTokenProviders();

    builder.Services.AddInfrastructureJwtAuthentication(builder.Configuration);
    builder.Services.AddHttpContextAccessor();
    builder.Services.AddSignalR();
    builder.Services.AddEntityServices();
    builder.Services.AddControllers();
    builder.Services.AddScoped<ITurnoutHubService, TurnoutHubService>();

    // 1. Updated CORS policy to support Expo (port 8081) & dynamic LAN IPs for mobile
    builder.Services.AddCors(options =>
    {
        options.AddPolicy("AllowReactApp", policy =>
        {
            policy.SetIsOriginAllowed(origin => true) // Allows localhost:8081, 192.168.1.8, and Vite/React
                  .AllowAnyHeader()
                  .AllowAnyMethod()
                  .AllowCredentials(); // REQUIRED FOR SIGNALR
        });
    });

    var app = builder.Build();

    app.UseSwagger();
    app.UseSwaggerUI();

    app.UseMiddleware<API.Middlewares.ExceptionMiddleware>();

    // 2. Commented out HttpsRedirection for local HTTP mobile testing
    // app.UseHttpsRedirection(); 

    // 3. Enable CORS BEFORE Authentication, Authorization, and Hub Mapping
    app.UseCors("AllowReactApp");

    app.UseAuthentication();
    app.UseAuthorization();

    // 4. Map SignalR Hub Endpoint AFTER CORS and Auth
    app.MapHub<TurnoutHub>("/hubs/turnout");
    app.MapControllers();

    app.Run();
}
catch (Exception ex)
{
    Log.Fatal(ex, "Host terminated unexpectedly");
    throw;
}
finally
{
    Log.CloseAndFlush();
}