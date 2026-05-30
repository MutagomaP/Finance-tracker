import { DefaultTheme } from 'react-native-paper';

export const colors = {
  primary: '#2563EB',
  secondary: '#10B981',
  background: '#F9FAFB',
  surface: '#FFFFFF',
  text: '#111827',
  muted: '#6B7280',
  border: '#E5E7EB',
  danger: '#EF4444',
  warning: '#F59E0B',
  white: '#FFFFFF',
};

export const categoryColors = {
  Food: '#F59E0B',
  Transportation: '#3B82F6',
  Housing: '#8B5CF6',
  Entertainment: '#EC4899',
  Education: '#10B981',
  Health: '#EF4444',
  Other: '#6B7280',
};

export const paperTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    secondary: colors.secondary,
    background: colors.background,
    surface: colors.surface,
    text: colors.text,
    error: colors.danger,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};
