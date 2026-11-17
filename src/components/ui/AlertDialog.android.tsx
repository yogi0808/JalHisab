import React from 'react';
import { Host } from '@expo/ui';
import {
  AlertDialog as ComposeAlertDialog,
  TextButton as ComposeTextButton,
  Text as ComposeText,
} from '@expo/ui/jetpack-compose';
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

  if (!visible) return null;

  return (
    <Host matchContents seedColor={m3Colors.primary}>
      <ComposeAlertDialog onDismissRequest={onDismiss}>
        <ComposeAlertDialog.Title>
          <ComposeText
            style={{ typography: 'titleMedium' }}
            color={isDestructive ? m3Colors.error : m3Colors.onSurface}
          >
            {title}
          </ComposeText>
        </ComposeAlertDialog.Title>
        <ComposeAlertDialog.Text>
          <ComposeText
            style={{ typography: 'bodyMedium' }}
            color={m3Colors.onSurfaceVariant}
          >
            {message}
          </ComposeText>
        </ComposeAlertDialog.Text>
        <ComposeAlertDialog.ConfirmButton>
          <ComposeTextButton onClick={onConfirm}>
            <ComposeText
              style={{ typography: 'labelLarge' }}
              color={isDestructive ? m3Colors.error : m3Colors.primary}
            >
              {confirmText}
            </ComposeText>
          </ComposeTextButton>
        </ComposeAlertDialog.ConfirmButton>
        {dismissText ? (
          <ComposeAlertDialog.DismissButton>
            <ComposeTextButton onClick={onDismiss}>
              <ComposeText
                style={{ typography: 'labelLarge' }}
                color={m3Colors.onSurfaceVariant}
              >
                {dismissText}
              </ComposeText>
            </ComposeTextButton>
          </ComposeAlertDialog.DismissButton>
        ) : null}
      </ComposeAlertDialog>
    </Host>
  );
}

export default AlertDialog;
