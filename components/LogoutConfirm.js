import React from 'react';
import { supabase } from '../supabaseClient';
import ConfirmModal from './ConfirmModal';

export default function LogoutConfirm({ visible, onCancel }) {
  return (
    <ConfirmModal
      visible={visible}
      title="Log out?"
      message="Are you sure you want to log out of PiggyBank?"
      confirmLabel="Log out"
      onCancel={onCancel}
      onConfirm={() => { onCancel(); supabase.auth.signOut(); }}
    />
  );
}
