import type {
  ProjectInfo,
  BugReport,
  BugReportSummary,
  PaginatedResponse,
} from "./types.js";

export class BugoonClient {
  private apiUrl: string;
  private secretKey: string;

  constructor(apiUrl: string, secretKey: string) {
    this.apiUrl = apiUrl.replace(/\/$/, "");
    this.secretKey = secretKey;
  }

  private async request<T>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.apiUrl}${path}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        "X-Bugoon-Secret-Key": this.secretKey,
        ...(options.headers as Record<string, string>),
      },
    });

    if (!response.ok) {
      const body = await response.text();
      let errorMessage: string;
      try {
        const parsed = JSON.parse(body);
        errorMessage = parsed.error || `HTTP ${response.status}`;
      } catch {
        errorMessage = `HTTP ${response.status}: ${body}`;
      }
      throw new Error(errorMessage);
    }

    if (response.status === 204) return undefined as T;
    return response.json() as Promise<T>;
  }

  async getProject(): Promise<ProjectInfo> {
    return this.request<ProjectInfo>("/api/v1/mcp/project");
  }

  async listBugReports(
    projectId: number,
    params?: {
      status?: string;
      severity?: string;
      page?: number;
      per_page?: number;
    }
  ): Promise<PaginatedResponse<BugReportSummary>> {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.set("status", params.status);
    if (params?.severity) searchParams.set("severity", params.severity);
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.per_page) searchParams.set("per_page", String(params.per_page));
    const query = searchParams.toString();
    return this.request<PaginatedResponse<BugReportSummary>>(
      `/api/v1/projects/${projectId}/bug_reports${query ? `?${query}` : ""}`
    );
  }

  async getBugReport(id: number): Promise<BugReport> {
    return this.request<BugReport>(`/api/v1/bug_reports/${id}`);
  }

  async updateBugReport(
    id: number,
    data: {
      status?: string;
      title?: string;
      description?: string;
      severity?: string;
    }
  ): Promise<BugReport> {
    return this.request<BugReport>(`/api/v1/bug_reports/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }
}
