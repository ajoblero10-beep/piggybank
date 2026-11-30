import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import s from '../appStyles';
import { C } from '../appTheme';

const items = [
  ['home', 'Home', 'home'],
  ['loans', 'Loans', 'school'],
  ['history', 'History', 'time'],
  ['account', 'Account', 'person'],
];

export default function BottomTabs({ tab, setTab }) {
  return (
    <View style={s.tabs}>
      {items.map(([k, label, icon]) => {
        const on = tab === k;
        return (
          <TouchableOpacity key={k} style={s.tabItem} onPress={() => setTab(k)} activeOpacity={0.7}>
            <Ionicons name={on ? icon : icon + '-outline'} size={25} color={on ? C.primary : C.muted} />
            <Text style={{ fontSize: 11.5, marginTop: 3, color: on ? C.primary : C.muted, fontWeight: on ? '800' : '500' }}>
              {label}
            </Text>
            <View style={[s.tabDot, { backgroundColor: on ? C.gold : 'transparent' }]} />
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
