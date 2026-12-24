import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

interface Props {
  label: string;
  onPress: () => void;
  background: string;
  color: string;
  busy?: boolean;
  disabled?: boolean;
  testID: string;
}

export function Button({ label, onPress, background, color, busy, disabled, testID }: Props) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!(disabled || busy), busy: !!busy }}
      disabled={disabled || busy}
      // Braces: the press must not wait for async handlers
      onPress={() => {
        onPress();
      }}
      style={({ pressed }) => [styles.button, { backgroundColor: background }, (pressed || disabled) && styles.dim]}
    >
      {busy ? <ActivityIndicator color={color} /> : <Text style={[styles.label, { color }]}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 48, borderRadius: 13, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  label: { fontSize: 15, fontWeight: '700' },
  dim: { opacity: 0.7 },
});
