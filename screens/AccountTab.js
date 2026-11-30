import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import BalanceCard from '../components/BalanceCard';
import LogoutConfirm from '../components/LogoutConfirm';
import { FadeIn } from '../components/Motion';
import s from '../appStyles';
import { C, money, fmtDate } from '../appTheme';

const Row = ({ k, v, last }) => (
  <View style={[s.accRow, !last && { borderBottomWidth: 1, borderBottomColor: C.line }]}>
    <Text style={{ color: C.muted }}>{k}</Text>
    <Text style={{ color: C.text, fontWeight: '700' }}>{v}</Text>
  </View>
);

export default function AccountTab({ profile, account }) {
  const [confirmOut, setConfirmOut] = useState(false);
  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
      <Text style={[s.pageTitle, { marginBottom: 16 }]}>Account</Text>
      <FadeIn><BalanceCard account={account} label="Wallet balance" /></FadeIn>

      <FadeIn delay={120}>
      <View style={[s.panel, { paddingVertical: 6, marginTop: 18 }]}>
        <Row k="Name" v={profile?.full_name || '-'} />
        <Row k="Account number" v={account?.account_number || '-'} />
        <Row k="Date created" v={account ? fmtDate(account.created_at) : '-'} />
        <Row k="Balance" v={money(account?.balance)} last />
      </View>
      </FadeIn>

      <TouchableOpacity activeOpacity={0.8} onPress={() => setConfirmOut(true)}
        style={{
          marginTop: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
          backgroundColor: C.redSoft, borderRadius: 18, paddingVertical: 16,
        }}>
        <Ionicons name="log-out-outline" size={20} color={C.red} />
        <Text style={{ color: C.red, fontSize: 16, fontWeight: '700', marginLeft: 8 }}>Log out</Text>
      </TouchableOpacity>
      <LogoutConfirm visible={confirmOut} onCancel={() => setConfirmOut(false)} />
    </ScrollView>
  );
}
