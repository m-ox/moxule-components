import {
  createContext,
  type HTMLAttributes,
  type ReactNode,
  useContext,
  useMemo
} from "react";
import { toCssVariables } from "./cssVariables";
import { fontStyleTokens, type FontStyleName } from "../system/fonts";
import { derivePageShellBackground, deriveThemeFromColor, normalizeHexColor, getThemeTokens, type ThemeMode, type ThemeName, type ThemeTokens } from "./theme";

interface ThemeContextValue {
  mode: ThemeMode;
  theme: ThemeName;
  tokens: ThemeTokens;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  mode?: ThemeMode;
  theme?: ThemeName;
  fontStyle?: FontStyleName;
  customTokens?: Partial<ThemeTokens>;
  primaryColor?: string;
  /** Optional independent palette for the page backdrop, navbar and footer. */
  backdropTheme?: ThemeName;
  backdropColor?: string;
}

export function ThemeProvider({
  children,
  mode = "light",
  theme = "primary",
  fontStyle = "clear",
  customTokens,
  primaryColor,
  backdropTheme,
  backdropColor,
  style,
  className,
  ...props
}: ThemeProviderProps) {
  const resolvedPrimaryColor = primaryColor ? normalizeHexColor(primaryColor) : undefined;
  const resolvedBackdropColor = backdropColor ? normalizeHexColor(backdropColor) : undefined;
  const separateBackdrop = Boolean(resolvedBackdropColor || backdropTheme);
  const derivedPageShellBg = !separateBackdrop && customTokens?.buttonPrimaryBg && customTokens.pageShellBg === undefined
    ? derivePageShellBackground(customTokens.buttonPrimaryBg, mode)
    : undefined;
  const tokens = useMemo(() => {
    const baseTokens = resolvedPrimaryColor ? deriveThemeFromColor(resolvedPrimaryColor, mode) : getThemeTokens(theme, mode);
    const backdrop = resolvedBackdropColor ? deriveThemeFromColor(resolvedBackdropColor, mode)
      : backdropTheme ? getThemeTokens(backdropTheme, mode) : undefined;
    const fontTokens = fontStyleTokens[fontStyle];
    return {
      ...baseTokens,
      ...fontTokens,
      ...(backdrop ? { pageShellBg: backdrop.pageShellBg, chromeBg: backdrop.chromeBg, chromeText: backdrop.chromeText } : null),
      ...(derivedPageShellBg ? { pageShellBg: derivedPageShellBg } : null),
      ...customTokens
    };
  }, [theme, mode, fontStyle, customTokens, derivedPageShellBg, resolvedPrimaryColor, resolvedBackdropColor, backdropTheme]);

  const needsBackdropVariables = Boolean(resolvedBackdropColor || (backdropTheme && (backdropTheme !== theme || resolvedPrimaryColor)));
  const value = useMemo(
    () => ({
      mode,
      theme,
      tokens
    }),
    [mode, theme, tokens]
  );

  return (
    <ThemeContext.Provider value={value}>
      <div
        className={["mx-theme", className].filter(Boolean).join(" ")}
        data-mx-font-style={fontStyle}
        data-mx-mode={mode}
        data-mx-theme={theme}
        data-mx-backdrop-theme={backdropTheme}
        data-mx-backdrop-custom={resolvedBackdropColor ? true : undefined}
        style={{
          ...(customTokens || resolvedPrimaryColor || needsBackdropVariables ? toCssVariables({
            ...((resolvedPrimaryColor || needsBackdropVariables) ? tokens : null),
            ...customTokens,
            ...(derivedPageShellBg ? { pageShellBg: derivedPageShellBg } : null)
          }) : null),
          ...style
        }}
        {...props}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    const fallbackTheme = "primary";
    const fallbackMode = "light";
    return {
      theme: fallbackTheme,
      mode: fallbackMode,
      tokens: getThemeTokens(fallbackTheme, fallbackMode)
    };
  }

  return context;
}
