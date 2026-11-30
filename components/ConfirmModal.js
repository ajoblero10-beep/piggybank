import React from 'react';
import { Modal, View, Text, TouchableOpacity } from 'react-native';
import { C, serif } from '../appTheme';
import IconTile from './IconTile';
import { Pop } from './Motion';

export default function ConfirmModal({
  visible, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel',
  icon = 'log-out-outline', onConfirm, onCancel,
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={{ flex: 1, backgroundColor: 'rgba(13,16,51,0.6)', justifyContent: 'center', padding: 28 }}>
        <View style={{ backgroundColor: '#fff', borderRadius: 28, padding: 28, alignItems: 'center' }}>
          <Pop style={{ marginBottom: 16 }}>
            <IconTile name={icon} size={72} radius={36} tone="red" />
          </Pop>
          <Text style={{ fontSize: 23, fontWeight: '700', color: C.text, textAlign: 'center', fontFamily: serif }}>{title}</Text>
          <Text style={{ fontSize: 15, color: C.muted, textAlign: 'center', marginTop: 8, marginBottom: 22, lineHeight: 21 }}>
            {message}
          </Text>
          <View style={{ flexDirection: 'row', alignSelf: 'stretch' }}>
            <TouchableOpacity onPress={onCancel} activeOpacity={0.85} style={{
              flex: 1, marginRight: 6, backgroundColor: C.redSoft, borderRadius: 16,
              paddingVertical: 15, alignItems: 'center',
            }}>
              <Text style={{ color: C.text, fontSize: 16, fontWeight: '700' }}>{cancelLabel}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onConfirm} activeOpacity={0.85} style={{
              flex: 1, marginLeft: 6, backgroundColor: C.red, borderRadius: 16,
              paddingVertical: 15, alignItems: 'center',
            }}>
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>{confirmLabel}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
