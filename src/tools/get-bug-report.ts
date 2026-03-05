import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { BugoonClient } from "../client.js";

export function registerGetBugReport(
  server: McpServer,
  client: BugoonClient
) {
  server.tool(
    "get_bug_report",
    "Get full details of a bug report",
    {
      bug_report_id: z.number().int().positive().describe("Bug report ID"),
    },
    async ({ bug_report_id }) => {
      const br = await client.getBugReport(bug_report_id);

      const sections: string[] = [];

      // Header
      sections.push(`# Bug Report #${br.id}`);
      sections.push("");

      // Basic info
      sections.push(`**Status:** ${br.status}`);
      sections.push(`**Severity:** ${br.severity}`);
      sections.push(`**Page URL:** ${br.page_url}`);
      if (br.title) sections.push(`**Title:** ${br.title}`);
      if (br.reporter_name) sections.push(`**Reporter:** ${br.reporter_name}`);
      if (br.reporter_email) sections.push(`**Email:** ${br.reporter_email}`);
      sections.push(`**Created:** ${br.created_at}`);
      sections.push(`**Updated:** ${br.updated_at}`);
      sections.push("");

      // Description
      if (br.description) {
        sections.push("## Description");
        sections.push(br.description);
        sections.push("");
      }

      // Bug details
      if (br.actual_behavior) {
        sections.push("## What happened (Actual Behavior)");
        sections.push(br.actual_behavior);
        sections.push("");
      }

      if (br.expected_behavior) {
        sections.push("## Expected Behavior");
        sections.push(br.expected_behavior);
        sections.push("");
      }

      if (br.steps_to_reproduce) {
        sections.push("## Steps to Reproduce");
        sections.push(br.steps_to_reproduce);
        sections.push("");
      }

      // DOM selector
      if (br.dom_selector) {
        sections.push("## DOM Selector");
        sections.push(`\`${br.dom_selector}\``);
        sections.push("");
      }

      // Environment
      const envLines: string[] = [];
      if (br.browser)
        envLines.push(
          `- Browser: ${br.browser}${br.browser_version ? ` ${br.browser_version}` : ""}`
        );
      if (br.os)
        envLines.push(
          `- OS: ${br.os}${br.os_version ? ` ${br.os_version}` : ""}`
        );
      if (br.device) envLines.push(`- Device: ${br.device}`);
      if (br.viewport_width && br.viewport_height)
        envLines.push(`- Viewport: ${br.viewport_width}x${br.viewport_height}`);
      if (br.screen_width && br.screen_height)
        envLines.push(`- Screen: ${br.screen_width}x${br.screen_height}`);
      if (br.device_pixel_ratio)
        envLines.push(`- DPR: ${br.device_pixel_ratio}`);
      if (br.color_scheme) envLines.push(`- Color Scheme: ${br.color_scheme}`);
      if (br.language) envLines.push(`- Language: ${br.language}`);
      if (br.timezone) envLines.push(`- Timezone: ${br.timezone}`);
      if (br.scroll_x !== null && br.scroll_y !== null)
        envLines.push(`- Scroll Position: ${br.scroll_x}, ${br.scroll_y}`);

      if (envLines.length > 0) {
        sections.push("## Environment");
        sections.push(...envLines);
        sections.push("");
      }

      // Console errors
      if (br.console_errors) {
        sections.push("## Console Errors");
        sections.push("```");
        sections.push(br.console_errors);
        sections.push("```");
        sections.push("");
      }

      // Network errors
      if (br.network_errors) {
        sections.push("## Network Errors");
        sections.push("```");
        sections.push(br.network_errors);
        sections.push("```");
        sections.push("");
      }

      // Interaction steps
      if (br.interaction_steps && br.interaction_steps.length > 0) {
        sections.push("## User Interaction Steps");
        for (let i = 0; i < br.interaction_steps.length; i++) {
          const step = br.interaction_steps[i];
          sections.push(`${i + 1}. ${JSON.stringify(step)}`);
        }
        sections.push("");
      }

      // Screenshot
      if (br.screenshot_path) {
        sections.push("## Screenshot");
        sections.push(`Path: ${br.screenshot_path}`);
        sections.push("");
      }

      // GitHub Issue
      if (br.github_issue_number) {
        sections.push("## GitHub Issue");
        sections.push(`Issue #${br.github_issue_number}`);
        if (br.github_issue_url) sections.push(`URL: ${br.github_issue_url}`);
        sections.push("");
      }

      // Notion
      if (br.notion_page_id) {
        sections.push("## Notion");
        sections.push(`Page ID: ${br.notion_page_id}`);
        if (br.notion_page_url) sections.push(`URL: ${br.notion_page_url}`);
        sections.push("");
      }

      return {
        content: [{ type: "text" as const, text: sections.join("\n") }],
      };
    }
  );
}
