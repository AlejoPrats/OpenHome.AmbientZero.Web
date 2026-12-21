import {
  HttpErrorResponse,
  HttpHeaders,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { delay, Observable, of, switchMap, throwError } from 'rxjs';

import { MockResponse } from 'mock-api/mock-backend';
import { DemoBackend } from './demo-backend';

const API_PREFIX = '/api';

export const demoInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith(`${API_PREFIX}/`)) {
    return next(request);
  }

  const backend = inject(DemoBackend);
  const url = new URL(request.urlWithParams, 'http://demo');
  const response = backend.handle({
    method: request.method,
    path: url.pathname.slice(API_PREFIX.length),
    query: url.searchParams,
    body: request.body,
  });

  return of(response).pipe(
    delay(backend.responseDelayMs),
    switchMap((mock) => toHttpResponse(request, mock)),
  );
};

function toHttpResponse(
  request: HttpRequest<unknown>,
  { status, body, headers }: MockResponse,
): Observable<HttpResponse<unknown>> {
  const options = { status, url: request.url, headers: new HttpHeaders(headers) };

  if (status >= 400) {
    return throwError(() => new HttpErrorResponse(options));
  }
  if (request.responseType === 'blob') {
    return of(new HttpResponse({ ...options, body: new Blob([String(body ?? '')]) }));
  }
  return of(new HttpResponse({ ...options, body: asSentOverNetwork(body) }));
}

function asSentOverNetwork(body: unknown): unknown {
  return body === undefined ? null : JSON.parse(JSON.stringify(body));
}
