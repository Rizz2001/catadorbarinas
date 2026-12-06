export type SeasonalThemeId =
  | 'none'
  | 'navidad'
  | 'carnaval'
  | 'halloween'
  | 'pascua'
  | 'san_valentin'
  | 'ano_nuevo';

export type SeasonalIntensity = 'sutil' | 'normal' | 'festivo';

export interface SeasonalEffectConfig {
  active: boolean;
  theme: SeasonalThemeId;
  intensity: SeasonalIntensity;
}
