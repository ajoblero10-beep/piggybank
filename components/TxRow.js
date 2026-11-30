import React from 'react';
import { View, Text } from 'react-native';
import IconTile from './IconTile';
import s from '../appStyles';
import { C, INCOME, txMeta, txNote, money, fmtDate } from '../appTheme';

export default function TxRow({ tx, last }) {
  const m = txMeta(tx);
  const inc = INCOME.includes(tx.type);
  const note = txNote(tx);
  return (
    <View style={[s.txRow, !last && s.txRowLine]}>
      <IconTile name={m.icon} size={44} radius={15} tone={inc ? 'green' : 'soft'} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={s.txTitle}>{m.label}</Text>
        <Text style={s.txSub} numberOfLines={1}>
          {note ? note + ' · ' : ''}{fmtDate(tx.created_at)}
        </Text>
      </View>
      <Text style={[s.txAmt, { color: inc ? C.green : C.text }]}>
        {inc ? '+' : '-'}{money(tx.amount)}
      </Text>
    </View>
  );
}
