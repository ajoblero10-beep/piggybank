import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Header from '../components/Header';
import Button from '../components/Button';
import AlertModal from '../components/AlertModal';
import { Drift, FadeIn } from '../components/Motion';
import { supabase } from '../supabaseClient';
import s from '../appStyles';
import { C, money } from '../appTheme';

const titles = { send: 'Send Money', bank: 'Bank Transfer', withdraw: 'Withdraw' };
const BANKS = ['BDO', 'BPI', 'Metrobank', 'Landbank', 'UnionBank', 'PNB', 'Security Bank', 'RCBC', 'Other'];

const cleanAmount = (v) => {
  let t = v.replace(',', '.').replace(/[^0-9.]/g, '');
  const i = t.indexOf('.');
  if (i !== -1) t = t.slice(0, i + 1) + t.slice(i + 1).replace(/\./g, '').slice(0, 2);
  return t.slice(0, 11);
};

export default function PaymentScreen({ mode, account, onBack, onDone }) {
  const [amount, setAmount] = useState('');
  const [toNumber, setToNumber] = useState('');
  const [note, setNote] = useState('');
  const [bank, setBank] = useState('');
  const [otherBank, setOtherBank] = useState('');
  const [holder, setHolder] = useState('');
  const [step, setStep] = useState(mode === 'withdraw' ? 'amount' : 'details');
  const [busy, setBusy] = useState(false);
  const [recents, setRecents] = useState([]);
  const [popup, setPopup] = useState(null);

  const show = (type, title, message, after) => setPopup({ type, title, message, after });
  const closePopup = () => {
    const after = popup && popup.after;
    setPopup(null);
    if (after) after();
  };

  useEffect(() => {
    AsyncStorage.getItem('recents').then((v) => v && setRecents(JSON.parse(v))).catch(() => {});
  }, []);

  const bankName = bank === 'Other' ? otherBank.trim() : bank;
  const amt = parseFloat(amount);
  const tooMuch = amt > Number(account.balance);

  const goAmount = () => {
    if (mode === 'send') {
      if (toNumber.trim().length < 4) return show('error', 'Enter account number', 'Please type the recipient account number.');
    } else {
      if (!bankName) return show('error', 'Choose a bank', 'Please choose the bank you are sending to.');
      if (holder.trim().length < 2) return show('error', 'Account name', 'Please enter the account holder name.');
      if (toNumber.trim().length < 6) return show('error', 'Account number', 'Please enter the bank account number.');
    }
    setStep('amount');
  };

  const submit = async () => {
    if (!amt || amt <= 0) return show('error', 'Enter an amount', 'Please type an amount first.');
    if (amt > Number(account.balance)) {
      return show('error', 'Insufficient balance',
        `Your balance is ${money(account.balance)}. You cannot ${mode === 'send' ? 'send' : mode === 'bank' ? 'transfer' : 'withdraw'} ${money(amt)}.`);
    }

    setBusy(true);
    let error;
    if (mode === 'withdraw') {
      ({ error } = await supabase.rpc('withdraw', { p_account_id: account.id, p_amount: amt }));
    } else if (mode === 'bank') {
      ({ error } = await supabase.rpc('bank_transfer', {
        p_bank: bankName, p_account_name: holder.trim(), p_account_number: toNumber.trim(), p_amount: amt,
      }));
    } else {
      ({ error } = await supabase.rpc('send_money', {
        p_from: account.id, p_to_account_number: toNumber.trim(), p_amount: amt, p_note: note || null,
      }));
      if (!error) {
        const next = [toNumber.trim(), ...recents.filter((r) => r !== toNumber.trim())].slice(0, 6);
        setRecents(next);
        AsyncStorage.setItem('recents', JSON.stringify(next)).catch(() => {});
      }
    }
    setBusy(false);

    if (error) {
      if (/insufficient/i.test(error.message)) {
        return show('error', 'Insufficient balance', `Your balance is ${money(account.balance)}.`);
      }
      return show('error', 'Failed', error.message);
    }
    show('success', 'Success',
      `${mode === 'withdraw' ? 'Withdrew' : mode === 'bank' ? 'Transferred' : 'Sent'} ${money(amt)}${mode === 'bank' ? ` to ${bankName}` : ''}`,
      onDone);
  };

  const popupEl = (
    <AlertModal visible={!!popup} type={popup?.type} title={popup?.title} message={popup?.message} onClose={closePopup} />
  );

  if (step === 'details') {
    return (
      <SafeAreaView style={s.screen}>
        <Header title={titles[mode]} onBack={onBack} />
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
            {mode === 'send' ? (
              <>
                <Text style={s.label}>Recipient</Text>
                <View style={s.searchBox}>
                  <Ionicons name="search" size={20} color={C.muted} />
                  <TextInput style={{ flex: 1, marginLeft: 8, fontSize: 16, paddingVertical: 14, color: C.text }}
                    placeholderTextColor={C.muted} placeholder="Recipient account number"
                    keyboardType="number-pad" value={toNumber} onChangeText={setToNumber} />
                </View>
                <TextInput style={[s.input, { marginTop: 12 }]} placeholderTextColor={C.muted} placeholder="Note (optional)"
                  value={note} onChangeText={setNote} />
                {recents.length > 0 && (
                  <View style={s.recentBox}>
                    <Text style={{ fontSize: 16, color: C.text, marginBottom: 12, fontWeight: '800' }}>Recent</Text>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                      {recents.map((r) => (
                        <TouchableOpacity key={r} style={s.recentChip} onPress={() => setToNumber(r)}>
                          <Ionicons name="person-circle" size={22} color={C.primary} />
                          <Text style={{ marginLeft: 6, color: C.text }}>••{r.slice(-4)}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                )}
              </>
            ) : (
              <>
                <Text style={s.label}>Bank</Text>
                <View style={s.chipRow}>
                  {BANKS.map((b) => (
                    <TouchableOpacity key={b} activeOpacity={0.8} onPress={() => setBank(b)}
                      style={[s.pill, bank === b && s.pillOn]}>
                      <Text style={[s.pillText, bank === b && s.pillTextOn]}>{b}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                {bank === 'Other' && (
                  <TextInput style={s.input} placeholderTextColor={C.muted} placeholder="Bank name"
                    value={otherBank} onChangeText={setOtherBank} />
                )}
                <Text style={s.label}>Account name</Text>
                <TextInput style={s.input} placeholderTextColor={C.muted} placeholder="Account holder name"
                  value={holder} onChangeText={setHolder} />
                <Text style={s.label}>Account number</Text>
                <TextInput style={s.input} placeholderTextColor={C.muted} placeholder="Bank account number"
                  keyboardType="number-pad" value={toNumber} onChangeText={setToNumber} />
              </>
            )}
            <Button label="Continue" onPress={goAmount} style={{ marginTop: 18 }} />
          </ScrollView>
        </KeyboardAvoidingView>
        {popupEl}
      </SafeAreaView>
    );
  }

  const canGo = !!amt && amt > 0 && !tooMuch;
  const verb = mode === 'send' ? 'Send' : mode === 'bank' ? 'Transfer' : 'Withdraw';

  return (
    <SafeAreaView style={s.screen}>
      <Header title={titles[mode]} onBack={mode === 'withdraw' ? onBack : () => setStep('details')} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 10 }} keyboardShouldPersistTaps="handled">
          <View style={s.miniCard}>
            <Drift style={s.blobA} dx={14} dy={10} duration={5200} />
            <Text style={s.cardLabel}>Available balance</Text>
            <Text style={{ color: '#fff', fontSize: 28, fontWeight: '700', marginTop: 4 }}>{money(account.balance)}</Text>
          </View>

          {mode !== 'withdraw' && (
            <View style={s.toBox}>
              <Ionicons name={mode === 'bank' ? 'business' : 'person-circle'} size={mode === 'bank' ? 30 : 40} color={C.primary}
                style={{ marginLeft: mode === 'bank' ? 5 : 0, marginRight: mode === 'bank' ? 5 : 0 }} />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={{ color: C.text, fontWeight: '700' }}>
                  {mode === 'bank' ? `${bankName} · ${holder.trim()}` : 'Recipient'}
                </Text>
                <Text style={{ color: C.muted, fontSize: 12.5, marginTop: 2 }}>{toNumber}</Text>
              </View>
              <TouchableOpacity onPress={() => setStep('details')}>
                <Text style={{ color: C.primary, fontSize: 15, fontWeight: '800', paddingHorizontal: 6 }}>Change</Text>
              </TouchableOpacity>
            </View>
          )}

          <FadeIn delay={150}>
          <View style={s.amountWrap}>
            <Text style={[s.label, { marginBottom: 4 }]}>Enter amount</Text>
            <View style={s.amountRow}>
              <Text style={s.amountSign}>₱</Text>
              <TextInput style={s.amountInput} value={amount} onChangeText={(v) => setAmount(cleanAmount(v))}
                placeholder="0.00" placeholderTextColor={C.line} keyboardType="decimal-pad"
                autoFocus maxLength={11} selectionColor={C.gold} />
            </View>
            {tooMuch && <Text style={{ color: C.red, marginTop: 8, fontWeight: '700' }}>Insufficient balance</Text>}
          </View>
          </FadeIn>
        </ScrollView>

        <View style={s.bottomBar}>
          <Button label={canGo ? `${verb} ${money(amt)}` : verb} onPress={submit} busy={busy} disabled={!canGo} />
        </View>
      </KeyboardAvoidingView>
      {popupEl}
    </SafeAreaView>
  );
}
