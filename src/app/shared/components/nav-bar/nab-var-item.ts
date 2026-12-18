import { TourTarget } from 'app/core/components/onboarding/models/tour-target';

export interface NabVarItem {
  id: number;
  selectorId: string;
  tourTarget?: TourTarget;
  label: string;
  icon: string;
  hint?: string;
  enabled: boolean;
}
