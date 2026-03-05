import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { BugoonClient } from "../client.js";

export function registerTriageBugPrompt(
  server: McpServer,
  client: BugoonClient
) {
  server.prompt(
    "triage_bug",
    "Analyze a bug report and assess its severity and likely cause",
    { bug_report_id: z.string().describe("Bug report ID") },
    async ({ bug_report_id }) => {
      const br = await client.getBugReport(Number(bug_report_id));

      const sections: string[] = [];

      sections.push("Please triage the following bug report:");
      sections.push("");
      sections.push(`## Bug Report #${br.id}`);
      sections.push("");
      sections.push(`**Page URL:** ${br.page_url}`);
      sections.push(`**Current Severity:** ${br.severity}`);
      sections.push(`**Current Status:** ${br.status}`);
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

      if (br.dom_selector) {
        sections.push(`### Related DOM element: \`${br.dom_selector}\``);
        sections.push("");
      }

      // Environment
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
      if (br.device) envParts.push(`Device: ${br.device}`);

      if (envParts.length > 0) {
        sections.push("### Environment");
        sections.push(envParts.join(" | "));
        sections.push("");
      }

      sections.push("---");
      sections.push("Please analyze this bug report and provide:");
      sections.push("1. **Severity assessment** - Is the reported severity accurate? Should it be higher or lower?");
      sections.push("2. **Likely cause** - What is the probable root cause based on the errors and context?");
      sections.push("3. **Affected area** - Which files or components are likely involved?");
      sections.push("4. **Recommendation** - Should this be fixed immediately, or can it be deferred?");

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
