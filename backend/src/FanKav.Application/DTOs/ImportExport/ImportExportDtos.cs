namespace FanKav.Application.DTOs.ImportExport;

public record CsvImportResultDto(
    int TotalRows,
    int Imported,
    int Failed,
    List<string> Errors);

public record CsvExportResultDto(
    string FileName,
    string ContentType,
    byte[] Content);
