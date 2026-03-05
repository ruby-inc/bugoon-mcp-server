import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { BugoonClient } from "../client.js";

export function registerGetScreenshot(
  server: McpServer,
  client: BugoonClient,
  firebaseBucket?: string
) {
  server.tool(
    "get_screenshot_url",
    "Get the screenshot URL for a bug report",
    {
      bug_report_id: z.number().int().positive().describe("Bug report ID"),
    },
    async ({ bug_report_id }) => {
      const br = await client.getBugReport(bug_report_id);

      if (!br.screenshot_path) {
        return {
          content: [
            {
              type: "text" as const,
              text: "No screenshot available for this bug report.",
            },
          ],
        };
      }

      let url: string;
      if (firebaseBucket) {
        const encodedPath = encodeURIComponent(br.screenshot_path);
        url = `https://firebasestorage.googleapis.com/v0/b/${firebaseBucket}/o/${encodedPath}?alt=media`;
      } else {
        url = br.screenshot_path;
      }

      return {
        content: [
          {
            type: "text" as const,
            text: `Screenshot URL: ${url}\nPath: ${br.screenshot_path}`,
          },
        ],
      };
    }
  );
}
