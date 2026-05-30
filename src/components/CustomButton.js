import React from 'react';
import { StyleSheet } from 'react-native';
import { Button } from 'react-native-paper';

import { colors } from '../theme/theme';

/**
 * Thin wrapper around Paper's Button to keep button styling consistent.
 */
const CustomButton = ({
  children,
  onPress,
  loading = false,
  disabled = false,
  mode = 'contained',
  color = colors.primary,
  icon,
  style,
}) => {
  return (
    <Button
      mode={mode}
      onPress={onPress}
      loading={loading}
      disabled={disabled || loading}
      icon={icon}
      buttonColor={mode === 'contained' ? color : undefined}
      textColor={mode === 'contained' ? colors.white : color}
      style={[styles.button, style]}
      contentStyle={styles.content}
      labelStyle={styles.label}
    >
      {children}
    </Button>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
  },
  content: {
    paddingVertical: 6,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
  },
});

export default CustomButton;
