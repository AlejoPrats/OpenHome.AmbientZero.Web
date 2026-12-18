import { ChangeDetectionStrategy, Component, input, linkedSignal, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TuiTextfield } from '@taiga-ui/core';
import { tuiScrollbarOptionsProvider } from '@taiga-ui/core/components/scrollbar';
import { TuiChevron, TuiDataListWrapper, TuiFlagPipe, TuiSelect } from '@taiga-ui/kit';
import { LanguageInterface } from './language-interface';
import { provideTranslocoScope, TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'app-language-selector',
  imports: [
    FormsModule,
    TuiTextfield,
    TuiChevron,
    TuiDataListWrapper,
    TuiSelect,
    TuiFlagPipe,
    TranslocoModule,
  ],
  templateUrl: './language-selector.component.html',
  styleUrl: './language-selector.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    tuiScrollbarOptionsProvider({ mode: 'hover' }),
    provideTranslocoScope({ scope: 'components/language-selector', alias: 'languageSelector' }),
  ],
})
export class LanguageSelectorComponent {
  readonly selectedLanguage = input<string | null>(null);
  valueChanged = output<string | undefined>();

  public readonly languages: LanguageInterface[] = [
    { name: 'english', countryIsoCode: 'GB', translocoCode: 'en' },
    { name: 'spanish', countryIsoCode: 'ES', translocoCode: 'es' },
    { name: 'french', countryIsoCode: 'FR', translocoCode: 'fr' },
    { name: 'chinese', countryIsoCode: 'CN', translocoCode: 'zh' },
  ];

  protected readonly value = linkedSignal(
    () =>
      this.languages.find((language) => language.translocoCode === this.selectedLanguage()) ?? null,
  );

  protected select(language: LanguageInterface | null) {
    this.value.set(language);
    this.valueChanged.emit(language?.translocoCode);
  }

  capitalize(value: string): string {
    if (value !== undefined) {
      return `${value.charAt(0).toUpperCase()}${value.slice(1)}`;
    }

    return value;
  }
}
