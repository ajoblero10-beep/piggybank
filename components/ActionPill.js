import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import s from '../appStyles';
import { C } from '../appTheme';
import { ScalePress } from './Motion';

export default function ActionPill({ icon, label, onPress }) {
  return (
    <ScalePress onPress={onPress} outerStyle={{ flex: 1 }} style={{ alignItems: 'center' }} to={0.92}>
      <View style={s.actionIcon}>
        <Ionicons name={icon} size={26} color={C.primary} />
      </View>
      <Text style={s.actionText}>{label}</Text>
    </ScalePress>
  );
}
