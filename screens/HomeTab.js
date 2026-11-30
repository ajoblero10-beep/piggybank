import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import BalanceCard from '../components/BalanceCard';
import ActionPill from '../components/ActionPill';
import TxRow from '../components/TxRow';
import { FadeIn } from '../components/Motion';
import s from '../appStyles';
import { C, INCOME } from '../appTheme';

const FILTERS = ['All', 'Deposit', 'Withdrawal'];

export default function HomeTab({ profile, account, txs, onAction, refreshing, onRefresh, isNew }) {
  const [filter, setFilter] = useState('All');
  const list = txs.filter((t) =>
    filter === 'All' ? true : filter === 'Deposit' ? INCOME.includes(t.type) : !INCOME.includes(t.type));

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 30 }}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} colors={[C.primary]} />}>
      <FadeIn>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 22 }}>
        <View style={s.avatar}>
          <Text style={{ color: C.gold, fontWeight: '700', fontSize: 19 }}>
            {(profile?.full_name || 'U')[0].toUpperCase()}
          </Text>
        </View>
        <View style={{ marginLeft: 12, flex: 1 }}>
          <Text style={{ fontSize: 13, color: C.muted }}>{isNew ? 'Welcome to Piggy Bank' : 'Welcome back'}</Text>
          <Text style={{ fontSize: 19, color: C.text, fontWeight: '800', marginTop: 1 }} numberOfLines={1}>
            {profile?.full_name || 'there'}
          </Text>
        </View>
        <View style={s.bell}>
          <Ionicons name="notifications-outline" size={21} color={C.primary} />
        </View>
      </View>
      </FadeIn>

      <FadeIn delay={90}><BalanceCard account={account} label="Total balance" /></FadeIn>

      <FadeIn delay={180}>
      <View style={s.actionRow}>
        <ActionPill icon="paper-plane-outline" label="Send Money" onPress={() => onAction('send')} />
        <ActionPill icon="business-outline" label="Bank Transfer" onPress={() => onAction('bank')} />
        <ActionPill icon="cash-outline" label="Withdraw" onPress={() => onAction('withdraw')} />
      </View>
      </FadeIn>

      <FadeIn delay={270}>
      <Text style={s.sectionTitle}>Transactions</Text>
      <View style={s.segment}>
        {FILTERS.map((f) => (
          <TouchableOpacity key={f} onPress={() => setFilter(f)} activeOpacity={0.8}
            style={[s.segItem, filter === f && s.segItemOn]}>
            <Text style={{
              color: filter === f ? C.primary : C.muted, fontSize: 14,
              fontWeight: filter === f ? '800' : '600',
            }}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {list.length === 0 ? (
        <View style={[s.listCard, s.emptyBox]}>
          <Ionicons name="receipt-outline" size={34} color={C.gold} />
          <Text style={{ color: C.muted, marginTop: 10 }}>No transactions yet</Text>
        </View>
      ) : (
        <View style={s.listCard}>
          {list.map((t, i) => <TxRow key={t.id} tx={t} last={i === list.length - 1} />)}
        </View>
      )}
      </FadeIn>
    </ScrollView>
  );
}
