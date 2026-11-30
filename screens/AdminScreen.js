import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, RefreshControl, Animated, Easing } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import IconTile from '../components/IconTile';
import { FadeIn, Drift, Shimmer, CountUp } from '../components/Motion';
import { supabase } from '../supabaseClient';
import LogoutConfirm from '../components/LogoutConfirm';
import s from '../appStyles';
import { C, INCOME, money, fmtDate, txMeta, serif } from '../appTheme';

const SEGMENTS = ['Payments', 'Withdrawals', 'Loans', 'Clients'];
const last4 = (n) => '••' + String(n || '').slice(-4);
const anon = (n) => 'Client ' + last4(n);
const whole = (n) => String(Math.round(n));
const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const PAYMENT_TYPES = ['deposit', 'withdrawal', 'transfer_out', 'transfer_in'];

function Row({ index = 0, icon, tone, title, sub, badge, right, rightSub, rightColor, last }) {
  return (
    <FadeIn delay={Math.min(index, 10) * 40} distance={10}>
      <View style={[s.txRow, !last && s.txRowLine]}>
        <IconTile name={icon} size={44} radius={15} tone={tone} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={[s.txTitle, { flexShrink: 1 }]} numberOfLines={1}>{title}</Text>
            {badge ? (
              <View style={{ backgroundColor: badge.bg, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2, marginLeft: 8 }}>
                <Text style={{ color: badge.color, fontSize: 10, fontWeight: '800', letterSpacing: 0.5 }}>{badge.text}</Text>
              </View>
            ) : null}
          </View>
          <Text style={s.txSub} numberOfLines={1}>{sub}</Text>
        </View>
        <View style={{ alignItems: 'flex-end', marginLeft: 8, maxWidth: '38%' }}>
          <Text style={[s.txAmt, { color: rightColor || C.text }]}>{right}</Text>
          {rightSub ? <Text style={s.txSub} numberOfLines={1}>{rightSub}</Text> : null}
        </View>
      </View>
    </FadeIn>
  );
}

function Bar({ pct, today, label }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: pct, duration: 800, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [pct]);
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <View style={{ height: 84, justifyContent: 'flex-end' }}>
        <Animated.View style={{
          width: 20, borderRadius: 10, backgroundColor: today ? C.gold : C.primary,
          height: v.interpolate({ inputRange: [0, 1], outputRange: [6, 84] }),
        }} />
      </View>
      <Text style={{ marginTop: 8, fontSize: 12, fontWeight: today ? '800' : '600', color: today ? C.goldDark : C.muted }}>{label}</Text>
    </View>
  );
}

function WeekChart({ payments }) {
  const { days, total } = useMemo(() => {
    const out = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      out.push({ key: d.toDateString(), label: DAYS[d.getDay()], sum: 0, today: i === 0 });
    }
    payments.forEach((p) => {
      const hit = out.find((x) => x.key === new Date(p.created_at).toDateString());
      if (hit) hit.sum += Number(p.amount) || 0;
    });
    return { days: out, total: out.reduce((a, x) => a + x.sum, 0) };
  }, [payments]);
  const max = Math.max(...days.map((d) => d.sum), 1);

  return (
    <View style={s.panel}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <View>
          <Text style={{ color: C.muted, fontSize: 12.5, fontWeight: '600' }}>Money moved · last 7 days</Text>
          <Text style={{ color: C.text, fontSize: 24, fontFamily: serif, fontWeight: '700', marginTop: 4 }}>{money(total)}</Text>
        </View>
        <Ionicons name="trending-up" size={22} color={C.gold} />
      </View>
      <View style={{ flexDirection: 'row', marginTop: 18 }}>
        {days.map((d, i) => <Bar key={i} pct={d.sum / max} today={d.today} label={d.label} />)}
      </View>
    </View>
  );
}

