import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, Modal, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../supabaseClient';
import s from '../appStyles';
import { C, money, fmtDate } from '../appTheme';
import IconTile from '../components/IconTile';
import Button from '../components/Button';
import AlertModal from '../components/AlertModal';
import { FadeIn } from '../components/Motion';

const STATUSES = ['Employed', 'Self-employed', 'Student', 'Unemployed'];
const TERM_STEPS = [3, 6, 12, 24, 36, 48, 60];

// date + n months, clamped to the end of shorter months (Jan 31 + 1 month = Feb 28)
const addMonths = (iso, n) => {
  const d = new Date(iso);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return d;
};

const isEdu =(t) => /educ/i.test(t?.name || '');
const loanIcon = (t) => (isEdu(t) ? 'school' : 'briefcase');

const termOptions = (type) => {
  const max = Number(type?.term_months) || 12;
  return Array.from(new Set([...TERM_STEPS.filter((m) => m <= max), max])).sort((a, b) => a - b);
};

export default function LoansTab({ onChanged }) {
  const [types, setTypes] = useState([]);
  const [myLoans, setMyLoans] = useState([]);
  const [sel, setSel] = useState(null);
  const [amount, setAmount] = useState('');
  const [months, setMonths] = useState(null);
  const [status, setStatus] = useState('');
  const [work, setWork] = useState('');
  const [income, setIncome] = useState('');
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [popup, setPopup] = useState(null);
  const [repayLoan, setRepayLoan] = useState(null);
  const [repayAmt, setRepayAmt] = useState('');
  const [repayMsg, setRepayMsg] = useState(null);

  const load = useCallback(async () => {
    await supabase.rpc('refresh_my_loan_fees'); // charges any late fees that are due
    const a = await supabase.from('loan_types').select('*').order('interest_rate');
    const b = await supabase.from('loans').select('*, loan_types(name, term_months)').order('created_at', { ascending: false });
    setTypes(a.data || []);
    setMyLoans(b.data || []);
  }, []);
  useEffect(() => { load(); }, [load]);

  const open = (t) => {
    setSel(t); setAmount(''); setMonths(Number(t.term_months) || 12);
    setStatus(''); setWork(''); setIncome(''); setMsg(null);
  };
  const close = () => setSel(null);

  const amt = parseFloat(amount);
  const total = sel && amt > 0 && months ? amt + (amt * Number(sel.interest_rate) / 100 * months / 12) : 0;
  const monthly = total && months ? total / months : 0;

  const apply = async () => {
    setMsg(null);
    if (!amt || amt <= 0) return setMsg({ ok: false, text: 'Enter the loan amount.' });
    if (amt > Number(sel.max_amount)) return setMsg({ ok: false, text: `Maximum for this loan is ${money(sel.max_amount)}.` });
    if (!status) return setMsg({ ok: false, text: 'Choose your status.' });
    if (status !== 'Unemployed' && !work.trim()) return setMsg({ ok: false, text: status === 'Student' ? 'Enter your school.' : 'Enter your work.' });

    setBusy(true);
    const chk = await supabase.rpc('check_loan_eligibility', { p_loan_type_id: sel.id, p_amount: amt });
    if (chk.error) { setBusy(false); return setMsg({ ok: false, text: chk.error.message }); }
    if (!chk.data?.eligible) { setBusy(false); return setMsg({ ok: false, text: chk.data?.reason || 'Not eligible for this loan.' }); }

    const { error } = await supabase.rpc('apply_for_loan_v2', {
      p_loan_type_id: sel.id, p_amount: amt, p_term_months: months,
      p_work_status: status, p_work: status === 'Unemployed' ? null : work.trim(), p_monthly_income: parseFloat(income) || null,
    });
    setBusy(false);
    if (error) return setMsg({ ok: false, text: error.message });

    close();
    setPopup({ type: 'success', title: 'Approved!', message: `${money(amt)} was added to your account.` });
    load(); onChanged();
  };

  const owed = (l) => Math.max(0, Number(l.total_payable) - Number(l.paid_amount || 0));
  // installment, next due date and how much to pay now (late fees are not part of the installment)
  const info = (l) => {
    const term = Number(l.term_months || l.loan_types?.term_months) || 1;
    const inst = (Number(l.total_payable) - Number(l.late_fees || 0)) / term;
    const paid = Number(l.paid_amount || 0);
    const now = new Date();
    let dueNow = 0;
    while (dueNow < term && addMonths(l.created_at, dueNow + 1) <= now) dueNow++;
    const behind = Math.max(0, dueNow * inst - paid);
    const overdue = behind > 0.005;
    const k = Math.min(term, Math.floor(paid / inst + 1e-6) + 1);
    const nextDue = addMonths(l.created_at, k);
    const payNow = overdue ? Math.min(behind, owed(l)) : Math.min(Math.max(0, k * inst - paid), owed(l));
    return { term, inst, overdue, nextDue, payNow };
  };

  const openRepay = (l) => {
    setRepayLoan(l);
    setRepayAmt(info(l).payNow.toFixed(2));
    setRepayMsg(null);
  };

  const repay = async () => {
    setRepayMsg(null);
    const v = parseFloat(repayAmt);
    if (!v || v <= 0) return setRepayMsg('Enter the amount to pay.');
    if (v > owed(repayLoan) + 0.001) return setRepayMsg(`You only owe ${money(owed(repayLoan))}.`);
    setBusy(true);
    const { error } = await supabase.rpc('repay_loan', { p_loan_id: repayLoan.id, p_amount: v });
    setBusy(false);
    if (error) return setRepayMsg(error.message);
    const done = v >= owed(repayLoan) - 0.001;
    setRepayLoan(null);
    setPopup({ type: 'success', title: done ? 'Loan fully paid!' : 'Payment received', message: `${money(v)} was paid from your account.` });
    load(); onChanged();
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
      <Text style={s.pageTitle}>Loans</Text>
      <Text style={{ color: C.muted, marginBottom: 18, marginTop: 4 }}>Pick a loan and choose how long to pay.</Text>

      {types.map((t, i) => (
        <FadeIn key={t.id} delay={i * 80}>
        <TouchableOpacity style={s.loanCard} activeOpacity={0.8} onPress={() => open(t)}>
          <IconTile name={loanIcon(t)} size={50} radius={17} tone={isEdu(t) ? 'gold' : 'soft'} style={{ marginRight: 12 }} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, fontWeight: '800', color: C.text }}>{t.name}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              <View style={s.chip}><Text style={s.chipText}>Up to {money(t.max_amount)}</Text></View>
              <View style={s.chip}><Text style={s.chipText}>Up to {t.term_months} months</Text></View>
            </View>
          </View>
          <View style={s.rateBadge}>
            <Text style={{ color: C.goldDark, fontWeight: '800', fontSize: 19 }}>{Number(t.interest_rate)}%</Text>
            <Text style={{ color: C.goldDark, fontSize: 10 }}>per year</Text>
          </View>
        </TouchableOpacity>
        </FadeIn>
      ))}

      <Text style={[s.sectionTitle, { marginTop: 24, fontSize: 19 }]}>My Loans</Text>
      <View style={{ height: 12 }} />
      {myLoans.length === 0 && (
        <View style={[s.listCard, { paddingVertical: 22, alignItems: 'center' }]}>
          <Text style={{ color: C.muted }}>No loans yet</Text>
        </View>
      )}
      {myLoans.map((l) => {
        const active = l.status === 'active';
        const term = l.term_months || l.loan_types?.term_months;
        return (
          <View key={l.id} style={s.loanCard}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '800', color: C.text, fontSize: 16 }}>{l.loan_types?.name}</Text>
              <Text style={s.loanLine}>Borrowed {money(l.principal)} @ {Number(l.interest_rate)}%{term ? ` · ${term} months` : ''}</Text>
              <Text style={s.loanLine}>Total payable {money(l.total_payable)} · {fmtDate(l.created_at)}</Text>
              <Text style={s.loanLine}>Paid {money(l.paid_amount || 0)} · Remaining {money(owed(l))}</Text>
              {Number(l.late_fees) > 0 && (
                <Text style={[s.loanLine, { color: C.red }]}>Includes late fees of {money(l.late_fees)}</Text>
              )}
              {active && (() => {
                const i = info(l);
                return (
                  <Text style={[s.loanLine, i.overdue && { color: C.red, fontWeight: '700' }]}>
                    {i.overdue
                      ? `Overdue · pay ${money(i.payNow)} now to avoid more fees`
                      : `Next payment ${money(i.payNow)} due ${fmtDate(i.nextDue)}`}
                  </Text>
                );
              })()}
              {active && (
                <TouchableOpacity activeOpacity={0.8} onPress={() => openRepay(l)}
                  style={{ alignSelf: 'flex-start', backgroundColor: C.primary, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 8, marginTop: 10 }}>
                  <Text style={{ color: '#fff', fontWeight: '800' }}>Repay</Text>
                </TouchableOpacity>
              )}
            </View>
            <View style={{ backgroundColor: active ? C.soft : C.greenSoft, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5 }}>
              <Text style={{ color: active ? C.primary : C.green, fontWeight: '800', fontSize: 11, letterSpacing: 0.5 }}>
                {String(l.status).toUpperCase()}
              </Text>
            </View>
          </View>
        );
      })}

      <Modal visible={!!sel} animationType="slide" transparent onRequestClose={close}>
        <KeyboardAvoidingView style={s.modalBg} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={s.modalBox}>
            <View style={s.grabber} />
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingBottom: 28 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 14 }}>
                <IconTile name={loanIcon(sel)} size={48} radius={16} tone={isEdu(sel) ? 'gold' : 'soft'} />
                <View style={{ marginLeft: 12, flex: 1 }}>
                  <Text style={{ fontSize: 21, fontWeight: '800', color: C.text }}>{sel?.name}</Text>
                  <Text style={{ color: C.muted, marginTop: 2 }}>
                    {Number(sel?.interest_rate)}% per year · max {money(sel?.max_amount)}
                  </Text>
                </View>
              </View>

              <Text style={s.label}>Loan amount</Text>
              <TextInput style={s.input} placeholder="0.00" placeholderTextColor={C.muted} keyboardType="decimal-pad"
                value={amount} onChangeText={(v) => { setAmount(v.replace(',', '.').replace(/[^0-9.]/g, '')); setMsg(null); }} />

              <Text style={s.label}>How many months?</Text>
              <View style={s.chipRow}>
                {termOptions(sel).map((m) => (
                  <TouchableOpacity key={m} activeOpacity={0.8} onPress={() => setMonths(m)}
                    style={[s.pill, months === m && s.pillOn]}>
                    <Text style={[s.pillText, months === m && s.pillTextOn]}>{m} mo</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={s.label}>Status</Text>
              <View style={s.chipRow}>
                {STATUSES.map((st) => (
                  <TouchableOpacity key={st} activeOpacity={0.8} onPress={() => setStatus(st)}
                    style={[s.pill, status === st && s.pillOn]}>
                    <Text style={[s.pillText, status === st && s.pillTextOn]}>{st}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {status !== 'Unemployed' && (
                <>
                  <Text style={s.label}>{status === 'Student' ? 'School / University' : 'Work / Employer'}</Text>
                  <TextInput style={s.input} placeholderTextColor={C.muted}
                    placeholder={status === 'Student' ? 'Where do you study?' : 'Where do you work?'}
                    value={work} onChangeText={setWork} />
                </>
              )}

              <Text style={s.label}>Monthly income (optional)</Text>
              <TextInput style={s.input} placeholderTextColor={C.muted} placeholder="0.00" keyboardType="decimal-pad"
                value={income} onChangeText={(v) => setIncome(v.replace(',', '.').replace(/[^0-9.]/g, ''))} />

              {total > 0 && (
                <View style={s.summaryBox}>
                  <View style={s.summaryRow}>
                    <Text style={{ color: C.goldDark }}>Monthly payment</Text>
                    <Text style={{ color: C.text, fontWeight: '800' }}>{money(monthly)}</Text>
                  </View>
                  <View style={s.summaryRow}>
                    <Text style={{ color: C.goldDark }}>Total payable ({months} months)</Text>
                    <Text style={{ color: C.text, fontWeight: '800' }}>{money(total)}</Text>
                  </View>
                </View>
              )}

              {msg && (
                <View style={[s.eligBox, { backgroundColor: msg.ok ? C.greenSoft : C.redSoft }]}>
                  <Ionicons name={msg.ok ? 'checkmark-circle' : 'close-circle'} size={20} color={msg.ok ? C.green : C.red} />
                  <Text style={{ marginLeft: 8, flex: 1, color: msg.ok ? C.green : C.red }}>{msg.text}</Text>
                </View>
              )}

              <Button label="Apply for loan" onPress={apply} busy={busy} />
              <TouchableOpacity onPress={close}>
                <Text style={{ textAlign: 'center', color: C.muted, marginTop: 16, fontWeight: '600' }}>Close</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={!!repayLoan} animationType="slide" transparent onRequestClose={() => setRepayLoan(null)}>
        <KeyboardAvoidingView style={s.modalBg} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={s.modalBox}>
            <View style={s.grabber} />
            <Text style={{ fontSize: 21, fontWeight: '800', color: C.text }}>Repay {repayLoan?.loan_types?.name}</Text>
            {repayLoan && (
              <View style={s.summaryBox}>
                <View style={s.summaryRow}>
                  <Text style={{ color: C.goldDark }}>{info(repayLoan).overdue ? 'Overdue now' : 'Next payment'}</Text>
                  <Text style={{ color: info(repayLoan).overdue ? C.red : C.text, fontWeight: '800' }}>{money(info(repayLoan).payNow)}</Text>
                </View>
                <View style={s.summaryRow}>
                  <Text style={{ color: C.goldDark }}>Due date</Text>
                  <Text style={{ color: C.text, fontWeight: '800' }}>{fmtDate(info(repayLoan).nextDue)}</Text>
                </View>
                <View style={s.summaryRow}>
                  <Text style={{ color: C.goldDark }}>Remaining</Text>
                  <Text style={{ color: C.text, fontWeight: '800' }}>{money(owed(repayLoan))}</Text>
                </View>
              </View>
            )}
            <Text style={s.label}>Amount to pay</Text>
            <TextInput style={s.input} placeholder="0.00" placeholderTextColor={C.muted} keyboardType="decimal-pad"
              value={repayAmt} onChangeText={(v) => { setRepayAmt(v.replace(',', '.').replace(/[^0-9.]/g, '')); setRepayMsg(null); }} />
            <TouchableOpacity onPress={() => setRepayAmt(String(owed(repayLoan).toFixed(2)))}>
              <Text style={{ color: C.primary, fontWeight: '700', marginTop: 8 }}>Pay full balance</Text>
            </TouchableOpacity>
            {repayMsg && (
              <View style={[s.eligBox, { backgroundColor: C.redSoft }]}>
                <Ionicons name="close-circle" size={20} color={C.red} />
                <Text style={{ marginLeft: 8, flex: 1, color: C.red }}>{repayMsg}</Text>
              </View>
            )}
            <Button label="Pay now" onPress={repay} busy={busy} />
            <TouchableOpacity onPress={() => setRepayLoan(null)}>
              <Text style={{ textAlign: 'center', color: C.muted, marginTop: 16, fontWeight: '600' }}>Close</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <AlertModal visible={!!popup} type={popup?.type} title={popup?.title} message={popup?.message}
        onClose={() => setPopup(null)} />
    </ScrollView>
  );
}
