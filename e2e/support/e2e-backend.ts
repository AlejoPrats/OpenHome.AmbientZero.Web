import { Page, Request, Route } from '@playwright/test';
import { MockBackend } from 'mock-api/mock-backend';

type Handler = (route: Route, request: Request) => Promise<void>;

export interface ApiCall {
  method: string;
  path: string;
  query: URLSearchParams;
  body: string | null;
}

export class E2eBackend extends MockBackend {
  readonly calls: ApiCall[] = [];
  private readonly overrides = new Map<string, Handler>();

  constructor(private readonly page: Page) {
    super();
  }

  async install(): Promise<void> {
    await this.page.route('**/api/**', (route, request) => this.respond(route, request));
  }

  override(method: string, path: string, handler: Handler): void {
    this.overrides.set(`${method} ${path}`, handler);
  }

  removeOverride(method: string, path: string): void {
    this.overrides.delete(`${method} ${path}`);
  }

  callsTo(method: string, path: string): ApiCall[] {
    return this.calls.filter((call) => call.method === method && call.path === path);
  }

  lastBodyOf(method: string, path: string): unknown {
    const body = this.callsTo(method, path).at(-1)?.body;
    if (!body) {
      throw new Error(`No ${method} ${path} request with a body was made`);
    }
    return JSON.parse(body);
  }

  private async respond(route: Route, request: Request): Promise<void> {
    const url = new URL(request.url());
    const path = url.pathname.replace(/^\/api/, '');
    const method = request.method();
    const body = request.postData();
    this.calls.push({ method, path, query: url.searchParams, body });

    const override = this.overrides.get(`${method} ${path}`);
    if (override) {
      return override(route, request);
    }

    const response = this.handle({
      method,
      path,
      query: url.searchParams,
      body: parseBody(body),
    });

    if (response.headers) {
      return route.fulfill({
        status: response.status,
        body: String(response.body),
        headers: response.headers,
      });
    }
    if (response.body === undefined) {
      return route.fulfill({ status: response.status, body: '' });
    }
    return route.fulfill({ status: response.status, json: response.body });
  }
}

function parseBody(body: string | null): unknown {
  if (!body) {
    return null;
  }
  try {
    return JSON.parse(body);
  } catch {
    return body;
  }
}
