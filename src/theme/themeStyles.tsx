import {radiusVariables,type RadiusScale} from '../system/radii';
import { useId, useMemo } from 'react';
import { fontStyleTokens, type FontStyleName } from '../system/fonts';
import { deriveAccentTokens, toAccentCssVariables, type AccentTokens } from './accent';
import { toCssVariables } from './cssVariables';
import { getThemeTokens, type ThemeMode, type ThemeName, type ThemeTokens } from './theme';

/** Presets come from themes.css; custom palettes inject only their differences. */
export function useThemeStyles({theme, mode, fontStyle, tokens, accents, radii}: {
  theme: ThemeName; mode: ThemeMode; fontStyle: FontStyleName; tokens: ThemeTokens; accents: AccentTokens; radii?:Partial<RadiusScale>;
}) {
  const id = `mx-theme-${useId().replace(/[^a-zA-Z0-9_-]/g, '_')}`;
  const css = useMemo(() => {
    const defaults = {...getThemeTokens(theme, mode), ...fontStyleTokens[fontStyle]};
    const baseline = {
      ...toCssVariables(defaults),
      ...toAccentCssVariables(deriveAccentTokens(getThemeTokens('tertiary', mode), defaults, mode))
    };
    const resolved = {...toCssVariables(tokens), ...toAccentCssVariables(accents),...radiusVariables(radii)};
    const declarations = Object.entries(resolved)
      .filter(([property, value]) => value !== undefined && value !== baseline[property as keyof typeof baseline])
      .map(([property, value]) => `  ${property}: ${value};`);
    return declarations.length
      ? `.mx-theme[data-mx-theme-overrides="${id}"][data-mx-mode][data-mx-theme] {\n${declarations.join('\n')}\n}`
      : undefined;
  }, [theme, mode, fontStyle, tokens, accents, radii, id]);
  return {id, css};
}

/** React owns each scoped rule, so updates, unmounting, and SSR stay in sync. */
export function ThemeStyles({id, css}: {id: string; css?: string}) {
  return css ? <style data-mx-theme-variables={id}>{css}</style> : null;
}
