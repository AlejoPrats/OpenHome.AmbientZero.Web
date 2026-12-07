import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Route, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';

@Component({ template: '' })
class StubPageComponent {}

const toStubRoute =
  (resolvedPages: string[]) =>
  ({ path, children, redirectTo, resolve, runGuardsAndResolvers }: Route): Route =>
    redirectTo !== undefined
      ? { path, redirectTo }
      : {
          path,
          component: StubPageComponent,
          runGuardsAndResolvers,
          resolve: resolve && { page: () => resolvedPages.push(path!) },
          children: children?.map(toStubRoute(resolvedPages)),
        };

describe('routes', () => {
  let harness: RouterTestingHarness;
  let router: Router;
  let resolvedPages: string[];

  beforeEach(async () => {
    resolvedPages = [];

    TestBed.configureTestingModule({
      providers: [provideRouter(routes.map(toStubRoute(resolvedPages)))],
    });

    harness = await RouterTestingHarness.create();
    router = TestBed.inject(Router);
  });

  it.each`
    requestedUrl              | expectedUrl
    ${'/does-not-exist'}      | ${'/'}
    ${'/list/does-not-exist'} | ${'/'}
    ${'/list'}                | ${'/list'}
    ${'/sensorDetail/42'}     | ${'/sensorDetail/42'}
  `(
    'should end at $expectedUrl when opening $requestedUrl',
    async ({ requestedUrl, expectedUrl }) => {
      await harness.navigateByUrl(requestedUrl);

      expect(router.url).toBe(expectedUrl);
    },
  );

  describe.each`
    page
    ${'chart'}
    ${'list'}
    ${'settings'}
    ${'advancedSettings'}
  `('when $page is reloaded while open', ({ page }: { page: string }) => {
    beforeEach(async () => {
      await harness.navigateByUrl(`/${page}`);
      await router.navigateByUrl(`/${page}`, { onSameUrlNavigation: 'reload' });
    });

    it('should load its data again', () => {
      expect(resolvedPages.filter((resolvedPage) => resolvedPage === page)).toHaveLength(2);
    });
  });
});
