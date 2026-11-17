import React from 'react';
import { Host } from '@expo/ui';
import {
  Alert as SwiftUIAlert,
  Button as SwiftUIButton,
  Text as SwiftUIText,
} from '@expo/ui/swift-ui';
import { useM3Colors } from '@/theme';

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
  const m3Colors = useM3Colors();

  return (
    <Host matchContents seedColor={m3Colors.primary}>
      <SwiftUIAlert
        title={title}
        isPresented={visible}
        onIsPresentedChange={(presented) => {
          if (!presented) onDismiss();
        }}
      >
        <SwiftUIAlert.Trigger>
          <SwiftUIText>{''}</SwiftUIText>
        </SwiftUIAlert.Trigger>
        <SwiftUIAlert.Message>
          <SwiftUIText>{message}</SwiftUIText>
        </SwiftUIAlert.Message>
        <SwiftUIAlert.Actions>
          {dismissText ? (
            <SwiftUIButton onPress={onDismiss}>
              <SwiftUIText>{dismissText}</SwiftUIText>
            </SwiftUIButton>
          ) : null}
          <SwiftUIButton onPress={onConfirm}>
            <SwiftUIText>{confirmText}</SwiftUIText>
          </SwiftUIButton>
        </SwiftUIAlert.Actions>
      </SwiftUIAlert>
    </Host>
  );
}

export default AlertDialog;
