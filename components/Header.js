import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import s from '../appStyles';
import { C } from '../appTheme';

export default function Header({ title, onBack }) {
  return (
    <View style={s.header}>
      <TouchableOpacity onPress={onBack} style={s.headerBack} activeOpacity={0.7}>
        <Ionicons name="chevron-back" size={22} color={C.text} />
      </TouchableOpacity>
      <Text style={s.headerTitle}>{title}</Text>
      <View style={{ width: 42 }} />
    </View>
  );
}
