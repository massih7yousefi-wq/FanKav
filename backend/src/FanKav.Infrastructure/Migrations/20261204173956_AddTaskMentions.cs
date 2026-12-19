using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FanKav.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddTaskMentions : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "TaskMentions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    TaskId = table.Column<Guid>(type: "uuid", nullable: false),
                    CommentId = table.Column<Guid>(type: "uuid", nullable: true),
                    MentionedUserId = table.Column<string>(type: "text", nullable: false),
                    MentionedByUserId = table.Column<string>(type: "text", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TaskMentions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_TaskMentions_AspNetUsers_MentionedByUserId",
                        column: x => x.MentionedByUserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_TaskMentions_AspNetUsers_MentionedUserId",
                        column: x => x.MentionedUserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_TaskMentions_TaskComments_CommentId",
                        column: x => x.CommentId,
                        principalTable: "TaskComments",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_TaskMentions_Tasks_TaskId",
                        column: x => x.TaskId,
                        principalTable: "Tasks",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_TaskMentions_CommentId",
                table: "TaskMentions",
                column: "CommentId");

            migrationBuilder.CreateIndex(
                name: "IX_TaskMentions_MentionedByUserId",
                table: "TaskMentions",
                column: "MentionedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_TaskMentions_MentionedUserId",
                table: "TaskMentions",
                column: "MentionedUserId");

            migrationBuilder.CreateIndex(
                name: "IX_TaskMentions_TaskId",
                table: "TaskMentions",
                column: "TaskId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "TaskMentions");
        }
    }
}
