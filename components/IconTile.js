import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../appTheme';

const TONES = {
  soft:  { bg: C.soft,     fg: C.primary },
  royal: { bg: C.primary,  fg: '#FFFFFF' },
  gold:  { bg: C.goldSoft, fg: C.goldDark },
  green: { bg: C.greenSoft, fg: C.green },
  red:   { bg: C.redSoft,  fg: C.red },
  light: { bg: '#FFFFFF',  fg: C.primary },
};

export default function IconTile({ name, size = 44, tone = 'soft', radius, style }) {
  const t = TONES[tone] || TONES.soft;
  return (
    <View style={[{
      width: size, height: size, borderRadius: radius ?? Math.round(size * 0.34),
      backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center',
    }, style]}>
      <Ionicons name={name} size={Math.round(size * 0.48)} color={t.fg} />
    </View>
  );
}
