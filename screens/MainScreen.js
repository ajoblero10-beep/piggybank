import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomTabs from '../components/BottomTabs';
import HomeTab from './HomeTab';
import LoansTab from './LoansTab';
import HistoryTab from './HistoryTab';
import AdminScreen from './AdminScreen';
import AccountTab from './AccountTab';
import PaymentScreen from './PaymentScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../supabaseClient';
import s from '../appStyles';
import { C } from '../appTheme';
import IconTile from '../components/IconTile';
import LogoutConfirm from '../components/LogoutConfirm';
import Button from '../components/Button';

export default function MainScreen({ session }) {
  const [confirmOut, setConfirmOut] = useState(false);
  const [tab, setTab] = useState('home');
  const [screen, setScreen] = useState(null);
  const [profile, setProfile] = useState(null);
  const [account, setAccount] = useState(null);
  const [txs, setTxs] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isNew, setIsNew] = useState(false);

  useEffect(() => {
    const key = 'welcomed_' + session.user.id;
    AsyncStorage.getItem(key)
      .then((v) => { if (!v) { setIsNew(true); AsyncStorage.setItem(key, '1').catch(() => {}); } })
      .catch(() => {});
  }, [session.user.id]);

  const load = useCallback(async () => {
    const p = await supabase.from('profiles').select('*').eq('id', session.user.id).maybeSingle();
    const a = await supabase.from('accounts').select('*').eq('user_id', session.user.id).limit(1).maybeSingle();
    setProfile(p.data);
    setAccount(a.data);
    if (a.data) {
      const t = await supabase.from('transactions').select('*')
        .eq('account_id', a.data.id).order('created_at', { ascending: false });
      setTxs(t.data || []);
    }
    setLoading(false);
  }, [session.user.id]);

  useEffect(() => { load(); }, [load]);

  const refresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  if (loading) {
    return (
      <View style={[s.screen, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={C.primary} />
      </View>
    );
  }

  if (profile?.is_admin) {
    return <AdminScreen profile={profile} />;
  }

  if (!account) {
    return (
      <SafeAreaView style={[s.screen, { padding: 24, justifyContent: 'center', alignItems: 'stretch' }]}>
        <IconTile name="alert" size={72} radius={26} tone="red" style={{ alignSelf: 'center', marginBottom: 18 }} />
        <Text style={{ textAlign: 'center', color: C.text, fontSize: 15, lineHeight: 22 }}>
          No bank account was found for this user. Please contact the bank.
        </Text>
        <Button label="Log out" onPress={() => setConfirmOut(true)} style={{ marginTop: 20 }} />
        <LogoutConfirm visible={confirmOut} onCancel={() => setConfirmOut(false)} />
      </SafeAreaView>
    );
  }

  if (screen) {
    return (
      <PaymentScreen mode={screen} account={account}
        onBack={() => setScreen(null)}
        onDone={async () => { setScreen(null); await load(); }} />
    );
  }

  return (
    <SafeAreaView style={s.screen}>
      <View style={{ flex: 1 }}>
        {tab === 'home' && (
          <HomeTab profile={profile} account={account} txs={txs} isNew={isNew}
            onAction={setScreen} refreshing={refreshing} onRefresh={refresh} />
        )}
        {tab === 'loans' && <LoansTab onChanged={load} />}
        {tab === 'history' && <HistoryTab txs={txs} account={account} />}
        {tab === 'account' && <AccountTab profile={profile} account={account} />}
      </View>
      <BottomTabs tab={tab} setTab={(t) => { setTab(t); if (t !== 'home') load(); }} />
    </SafeAreaView>
  );
}
