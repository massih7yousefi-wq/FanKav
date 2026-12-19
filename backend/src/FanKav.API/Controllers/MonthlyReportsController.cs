using System.Security.Claims;
using FanKav.Application.DTOs.MonthlyReports;
using FanKav.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FanKav.API.Controllers;

[ApiController]
[Route("api/monthly-reports")]
[Authorize]
public class MonthlyReportsController : ControllerBase
{
    private readonly IMonthlyReportService _service;

    public MonthlyReportsController(IMonthlyReportService service)
    {
        _service = service;
    }

    private string? CurrentUserId =>
        User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");

    [HttpGet]
    public async Task<ActionResult<List<MonthlyReportDto>>> List()
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        return Ok(await _service.GetReportsAsync(userId));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<MonthlyReportDto>> Get(Guid id)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try { return Ok(await _service.GetReportAsync(id, userId)); }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpGet("{id:guid}/entries")]
    public async Task<ActionResult<List<ReportEntryDto>>> GetEntries(Guid id)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try { return Ok(await _service.GetEntriesAsync(id, userId)); }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    


    [HttpPost]
    public async Task<ActionResult<MonthlyReportDto>> Create([FromBody] CreateMonthlyReportRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try { return Ok(await _service.CreateReportAsync(userId, request)); }
        catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<MonthlyReportDto>> Update(Guid id, [FromBody] UpdateMonthlyReportRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try { return Ok(await _service.UpdateReportAsync(id, userId, request)); }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try { await _service.DeleteReportAsync(id, userId); return NoContent(); }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPost("{id:guid}/entries")]
    public async Task<ActionResult<ReportEntryDto>> AddEntry(Guid id, [FromBody] CreateReportEntryRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try { return Ok(await _service.AddEntryAsync(id, userId, request)); }
        catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPut("{id:guid}/entries/{entryId:guid}")]
    public async Task<ActionResult<ReportEntryDto>> UpdateEntry(Guid id, Guid entryId, [FromBody] UpdateReportEntryRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try { return Ok(await _service.UpdateEntryAsync(id, entryId, userId, request)); }
        catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpDelete("{id:guid}/entries/{entryId:guid}")]
    public async Task<IActionResult> DeleteEntry(Guid id, Guid entryId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try { await _service.DeleteEntryAsync(id, entryId, userId); return NoContent(); }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPost("{id:guid}/entries/reorder")]
    public async Task<IActionResult> Reorder(Guid id, [FromBody] ReorderEntriesRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try { await _service.ReorderEntriesAsync(id, userId, request); return NoContent(); }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpGet("departments")]
    public async Task<ActionResult<List<DepartmentOptionDto>>> Departments()
        => Ok(await _service.GetDepartmentsAsync());

    [HttpPost("departments")]
    public async Task<ActionResult<DepartmentOptionDto>> CreateDepartment([FromBody] CreateDepartmentRequest request)
    {
        try { return Ok(await _service.CreateDepartmentAsync(request)); }
        catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
    }

    [HttpGet("{id:guid}/export/excel")]
    public async Task<IActionResult> ExportExcel(Guid id, [FromServices] IMonthlyReportExcelService excelService)
    {
        try
        {
            var bytes = await excelService.ExportAsync(id);
            return File(bytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                $"monthly-report-{id}.xlsx");
        }
        catch (KeyNotFoundException) { return NotFound(); }
    }

    [HttpGet("{id:guid}/export/pdf")]
    public async Task<IActionResult> ExportPdf(Guid id, [FromServices] IMonthlyReportPdfService pdfService)
    {
        try
        {
            var bytes = await pdfService.ExportAsync(id);
            return File(bytes, "application/pdf", $"monthly-report-{id}.pdf");
        }
        catch (KeyNotFoundException) { return NotFound(); }
    }
}




