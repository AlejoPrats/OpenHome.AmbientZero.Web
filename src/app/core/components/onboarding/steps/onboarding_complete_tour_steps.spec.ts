import en from '../../../../../../public/i18n/onboarding/en.json';
import es from '../../../../../../public/i18n/onboarding/es.json';
import fr from '../../../../../../public/i18n/onboarding/fr.json';
import zh from '../../../../../../public/i18n/onboarding/zh.json';
import { ONBOARDING_COMPLETE_TOUR_STEPS } from './onboarding_complete_tour_steps';

describe('Complete tour steps', () => {
  let stepTexts: (string | undefined)[];

  beforeEach(() => {
    stepTexts = ONBOARDING_COMPLETE_TOUR_STEPS.flatMap(({ title, description }) => [
      title,
      description,
    ]);
  });

  it.each([
    ['English', en],
    ['Spanish', es],
    ['French', fr],
    ['Chinese', zh],
  ])('should have every title and description in %s', (_language, translations) => {
    expect(Object.keys(translations)).toEqual(expect.arrayContaining(stepTexts));
  });
});
