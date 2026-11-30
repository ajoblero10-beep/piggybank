import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import TxRow from '../components/TxRow';
import IconTile from '../components/IconTile';
import { FadeIn } from '../components/Motion';
import { supabase } from '../supabaseClient';
import s from '../appStyles';
import { C, money, fmtDate, isBankTransfer } from '../appTheme';

const FILTERS = ['All', 'Loans', 'Withdrawals', 'Deposits', 'Transfers'];

const sumOf = (list) => list.reduce((a, t) => a + Number(t.amount), 0);

export default function HistoryTab({ txs, account }) {
  const [filter, setFilter] = useState('All');
  const [loans, setLoans] = useState([]);

  useEffect(() => {
    if (!account) return;
    supabase.from('loans').select('*, loan_types(name, term_months)').eq('account_id', account.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => setLoans(data || []));
  }, [account?.id]);

  const withdrawn = sumOf(txs.filter((t) => t.type === 'withdrawal'));
  const deposited = sumOf(txs.filter((t) => t.type === 'deposit'));
  const borrowed = loans.reduce((a, l) => a + Number(l.principal), 0);

  const txList = txs.filter((t) =>
    filter === 'All' ? true
      : filter === 'Withdrawals' ? t.type === 'withdrawal'
      : filter === 'Deposits' ? t.type === 'deposit'
      : filter === 'Transfers' ? t.type === 'transfer_in' || t.type === 'transfer_out' || isBankTransfer(t)
      : false);

  const showLoans = filter === 'Loans';
  const empty = showLoans ? loans.length === 0 : txList.length === 0;

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
      <Text style={s.pageTitle}>History</Text>
      <Text style={{ color: C.muted, marginTop: 4 }}>Your loans, withdrawals and more.</Text>

      <View style={s.sumRow}>
        <View style={s.sumCard}>
          <IconTile name="arrow-up" size={38} radius={13} tone="soft" />
          <Text style={s.sumLbl}>Withdrawn</Text>
          <Text style={s.sumAmt} numberOfLines={1} adjustsFontSizeToFit>{money(withdrawn)}</Text>
        </View>
        <View style={s.sumCard}>
          <IconTile name="arrow-down" size={38} radius={13} tone="green" />
          <Text style={s.sumLbl}>Deposited</Text>
          <Text style={s.sumAmt} numberOfLines={1} adjustsFontSizeToFit>{money(deposited)}</Text>
        </View>
        <View style={s.sumCard}>
          <IconTile name="school" size={38} radius={13} tone="gold" />
          <Text style={s.sumLbl}>Loans</Text>
          <Text style={s.sumAmt} numberOfLines={1} adjustsFontSizeToFit>{money(borrowed)}</Text>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 22, marginBottom: 14, flexGrow: 0 }}>
        {FILTERS.map((f) => {
          const on = filter === f;
          return (
            <TouchableOpacity key={f} activeOpacity={0.8} onPress={() => setFilter(f)}
              style={[s.filterChip, on && { backgroundColor: C.primary }]}>
              <Text style={{ color: on ? '#fff' : C.muted, fontWeight: on ? '800' : '600', fontSize: 13.5 }}>{f}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <FadeIn key={filter} distance={10}>
      {empty ? (
        <View style={[s.listCard, s.emptyBox]}>
          <Ionicons name="receipt-outline" size={34} color={C.gold} />
          <Text style={{ color: C.muted, marginTop: 10 }}>
            {showLoans ? 'No loans yet' : 'Nothing here yet'}
          </Text>
        </View>
      ) : showLoans ? (
        <View style={s.listCard}>
          {loans.map((l, i) => {
            const term = l.term_months || l.loan_types?.term_months;
            return (
              <View key={l.id} style={[s.txRow, i < loans.length - 1 && s.txRowLine]}>
                <IconTile name="school" size={44} radius={15} tone="gold" />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={s.txTitle}>{l.loan_types?.name || 'Loan'}</Text>
                  <Text style={s.txSub} numberOfLines={1}>
                    {l.status} · {Number(l.interest_rate)}%{term ? ` · ${term} mo` : ''} · {fmtDate(l.created_at)}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[s.txAmt, { color: C.text }]}>{money(l.principal)}</Text>
                  <Text style={s.txSub}>Pay {money(l.total_payable)}</Text>
                </View>
              </View>
            );
          })}
        </View>
      ) : (
        <View style={s.listCard}>
          {txList.map((t, i) => <TxRow key={t.id} tx={t} last={i === txList.length - 1} />)}
        </View>
      )}
      </FadeIn>
    </ScrollView>
  );
}
