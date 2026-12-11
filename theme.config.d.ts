export const themeColors: {
  primary: { light: string; dark: string };
  primaryLight: { light: string; dark: string };
  primaryDark: { light: string; dark: string };
  background: { light: string; dark: string };
  surface: { light: string; dark: string };
  surfaceMuted: { light: string; dark: string };
  surfaceHover: { light: string; dark: string };
  footer: { light: string; dark: string };
  foreground: { light: string; dark: string };
  ice: { light: string; dark: string };
  muted: { light: string; dark: string };
  border: { light: string; dark: string };
  orange: { light: string; dark: string };
  orangeLight: { light: string; dark: string };
  textOnPrimary: { light: string; dark: string };
  success: { light: string; dark: string };
  warning: { light: string; dark: string };
  error: { light: string; dark: string };
};

declare const themeConfig: {
  themeColors: typeof themeColors;
};

export default themeConfig;
