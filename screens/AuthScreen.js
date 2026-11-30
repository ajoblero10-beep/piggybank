import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import AlertModal from '../components/AlertModal';
import Button from '../components/Button';
import { FadeIn, Drift, CoinField, PulseRing } from '../components/Motion';
import { supabase } from '../supabaseClient';
import s from '../appStyles';
import { C } from '../appTheme';

const Field = ({ icon, error, isPassword, ...props }) => {
  const [visible, setVisible] = useState(false);
  return (
    <View style={[s.field, error ? { borderColor: C.red } : null]}>
      <Ionicons name={icon} size={20} color={C.muted} />
      <TextInput style={s.fieldInput} placeholderTextColor={C.muted}
        secureTextEntry={isPassword && !visible}
        autoCapitalize={isPassword ? 'none' : props.autoCapitalize}
        autoCorrect={isPassword ? false : props.autoCorrect}
        {...props} />
      {isPassword && (
        <TouchableOpacity onPress={() => setVisible((v) => !v)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button" accessibilityLabel={visible ? 'Hide password' : 'Show password'}>
          <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={22} color={C.muted} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [popup, setPopup] = useState(null);

  const show = (type, title, message) => setPopup({ type, title, message });

  const submit = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_RE.test(cleanEmail)) return setEmailError('Enter a valid email address.');
    setEmailError('');
    if (!password) return show('error', 'Missing info', 'Enter your password.');

    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
    setBusy(false);
    if (error) {
      if (/not confirmed/i.test(error.message)) {
        return show('error', 'Email not confirmed', 'Please open the confirmation link sent to your email first.');
      }
      if (/invalid login/i.test(error.message)) {
        return show('error', 'Login failed', 'Wrong email or password. Please try again.');
      }
      show('error', 'Login failed', error.message);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.navy }}>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={s.authHero}>
            <Drift style={s.blobA} dx={18} dy={14} duration={5200} />
            <Drift style={[s.blobB, { left: undefined, right: -60, bottom: -90 }]} dx={14} dy={18} duration={6400} />
            <CoinField />
            <View style={s.authRing}>
              <PulseRing />
              <Ionicons name="diamond-outline" size={40} color={C.gold} />
            </View>
            <Text style={s.brand}>Piggy Bank</Text>
          </View>

          <View style={s.authSheet}>
            <FadeIn delay={250} style={{ flex: 1 }}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingBottom: 24 }}>
              <Text style={s.authTitle}>Log in</Text>
              <Field icon="mail-outline" error={!!emailError}
                placeholder="Email" autoCapitalize="none" autoCorrect={false}
                keyboardType="email-address" value={email}
                onChangeText={(v) => { setEmail(v); setEmailError(''); }} />
              {!!emailError && <Text style={s.errorText}>{emailError}</Text>}
              <Field icon="lock-closed-outline" placeholder="Password" isPassword
                value={password} onChangeText={setPassword} onSubmitEditing={submit} returnKeyType="go" />
              <Button label="Log in" onPress={submit} busy={busy} style={{ marginTop: 8 }} />
            </ScrollView>
            </FadeIn>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <AlertModal visible={!!popup} type={popup?.type} title={popup?.title}
        message={popup?.message} onClose={() => setPopup(null)} />
    </View>
  );
}