export default function AdminScreen({ profile }) {
  const [confirmOut, setConfirmOut] = useState(false);
  const [seg, setSeg] = useState('Payments');
  const [q, setQ] = useState('');
  const [stats, setStats] = useState(null);
  const [payments, setPayments] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [loans, setLoans] = useState([]);
  const [clients, setClients] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadPayments = async () => {
    const all = await supabase.rpc('admin_payments', { p_limit: 300 });
    if (!all.error && Array.isArray(all.data)) return all.data;
    const parts = await Promise.all(PAYMENT_TYPES.map((t) =>
      supabase.rpc('admin_transactions', { p_type: t, p_limit: 100 })));
    return parts.flatMap((p) => p.data || [])
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  };

  const load = useCallback(async () => {
    const [a, b, c, d, e] = await Promise.all([
      supabase.rpc('admin_overview'),
      supabase.rpc('admin_transactions', { p_type: 'withdrawal', p_limit: 200 }),
      supabase.rpc('admin_loans', { p_limit: 200 }),
      supabase.rpc('admin_clients'),
      loadPayments(),
    ]);
    setStats(a.data);
    setWithdrawals(b.data || []);
    setLoans(c.data || []);
    setClients(d.data || []);
    setPayments(e || []);
  }, []);
  useEffect(() => { load(); }, [load]);

  const refresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const needle = q.trim();
  const match = (r) => !needle || String(r.account_number || '').includes(needle);

  const counts = { Payments: payments.length, Withdrawals: withdrawals.length, Loans: loans.length, Clients: clients.length };
  const list = seg === 'Payments' ? payments.filter(match)
    : seg === 'Withdrawals' ? withdrawals.filter(match)
    : seg === 'Loans' ? loans.filter(match) : clients.filter(match);

  return (
    <SafeAreaView style={s.screen}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 30 }} showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={C.primary} colors={[C.primary]} />}>

        <FadeIn>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 18 }}>
            <View style={s.avatar}>
              <Ionicons name="shield-checkmark" size={22} color={C.gold} />
            </View>
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text style={{ fontSize: 12, color: C.goldDark, fontWeight: '800', letterSpacing: 1.2 }}>ADMIN CONSOLE</Text>
              <Text style={{ fontSize: 20, color: C.text, fontWeight: '800', marginTop: 1 }} numberOfLines={1}>
                {profile?.full_name || 'Dashboard'}
              </Text>
            </View>
            <TouchableOpacity activeOpacity={0.7} onPress={() => setConfirmOut(true)} style={s.bell}>
              <Ionicons name="log-out-outline" size={22} color={C.red} />
            </TouchableOpacity>
          </View>
        </FadeIn>

        <FadeIn delay={90}>
          <View style={s.balanceCard}>
            <Drift style={s.blobA} dx={16} dy={12} duration={5200} />
            <Drift style={s.blobB} dx={14} dy={16} duration={6400} />
            <Shimmer />
            <View style={s.cardTop}>
              <Text style={s.cardLabel}>Total accounts</Text>
              <Ionicons name="people-outline" size={20} color={C.gold} />
            </View>
            <CountUp value={stats?.total_accounts} format={whole} style={[s.balanceAmt, { marginTop: 10 }]} />
            <View style={{ flexDirection: 'row', marginTop: 22 }}>
              {[['Today', stats?.created_today], ['This month', stats?.created_this_month]].map(([k, v], i) => (
                <View key={k} style={{
                  flex: 1, backgroundColor: 'rgba(255,255,255,0.10)', borderRadius: 16,
                  paddingVertical: 12, paddingHorizontal: 14, marginLeft: i ? 10 : 0,
                }}>
                  <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11.5, fontWeight: '600' }}>New · {k}</Text>
                  <Text style={{ color: C.gold, fontSize: 20, fontWeight: '800', marginTop: 3 }}>+{v ?? 0}</Text>
                </View>
              ))}
            </View>
          </View>
        </FadeIn>

        <FadeIn delay={180}>
          <View style={s.sumRow}>
            <View style={s.sumCard}>
              <IconTile name="arrow-up" size={38} radius={13} tone="soft" />
              <Text style={s.sumLbl}>Withdrawn ({stats?.withdrawals_count ?? 0})</Text>
              <CountUp value={stats?.withdrawals_total} format={money} style={s.sumAmt} numberOfLines={1} adjustsFontSizeToFit />
            </View>
            <View style={s.sumCard}>
              <IconTile name="school" size={38} radius={13} tone="gold" />
              <Text style={s.sumLbl}>Active loans ({stats?.active_loans ?? 0})</Text>
              <CountUp value={stats?.active_loans_total} format={money} style={s.sumAmt} numberOfLines={1} adjustsFontSizeToFit />
            </View>
          </View>
        </FadeIn>

        <FadeIn delay={260}><WeekChart payments={payments} /></FadeIn>

        <Text style={s.sectionTitle}>Activity</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 14, marginBottom: 14, flexGrow: 0 }}>
          {SEGMENTS.map((f) => {
            const on = seg === f;
            return (
              <TouchableOpacity key={f} onPress={() => setSeg(f)} activeOpacity={0.8}
                style={[s.filterChip, on && { backgroundColor: C.primary }]}>
                <Text style={{ color: on ? '#fff' : C.muted, fontSize: 13.5, fontWeight: on ? '800' : '600' }}>
                  {f} <Text style={{ color: on ? C.gold : C.muted, fontWeight: '800' }}>{counts[f]}</Text>
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={[s.searchBox, { marginBottom: 14 }]}>
          <Ionicons name="search" size={18} color={C.muted} />
          <TextInput value={q} onChangeText={setQ} placeholder="Search account number"
            placeholderTextColor={C.muted} keyboardType="number-pad"
            style={{ flex: 1, marginLeft: 10, paddingVertical: 12, fontSize: 15, color: C.text }} />
        </View>

        {list.length === 0 ? (
          <View style={[s.listCard, s.emptyBox]}>
            <Ionicons name="receipt-outline" size={34} color={C.gold} />
            <Text style={{ color: C.muted, marginTop: 10 }}>Nothing to show</Text>
          </View>
        ) : (
          <View key={seg} style={s.listCard}>
            {seg === 'Payments' && list.map((r, i) => {
              const inc = INCOME.includes(r.type);
              const m = txMeta(r);
              return (
                <Row key={r.id} index={i} icon={m.icon} tone={inc ? 'green' : 'soft'} last={i === list.length - 1}
                  title={m.label} sub={`${anon(r.account_number)} · ${fmtDate(r.created_at)}`}
                  right={(inc ? '+' : '-') + money(r.amount)} rightColor={inc ? C.green : C.text}
                  rightSub={r.description || null} />
              );
            })}
            {seg === 'Withdrawals' && list.map((r, i) => (
              <Row key={r.id} index={i} icon="arrow-up" tone="soft" last={i === list.length - 1}
                title={anon(r.account_number)} sub={fmtDate(r.created_at)}
                right={'-' + money(r.amount)} rightSub={r.description || null} />
            ))}
            {seg === 'Loans' && list.map((r, i) => {
              const active = r.status === 'active';
              return (
                <Row key={r.id} index={i} icon="school" tone="gold" last={i === list.length - 1}
                  title={anon(r.account_number)}
                  badge={{ text: String(r.status).toUpperCase(), color: active ? C.primary : C.green, bg: active ? C.soft : C.greenSoft }}
                  sub={`${r.loan_type || 'Loan'} · ${fmtDate(r.created_at)}`}
                  right={money(r.principal)} rightSub={`Pay ${money(r.total_payable)}`} />
              );
            })}
            {seg === 'Clients' && list.map((r, i) => (
              <Row key={r.user_id} index={i} icon="person" tone="soft" last={i === list.length - 1}
                title={anon(r.account_number)}
                sub={`joined ${fmtDate(r.created_at)}`}
                right={money(r.balance)}
                rightSub={`${r.loans_count} loan${Number(r.loans_count) === 1 ? '' : 's'} · out ${money(r.withdrawn_total)}`} />
            ))}
          </View>
        )}
      </ScrollView>
      <LogoutConfirm visible={confirmOut} onCancel={() => setConfirmOut(false)} />
    </SafeAreaView>
  );
}
