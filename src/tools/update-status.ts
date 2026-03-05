import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { BugoonClient } from "../client.js";

export function registerUpdateStatus(
  server: McpServer,
  client: BugoonClient
) {
  server.tool(
    "update_bug_report_status",
    "Update a bug report's status and optionally its title, description, or severity",
    {
      bug_report_id: z.number().int().positive().describe("Bug report ID"),
      status: z
        .enum(["triage", "open", "in_progress", "resolved", "closed"])
        .describe("New status"),
      title: z.string().optional().describe("Update the title"),
      description: z.string().optional().describe("Update the description"),
      severity: z
        .enum(["critical", "major", "minor", "trivial"])
        .optional()
        .describe("Update the severity"),
    },
    async ({ bug_report_id, status, title, description, severity }) => {
      const data: Record<string, string> = { status };
      if (title !== undefined) data.title = title;
      if (description !== undefined) data.description = description;
      if (severity !== undefined) data.severity = severity;

      const updated = await client.updateBugReport(bug_report_id, data);

      return {
        content: [
          {
            type: "text" as const,
            text: `Bug report #${updated.id} updated.\nStatus: ${updated.status}\nTitle: ${updated.title || "(no title)"}`,
          },
        ],
      };
    }
  );
}
