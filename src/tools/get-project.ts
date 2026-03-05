import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { BugoonClient } from "../client.js";

export function registerGetProject(server: McpServer, client: BugoonClient) {
  server.tool("get_project", "Get project info (connection verification)", {}, async () => {
    const project = await client.getProject();

    const lines = [
      `Project: ${project.name} (${project.slug})`,
      `ID: ${project.id}`,
      `Active: ${project.is_active}`,
      `GitHub: ${project.github_connected ? `Connected (${project.github_repo})` : "Not connected"}`,
      `Slack: ${project.slack_connected ? "Connected" : "Not connected"}`,
      `Notion: ${project.notion_connected ? "Connected" : "Not connected"}`,
      `Created: ${project.created_at}`,
    ];

    return {
      content: [{ type: "text" as const, text: lines.join("\n") }],
    };
  });
}
