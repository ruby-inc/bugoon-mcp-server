import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { BugoonClient } from "../client.js";

export function registerListBugReports(
  server: McpServer,
  client: BugoonClient
) {
  server.tool(
    "list_bug_reports",
    "List bug reports with optional filters",
    {
      status: z
        .enum(["triage", "open", "in_progress", "resolved", "closed"])
        .optional()
        .describe("Filter by status"),
      severity: z
        .enum(["critical", "major", "minor", "trivial"])
        .optional()
        .describe("Filter by severity"),
      page: z.number().int().positive().optional().describe("Page number"),
      per_page: z
        .number()
        .int()
        .min(1)
        .max(100)
        .optional()
        .describe("Items per page (max 100)"),
    },
    async ({ status, severity, page, per_page }) => {
      const project = await client.getProject();
      const result = await client.listBugReports(project.id, {
        status,
        severity,
        page,
        per_page,
      });

      if (result.data.length === 0) {
        return {
          content: [{ type: "text" as const, text: "No bug reports found." }],
        };
      }

      const lines = [
        `Bug Reports (${result.meta.total_count} total, page ${result.meta.current_page}/${result.meta.total_pages}):`,
        "",
      ];

      for (const br of result.data) {
        const title = br.title || "(no title)";
        const issue = br.github_issue_number
          ? ` [#${br.github_issue_number}]`
          : "";
        lines.push(
          `- #${br.id} [${br.status}] [${br.severity}] ${title}${issue}`
        );
        lines.push(`  URL: ${br.page_url}`);
        if (br.reporter_name) {
          lines.push(`  Reporter: ${br.reporter_name}`);
        }
        lines.push(`  Created: ${br.created_at}`);
        lines.push("");
      }

      return {
        content: [{ type: "text" as const, text: lines.join("\n") }],
      };
    }
  );
}
