using Enums = FanKav.Domain.Enums;
using FanKav.Application.DTOs.Projects;

namespace FanKav.Application.Interfaces.Services;

public interface IProjectMemberService
{
    Task<List<ProjectMemberDto>> GetMembersAsync(Guid projectId, string userId, bool isAdmin);
    Task<ProjectMemberDto> AddAsync(Guid projectId, string userId, bool isAdmin, AddProjectMemberRequest request);
    Task UpdateRoleAsync(Guid projectId, Guid memberId, string userId, bool isAdmin, Enums.ProjectRole role);
    Task RemoveAsync(Guid projectId, Guid memberId, string userId, bool isAdmin);
}
