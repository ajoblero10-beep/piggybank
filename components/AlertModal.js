import React from 'react';
import { Modal, View, Text, TouchableOpacity } from 'react-native';
import { C, serif } from '../appTheme';
import IconTile from './IconTile';
import { Pop } from './Motion';

export default function AlertModal({ visible, type = 'error', title, message, onClose }) {
  const ok = type === 'success';
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(13,16,51,0.6)', justifyContent: 'center', padding: 28 }}>
        <View style={{ backgroundColor: '#fff', borderRadius: 28, padding: 28, alignItems: 'center' }}>
          <Pop style={{ marginBottom: 16 }}>
            <IconTile name={ok ? 'checkmark' : 'alert'} size={72} radius={36} tone={ok ? 'green' : 'red'} />
          </Pop>
          <Text style={{ fontSize: 23, fontWeight: '700', color: C.text, textAlign: 'center', fontFamily: serif }}>{title}</Text>
          <Text style={{ fontSize: 15, color: C.muted, textAlign: 'center', marginTop: 8, marginBottom: 22, lineHeight: 21 }}>
            {message}
          </Text>
          <TouchableOpacity onPress={onClose} activeOpacity={0.85} style={{
            backgroundColor: ok ? C.primary : C.red, borderRadius: 16,
            paddingVertical: 15, alignSelf: 'stretch', alignItems: 'center',
          }}>
            <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>OK</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
