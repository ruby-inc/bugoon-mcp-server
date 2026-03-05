import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { BugoonClient } from "./client.js";
import { registerGetProject } from "./tools/get-project.js";
import { registerListBugReports } from "./tools/list-bug-reports.js";
import { registerGetBugReport } from "./tools/get-bug-report.js";
import { registerGetScreenshot } from "./tools/get-screenshot.js";
import { registerUpdateStatus } from "./tools/update-status.js";
import { registerFixBugPrompt } from "./prompts/fix-bug.js";
import { registerTriageBugPrompt } from "./prompts/triage-bug.js";

export function createServer(): McpServer {
  const apiUrl = process.env.BUGOON_API_URL;
  const secretKey = process.env.BUGOON_SECRET_KEY;
  const firebaseBucket = process.env.BUGOON_FIREBASE_BUCKET;

  if (!apiUrl) {
    throw new Error("BUGOON_API_URL environment variable is required");
  }
  if (!secretKey) {
    throw new Error("BUGOON_SECRET_KEY environment variable is required");
  }

  const client = new BugoonClient(apiUrl, secretKey);

  const server = new McpServer({
    name: "bugoon",
    version: "1.0.0",
  });

  // Register tools
  registerGetProject(server, client);
  registerListBugReports(server, client);
  registerGetBugReport(server, client);
  registerGetScreenshot(server, client, firebaseBucket);
  registerUpdateStatus(server, client);

  // Register prompts
  registerFixBugPrompt(server, client);
  registerTriageBugPrompt(server, client);

  return server;
}
