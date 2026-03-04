using System.Security.Claims;
using System.Security.Principal;
using Microsoft.AspNetCore.Authentication.Negotiate;

var builder = WebApplication.CreateBuilder(args);

builder.Services
    .AddAuthentication(NegotiateDefaults.AuthenticationScheme)
    .AddNegotiate();

builder.Services.AddAuthorization();

builder.Services.AddCors(options =>
{
    options.AddPolicy("client", policy =>
    {
        policy
            .WithOrigins("http://localhost:5173")
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

builder.Services.AddOpenApi();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("client");
app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/api/auth/ping", () => Results.Ok(new { status = "ok" }));

app.MapGet("/api/auth/me", (ClaimsPrincipal user) =>
{
    var identity = user.Identity as WindowsIdentity;
    var name = identity?.Name ?? user.Identity?.Name;

    var domain = string.Empty;
    var samAccountName = string.Empty;

    if (!string.IsNullOrWhiteSpace(name) && name.Contains('\\'))
    {
        var parts = name.Split('\\', 2, StringSplitOptions.TrimEntries);
        domain = parts[0];
        samAccountName = parts[1];
    }

    var roleClaims = user.FindAll(ClaimTypes.Role).Select(claim => claim.Value).Distinct().ToArray();
    var groupSidClaims = user.FindAll(ClaimTypes.GroupSid).Select(claim => claim.Value).Distinct().ToArray();

    return Results.Ok(new
    {
        isAuthenticated = user.Identity?.IsAuthenticated ?? false,
        authenticationType = user.Identity?.AuthenticationType,
        name,
        domain,
        samAccountName,
        roleClaims,
        groupSidClaims,
        claims = user.Claims.Select(claim => new { claim.Type, claim.Value }).ToArray()
    });
})
.RequireAuthorization();

app.Run();
