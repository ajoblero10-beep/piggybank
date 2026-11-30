import React from 'react';
import { Text, ActivityIndicator } from 'react-native';
import s from '../appStyles';
import { C } from '../appTheme';
import { ScalePress } from './Motion';

export default function Button({ label, onPress, busy, disabled, variant = 'primary', style }) {
  const off = disabled || busy;
  return (
    <ScalePress onPress={onPress} disabled={off} to={0.97}
      style={[s.btn, variant === 'gold' && s.btnGold, variant === 'ghost' && s.btnGhost, disabled && s.btnOff, style]}>
      {busy
        ? <ActivityIndicator color={variant === 'ghost' ? C.primary : '#fff'} />
        : <Text style={[s.btnText, variant === 'ghost' && { color: C.primary }]}>{label}</Text>}
    </ScalePress>
  );
}
