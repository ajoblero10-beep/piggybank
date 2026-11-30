import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { supabase } from './supabaseClient';
import AuthScreen from './screens/AuthScreen';
import MainScreen from './screens/MainScreen';
import s from './appStyles';
import { C } from './appTheme';

export default function App() {
  const [session, setSession] = useState(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, sess) => setSession(sess));
    return () => sub.subscription.unsubscribe();
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={session === null ? 'light-content' : 'dark-content'} />
      {session === undefined ? (
        <View style={[s.screen, { justifyContent: 'center' }]}>
          <ActivityIndicator size="large" color={C.primary} />
        </View>
      ) : session ? (
        <MainScreen session={session} />
      ) : (
        <AuthScreen />
      )}
    </SafeAreaProvider>
  );
}
