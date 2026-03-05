export interface ProjectInfo {
  id: number;
  name: string;
  slug: string;
  is_active: boolean;
  github_repo: string | null;
  github_connected: boolean;
  slack_connected: boolean;
  notion_connected: boolean;
  created_at: string;
  updated_at: string;
}

export interface BugReportSummary {
  id: number;
  project_id: number;
  title: string | null;
  severity: string;
  status: string;
  page_url: string;
  reporter_name: string | null;
  reporter_email: string | null;
  github_issue_number: number | null;
  github_issue_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface BugReport {
  id: number;
  project_id: number;
  title: string | null;
  description: string | null;
  actual_behavior: string | null;
  expected_behavior: string | null;
  steps_to_reproduce: string | null;
  severity: string;
  status: string;
  page_url: string;
  screenshot_path: string | null;
  recording_path: string | null;
  dom_selector: string | null;
  reporter_name: string | null;
  reporter_email: string | null;
  browser: string | null;
  browser_version: string | null;
  os: string | null;
  os_version: string | null;
  device: string | null;
  viewport_width: number | null;
  viewport_height: number | null;
  screen_width: number | null;
  screen_height: number | null;
  device_pixel_ratio: number | null;
  color_scheme: string | null;
  language: string | null;
  timezone: string | null;
  scroll_x: number | null;
  scroll_y: number | null;
  console_errors: string | null;
  network_errors: string | null;
  annotation_data: Record<string, unknown>;
  interaction_steps: Record<string, unknown>[];
  metadata: Record<string, unknown>;
  github_issue_number: number | null;
  github_issue_url: string | null;
  notion_page_id: string | null;
  notion_page_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    current_page: number;
    per_page: number;
    total_count: number;
    total_pages: number;
  };
}
