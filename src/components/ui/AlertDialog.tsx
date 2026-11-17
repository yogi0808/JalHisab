import React, { useEffect } from 'react';
import { Alert } from 'react-native';

export interface AlertDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  dismissText?: string;
  isDestructive?: boolean;
  onConfirm: () => void;
  onDismiss: () => void;
}

export function AlertDialog({
  visible,
  title,
  message,
  confirmText = 'OK',
  dismissText,
  isDestructive = false,
  onConfirm,
  onDismiss,
}: AlertDialogProps) {
  useEffect(() => {
    if (visible) {
      const buttons: any[] = [];
      if (dismissText) {
        buttons.push({ text: dismissText, style: 'cancel', onPress: onDismiss });
      }
      buttons.push({
        text: confirmText,
        style: isDestructive ? 'destructive' : 'default',
        onPress: onConfirm,
      });
      Alert.alert(title, message, buttons);
    }
  }, [visible, title, message, confirmText, dismissText, isDestructive, onConfirm, onDismiss]);

  return null;
}

export default AlertDialog;
