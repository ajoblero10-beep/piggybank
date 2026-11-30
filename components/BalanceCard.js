import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import s from '../appStyles';
import { C, money } from '../appTheme';
import { Drift, CountUp, Shimmer } from './Motion';

export default function BalanceCard({ account, label = 'Balance' }) {
  const [show, setShow] = useState(true);
  const num = account?.account_number || '0000000000';
  return (
    <View style={s.balanceCard}>
      <Drift style={s.blobA} dx={16} dy={12} duration={5200} />
      <Drift style={s.blobB} dx={14} dy={16} duration={6400} />
      <Shimmer />
      <View style={s.cardTop}>
        <Text style={s.cardLabel}>{label}</Text>
        <Ionicons name="diamond-outline" size={20} color={C.gold} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }}>
        {show
          ? <CountUp value={account?.balance} format={money} style={s.balanceAmt} numberOfLines={1} adjustsFontSizeToFit />
          : <Text style={s.balanceAmt} numberOfLines={1}>••••••</Text>}
        <TouchableOpacity onPress={() => setShow(!show)} style={s.eyeBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Ionicons name={show ? 'eye-outline' : 'eye-off-outline'} size={18} color="#fff" />
        </TouchableOpacity>
      </View>
      <View style={s.cardBottom}>
        <View>
          <Text style={{ color: 'rgba(255,255,255,0.55)', fontSize: 10.5, letterSpacing: 1.4 }}>ACCOUNT NUMBER</Text>
          <Text style={{ color: '#fff', fontSize: 16, letterSpacing: 2, marginTop: 5, fontWeight: '600' }}>
            {num.replace(/(.{4})/g, '$1 ').trim()}
          </Text>
        </View>
        <View style={s.chipGlyph} />
      </View>
    </View>
  );
}
