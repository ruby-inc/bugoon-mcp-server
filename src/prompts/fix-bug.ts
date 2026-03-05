import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { BugoonClient } from "../client.js";

export function registerFixBugPrompt(
  server: McpServer,
  client: BugoonClient
) {
  server.prompt(
    "fix_bug",
    "Fetch bug report details and generate a fix-oriented prompt",
    { bug_report_id: z.string().describe("Bug report ID") },
    async ({ bug_report_id }) => {
      const br = await client.getBugReport(Number(bug_report_id));

      const sections: string[] = [];

      sections.push("Please fix the following bug:");
      sections.push("");
      sections.push(`## Bug Report #${br.id}`);
      sections.push("");
      sections.push(`**Page URL:** ${br.page_url}`);
      sections.push(`**Severity:** ${br.severity}`);
      sections.push(`**Status:** ${br.status}`);
      sections.push("");

      if (br.title) {
        sections.push(`**Title:** ${br.title}`);
        sections.push("");
      }

      if (br.actual_behavior) {
        sections.push("### What happened");
        sections.push(br.actual_behavior);
        sections.push("");
      }

      if (br.expected_behavior) {
        sections.push("### Expected behavior");
        sections.push(br.expected_behavior);
        sections.push("");
      }

      if (br.steps_to_reproduce) {
        sections.push("### Steps to reproduce");
        sections.push(br.steps_to_reproduce);
        sections.push("");
      }

      if (br.dom_selector) {
        sections.push(`### Related DOM element`);
        sections.push(`\`${br.dom_selector}\``);
        sections.push("");
      }

      if (br.console_errors) {
        sections.push("### Console errors");
        sections.push("```");
        sections.push(br.console_errors);
        sections.push("```");
        sections.push("");
      }

      if (br.network_errors) {
        sections.push("### Network errors");
        sections.push("```");
        sections.push(br.network_errors);
        sections.push("```");
        sections.push("");
      }

      // Environment context
      const envParts: string[] = [];
      if (br.browser)
        envParts.push(
          `Browser: ${br.browser}${br.browser_version ? ` ${br.browser_version}` : ""}`
        );
      if (br.os)
        envParts.push(
          `OS: ${br.os}${br.os_version ? ` ${br.os_version}` : ""}`
        );
      if (br.viewport_width && br.viewport_height)
        envParts.push(`Viewport: ${br.viewport_width}x${br.viewport_height}`);

      if (envParts.length > 0) {
        sections.push("### Environment");
        sections.push(envParts.join(" | "));
        sections.push("");
      }

      sections.push("---");
      sections.push(
        "Find the root cause, fix the bug, and verify the fix handles the reported scenario."
      );
      sections.push(
        "After fixing, update the bug report status to `in_progress` using the `update_bug_report_status` tool."
      );

      return {
        messages: [
          {
            role: "user" as const,
            content: {
              type: "text" as const,
              text: sections.join("\n"),
            },
          },
        ],
      };
    }
  );
}
