import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TuiSegmented } from '@taiga-ui/kit';
import { ThemeSwitcherComponent } from './theme-switcher.component';
import { ThemeService } from 'app/core/services/theme.service';
import { getTranslationModuleMock } from 'app/shared/mocks/translation-module.mock';

describe('ThemeSwitcherComponent', () => {
  let component: ThemeSwitcherComponent;
  let fixture: ComponentFixture<ThemeSwitcherComponent>;
  let element: HTMLElement;
  let themeService: ThemeService;

  const option = (label: string) =>
    element.querySelector<HTMLButtonElement>(`button[title="${label}"]`)!;

  const selectedIndex = () =>
    fixture.debugElement.query(By.directive(TuiSegmented)).componentInstance.activeItemIndex();

  const createComponent = async () => {
    fixture = TestBed.createComponent(ThemeSwitcherComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    themeService = TestBed.inject(ThemeService);
    await fixture.whenStable();
  };

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [ThemeSwitcherComponent, getTranslationModuleMock()],
    }).compileComponents();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should create', async () => {
    await createComponent();

    expect(component).toBeTruthy();
  });

  it.each`
    label                    | mode
    ${'themeSwitcher.light'} | ${'light'}
    ${'themeSwitcher.auto'}  | ${'auto'}
    ${'themeSwitcher.dark'}  | ${'dark'}
  `('should switch to the $mode theme when $label is pressed', async ({ label, mode }) => {
    await createComponent();

    option(label).click();
    await fixture.whenStable();

    expect(themeService.mode()).toBe(mode);
  });

  it('should highlight the theme picked in a previous visit', async () => {
    localStorage.setItem('theme', 'dark');

    await createComponent();

    expect(selectedIndex()).toBe(2);
  });
});
