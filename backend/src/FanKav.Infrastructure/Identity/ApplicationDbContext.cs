using FanKav.Domain.Entities;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Identity;

public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Project> Projects => Set<Project>();
    public DbSet<ProjectMember> ProjectMembers => Set<ProjectMember>();
    public DbSet<Board> Boards => Set<Board>();
    public DbSet<BoardColumn> BoardColumns => Set<BoardColumn>();
    public DbSet<TaskItem> Tasks => Set<TaskItem>();
    public DbSet<TaskAssignee> TaskAssignees => Set<TaskAssignee>();
    public DbSet<TaskLabel> TaskLabels => Set<TaskLabel>();
    public DbSet<TaskChecklistItem> TaskChecklistItems => Set<TaskChecklistItem>();
    public DbSet<TaskComment> TaskComments => Set<TaskComment>();
    public DbSet<TaskAttachment> TaskAttachments => Set<TaskAttachment>();
    public DbSet<TaskActivity> TaskActivities => Set<TaskActivity>();
    public DbSet<TaskDependency> TaskDependencies => Set<TaskDependency>();
    public DbSet<SavedView> SavedViews => Set<SavedView>();
    public DbSet<TaskRecurrence> TaskRecurrences => Set<TaskRecurrence>();
    public DbSet<TaskReminder> TaskReminders => Set<TaskReminder>();
    public DbSet<TimeEntry> TimeEntries => Set<TimeEntry>();
    public DbSet<TaskMention> TaskMentions => Set<TaskMention>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<TaskStatusDefinition> TaskStatusDefinitions => Set<TaskStatusDefinition>();
    public DbSet<CustomFieldDefinition> CustomFieldDefinitions => Set<CustomFieldDefinition>();
    public DbSet<CustomFieldValue> CustomFieldValues => Set<CustomFieldValue>();
    public DbSet<ActiveTimer> ActiveTimers => Set<ActiveTimer>();
    public DbSet<TaskTemplate> TaskTemplates => Set<TaskTemplate>();
    public DbSet<ChatConversation> ChatConversations => Set<ChatConversation>();
    public DbSet<ChatParticipant> ChatParticipants => Set<ChatParticipant>();
    public DbSet<ChatMessage> ChatMessages => Set<ChatMessage>();
    public DbSet<MonthlyReport> MonthlyReports => Set<MonthlyReport>();
    public DbSet<ReportEntry> ReportEntries => Set<ReportEntry>();
    public DbSet<DepartmentOption> DepartmentOptions => Set<DepartmentOption>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        // ==================== Identity ====================
        builder.Entity<RefreshToken>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.TokenHash).IsRequired().HasMaxLength(128);
            entity.HasIndex(x => x.TokenHash).IsUnique();
            entity.Property(x => x.CreatedByIp).HasMaxLength(64);
            entity.Property(x => x.RevokedByIp).HasMaxLength(64);
            entity.HasOne(x => x.User)
                  .WithMany(u => u.RefreshTokens)
                  .HasForeignKey(x => x.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<ApplicationUser>(entity =>
        {
            entity.Property(x => x.FirstName).HasMaxLength(100);
            entity.Property(x => x.LastName).HasMaxLength(100);
            entity.Property(x => x.AvatarUrl).HasMaxLength(500);
        });

        // ==================== Category ====================
        builder.Entity<Category>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Name).IsRequired().HasMaxLength(100);
            entity.Property(x => x.Description).HasMaxLength(500);
            entity.Property(x => x.Color).HasMaxLength(20);
            entity.HasIndex(x => x.Name);
            entity.HasQueryFilter(x => !x.IsDeleted);
        });

        // ==================== Project ====================
        builder.Entity<Project>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Name).IsRequired().HasMaxLength(200);
            entity.Property(x => x.Description).HasMaxLength(2000);
            entity.Property(x => x.Color).HasMaxLength(20);
            entity.HasIndex(x => x.CategoryId);
            entity.HasIndex(x => x.CreatedById);
            entity.HasQueryFilter(x => !x.IsDeleted);

            entity.HasOne(x => x.Category)
                  .WithMany(c => c.Projects)
                  .HasForeignKey(x => x.CategoryId)
                  .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(x => x.CreatedBy)
                  .WithMany()
                  .HasForeignKey(x => x.CreatedById)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        // ==================== ProjectMember ====================
        builder.Entity<ProjectMember>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.HasIndex(x => new { x.ProjectId, x.UserId }).IsUnique();
            entity.HasIndex(x => x.UserId);

            entity.HasOne(x => x.Project)
                  .WithMany(p => p.Members)
                  .HasForeignKey(x => x.ProjectId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.User)
                  .WithMany()
                  .HasForeignKey(x => x.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // ==================== Board ====================
        builder.Entity<Board>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Name).IsRequired().HasMaxLength(100);
            entity.HasIndex(x => x.ProjectId);

            entity.HasOne(x => x.Project)
                  .WithMany(p => p.Boards)
                  .HasForeignKey(x => x.ProjectId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // ==================== BoardColumn ====================
        builder.Entity<BoardColumn>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Name).IsRequired().HasMaxLength(100);
            entity.HasIndex(x => new { x.BoardId, x.Order });

            entity.HasOne(x => x.Board)
                  .WithMany(b => b.Columns)
                  .HasForeignKey(x => x.BoardId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // ==================== TaskItem ====================
        builder.Entity<TaskItem>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Title).IsRequired().HasMaxLength(300);
            entity.Property(x => x.Description).HasMaxLength(5000);
            entity.HasIndex(x => x.ProjectId);
            entity.HasIndex(x => x.Status);
            entity.HasIndex(x => x.Priority);
            entity.HasIndex(x => x.DueDate);
            entity.HasIndex(x => x.ReporterId);
            entity.HasIndex(x => x.ParentTaskId);
            entity.HasIndex(x => new { x.BoardColumnId, x.Order });
            entity.HasQueryFilter(x => !x.IsDeleted);

            entity.HasOne(x => x.Project)
                  .WithMany(p => p.Tasks)
                  .HasForeignKey(x => x.ProjectId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.BoardColumn)
                  .WithMany(c => c.Tasks)
                  .HasForeignKey(x => x.BoardColumnId)
                  .OnDelete(DeleteBehavior.SetNull);

            entity.HasOne(x => x.Reporter)
                  .WithMany()
                  .HasForeignKey(x => x.ReporterId)
                  .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(x => x.ParentTask)
                  .WithMany(t => t.Subtasks)
                  .HasForeignKey(x => x.ParentTaskId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        // ==================== TaskAssignee ====================
        builder.Entity<TaskAssignee>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.HasIndex(x => new { x.TaskId, x.UserId }).IsUnique();
            entity.HasIndex(x => x.UserId);

            entity.HasOne(x => x.Task)
                  .WithMany(t => t.Assignees)
                  .HasForeignKey(x => x.TaskId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.User)
                  .WithMany()
                  .HasForeignKey(x => x.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // ==================== TaskLabel ====================
        builder.Entity<TaskLabel>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Name).IsRequired().HasMaxLength(50);
            entity.Property(x => x.Color).HasMaxLength(20);
            entity.HasIndex(x => x.TaskId);

            entity.HasOne(x => x.Task)
                  .WithMany(t => t.Labels)
                  .HasForeignKey(x => x.TaskId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // ==================== TaskChecklistItem ====================
        builder.Entity<TaskChecklistItem>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Text).IsRequired().HasMaxLength(500);
            entity.HasIndex(x => new { x.TaskId, x.Order });

            entity.HasOne(x => x.Task)
                  .WithMany(t => t.ChecklistItems)
                  .HasForeignKey(x => x.TaskId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // ==================== TaskComment ====================
        builder.Entity<TaskComment>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Body).IsRequired().HasMaxLength(5000);
            entity.HasIndex(x => x.TaskId);
            entity.HasIndex(x => x.AuthorId);
            entity.HasQueryFilter(x => !x.IsDeleted);

            entity.HasOne(x => x.Task)
                  .WithMany(t => t.Comments)
                  .HasForeignKey(x => x.TaskId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.Author)
                  .WithMany()
                  .HasForeignKey(x => x.AuthorId)
                  .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(x => x.ParentComment)
                  .WithMany(c => c.Replies)
                  .HasForeignKey(x => x.ParentCommentId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        // ==================== TaskAttachment ====================
        builder.Entity<TaskAttachment>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.FileName).IsRequired().HasMaxLength(500);
            entity.Property(x => x.FilePath).IsRequired().HasMaxLength(1000);
            entity.Property(x => x.ContentType).IsRequired().HasMaxLength(100);
            entity.HasIndex(x => x.TaskId);
            entity.HasQueryFilter(x => !x.IsDeleted);

            entity.HasOne(x => x.Task)
                  .WithMany(t => t.Attachments)
                  .HasForeignKey(x => x.TaskId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.UploadedBy)
                  .WithMany()
                  .HasForeignKey(x => x.UploadedById)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        // ==================== TaskActivity ====================
        builder.Entity<TaskActivity>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.OldValue).HasMaxLength(1000);
            entity.Property(x => x.NewValue).HasMaxLength(1000);
            entity.HasIndex(x => x.TaskId);
            entity.HasIndex(x => x.CreatedAt);

            entity.HasOne(x => x.Task)
                  .WithMany(t => t.Activities)
                  .HasForeignKey(x => x.TaskId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.User)
                  .WithMany()
                  .HasForeignKey(x => x.UserId)
                  .OnDelete(DeleteBehavior.Restrict);
        });
        // ==================== TaskReminder ====================
        builder.Entity<TaskReminder>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Message).HasMaxLength(500);
            entity.HasIndex(x => new { x.RemindAt, x.IsSent });
            entity.HasIndex(x => x.TaskId);

            entity.HasOne(x => x.Task)
                  .WithMany()
                  .HasForeignKey(x => x.TaskId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.User)
                  .WithMany()
                  .HasForeignKey(x => x.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
        // ==================== TaskTemplate ====================
        builder.Entity<TaskTemplate>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Name).IsRequired().HasMaxLength(200);
            entity.Property(x => x.Title).IsRequired().HasMaxLength(300);
            entity.Property(x => x.TaskDescription).HasMaxLength(5000);
            entity.Property(x => x.LabelsJson).HasMaxLength(2000);
            entity.Property(x => x.ChecklistJson).HasMaxLength(4000);
            entity.HasIndex(x => x.ProjectId);

            entity.HasOne(x => x.Project)
                  .WithMany()
                  .HasForeignKey(x => x.ProjectId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.CreatedBy)
                  .WithMany()
                  .HasForeignKey(x => x.CreatedById)
                  .OnDelete(DeleteBehavior.Restrict);
        });
        // ==================== ActiveTimer ====================
        builder.Entity<ActiveTimer>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Description).HasMaxLength(500);
            entity.HasIndex(x => x.UserId).IsUnique(); // هر کاربر فقط یک تایمر فعال
            entity.HasIndex(x => x.TaskId);

            entity.HasOne(x => x.Task)
                  .WithMany()
                  .HasForeignKey(x => x.TaskId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.User)
                  .WithMany()
                  .HasForeignKey(x => x.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
        // ==================== TaskTemplate ====================
        builder.Entity<TaskTemplate>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Name).IsRequired().HasMaxLength(200);
            entity.Property(x => x.Title).IsRequired().HasMaxLength(300);
            entity.Property(x => x.TaskDescription).HasMaxLength(5000);
            entity.Property(x => x.LabelsJson).HasMaxLength(2000);
            entity.Property(x => x.ChecklistJson).HasMaxLength(4000);
            entity.HasIndex(x => x.ProjectId);

            entity.HasOne(x => x.Project)
                  .WithMany()
                  .HasForeignKey(x => x.ProjectId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.CreatedBy)
                  .WithMany()
                  .HasForeignKey(x => x.CreatedById)
                  .OnDelete(DeleteBehavior.Restrict);
        });
        // ==================== ActiveTimer ====================
        builder.Entity<ActiveTimer>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Description).HasMaxLength(500);
            entity.HasIndex(x => x.UserId).IsUnique(); // هر کاربر فقط یک تایمر فعال
            entity.HasIndex(x => x.TaskId);

            entity.HasOne(x => x.Task)
                  .WithMany()
                  .HasForeignKey(x => x.TaskId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.User)
                  .WithMany()
                  .HasForeignKey(x => x.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
        // ==================== CustomFieldDefinition ====================
        builder.Entity<CustomFieldDefinition>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Name).IsRequired().HasMaxLength(100);
            entity.Property(x => x.Description).HasMaxLength(500);
            entity.Property(x => x.OptionsJson).HasMaxLength(4000);
            entity.Property(x => x.DefaultValue).HasMaxLength(2000);
            entity.HasIndex(x => new { x.ProjectId, x.Order });

            entity.HasOne(x => x.Project)
                  .WithMany()
                  .HasForeignKey(x => x.ProjectId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // ==================== CustomFieldValue ====================
        builder.Entity<CustomFieldValue>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Value).HasMaxLength(2000);
            entity.HasIndex(x => new { x.CustomFieldId, x.TaskId }).IsUnique();

            entity.HasOne(x => x.CustomField)
                  .WithMany(f => f.Values)
                  .HasForeignKey(x => x.CustomFieldId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.Task)
                  .WithMany()
                  .HasForeignKey(x => x.TaskId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
        // ==================== TaskStatusDefinition ====================
        builder.Entity<TaskStatusDefinition>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Name).IsRequired().HasMaxLength(100);
            entity.Property(x => x.Color).HasMaxLength(20);
            entity.HasIndex(x => new { x.ProjectId, x.Order });
            entity.HasIndex(x => new { x.ProjectId, x.Name }).IsUnique();

            entity.HasOne(x => x.Project)
                  .WithMany()
                  .HasForeignKey(x => x.ProjectId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
        // ==================== AuditLog ====================
        builder.Entity<AuditLog>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Action).IsRequired().HasMaxLength(100);
            entity.Property(x => x.EntityType).HasMaxLength(100);
            entity.Property(x => x.Details).HasMaxLength(2000);
            entity.Property(x => x.IpAddress).HasMaxLength(64);
            entity.HasIndex(x => x.UserId);
            entity.HasIndex(x => x.CreatedAt);
            entity.HasIndex(x => new { x.EntityType, x.EntityId });

            entity.HasOne(x => x.User)
                  .WithMany()
                  .HasForeignKey(x => x.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
        // ==================== TaskMention ====================
        builder.Entity<TaskMention>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.HasIndex(x => x.TaskId);
            entity.HasIndex(x => x.MentionedUserId);

            entity.HasOne(x => x.Task)
                  .WithMany()
                  .HasForeignKey(x => x.TaskId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.Comment)
                  .WithMany()
                  .HasForeignKey(x => x.CommentId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.MentionedUser)
                  .WithMany()
                  .HasForeignKey(x => x.MentionedUserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.MentionedByUser)
                  .WithMany()
                  .HasForeignKey(x => x.MentionedByUserId)
                  .OnDelete(DeleteBehavior.Restrict);
        });
        // ==================== TimeEntry ====================
        builder.Entity<TimeEntry>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Description).HasMaxLength(500);
            entity.HasIndex(x => x.TaskId);
            entity.HasIndex(x => x.UserId);
            entity.HasIndex(x => x.LoggedAt);

            entity.HasOne(x => x.Task)
                  .WithMany()
                  .HasForeignKey(x => x.TaskId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.User)
                  .WithMany()
                  .HasForeignKey(x => x.UserId)
                  .OnDelete(DeleteBehavior.Restrict);
        });
        // ==================== TaskRecurrence ====================
        builder.Entity<TaskRecurrence>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.HasIndex(x => x.ParentTaskId).IsUnique();
            entity.HasIndex(x => x.NextRunAt);
            entity.HasIndex(x => x.IsActive);

            entity.HasOne(x => x.ParentTask)
                  .WithMany()
                  .HasForeignKey(x => x.ParentTaskId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
        // ==================== SavedView ====================
        builder.Entity<SavedView>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Name).IsRequired().HasMaxLength(100);
            entity.Property(x => x.FilterJson).HasMaxLength(4000);
            entity.HasIndex(x => x.UserId);

            entity.HasOne(x => x.User)
                  .WithMany()
                  .HasForeignKey(x => x.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.Project)
                  .WithMany()
                  .HasForeignKey(x => x.ProjectId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // ==================== TaskDependency ====================
        builder.Entity<TaskDependency>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.HasIndex(x => new { x.TaskId, x.DependsOnTaskId }).IsUnique();

            entity.HasOne(x => x.Task)
                  .WithMany(t => t.Dependencies)
                  .HasForeignKey(x => x.TaskId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.DependsOnTask)
                  .WithMany(t => t.Dependents)
                  .HasForeignKey(x => x.DependsOnTaskId)
                  .OnDelete(DeleteBehavior.Restrict);
        });
        // ==================== Chat ====================
        builder.Entity<ChatConversation>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.HasIndex(x => x.LastMessageAt);
            entity.HasOne(x => x.CreatedBy).WithMany().HasForeignKey(x => x.CreatedById).OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<ChatParticipant>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.HasIndex(x => new { x.ConversationId, x.UserId }).IsUnique();
            entity.HasOne(x => x.Conversation).WithMany(c => c.Participants).HasForeignKey(x => x.ConversationId).OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(x => x.User).WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<ChatMessage>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.HasIndex(x => new { x.ConversationId, x.CreatedAt });
            entity.HasOne(x => x.Conversation).WithMany(c => c.Messages).HasForeignKey(x => x.ConversationId).OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(x => x.Sender).WithMany().HasForeignKey(x => x.SenderId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(x => x.ParentMessage).WithMany(m => m.Replies).HasForeignKey(x => x.ParentMessageId).OnDelete(DeleteBehavior.Restrict);
        });
    }
}

















