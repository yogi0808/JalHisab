import { useState, useCallback, useMemo } from 'react';
import type { AlertDialogProps } from '@/components/ui';

export interface ShowAlertConfig {
  title: string;
  message: string;
  confirmText?: string;
  dismissText?: string;
  isDestructive?: boolean;
  onConfirm?: () => void | Promise<void>;
  onDismiss?: () => void | Promise<void>;
}

export type AlertDialogConfig = ShowAlertConfig;

export interface UseAlertDialogReturn {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  dismissText?: string;
  isDestructive?: boolean;
  onConfirm: () => void;
  onDismiss: () => void;
  showAlert: (config: ShowAlertConfig) => void;
  hideAlert: () => void;
  alertProps: AlertDialogProps;
}

export function useAlertDialog(
  defaultConfig?: Partial<ShowAlertConfig>
): UseAlertDialogReturn {
  const [alertState, setAlertState] = useState<AlertDialogProps>({
    visible: false,
    title: defaultConfig?.title ?? '',
    message: defaultConfig?.message ?? '',
    confirmText: defaultConfig?.confirmText ?? 'OK',
    dismissText: defaultConfig?.dismissText,
    isDestructive: defaultConfig?.isDestructive ?? false,
    onConfirm: () => {},
    onDismiss: () => {},
  });

  const hideAlert = useCallback(() => {
    setAlertState((prev) => ({ ...prev, visible: false }));
  }, []);

  const showAlert = useCallback(
    (config: ShowAlertConfig) => {
      setAlertState({
        visible: true,
        title: config.title,
        message: config.message,
        confirmText: config.confirmText ?? defaultConfig?.confirmText ?? 'OK',
        dismissText: config.dismissText ?? defaultConfig?.dismissText,
        isDestructive:
          config.isDestructive ?? defaultConfig?.isDestructive ?? false,
        onConfirm: () => {
          setAlertState((prev) => ({ ...prev, visible: false }));
          config.onConfirm?.();
        },
        onDismiss: () => {
          setAlertState((prev) => ({ ...prev, visible: false }));
          config.onDismiss?.();
        },
      });
    },
    [
      defaultConfig?.confirmText,
      defaultConfig?.dismissText,
      defaultConfig?.isDestructive,
    ]
  );

  const alertProps: AlertDialogProps = useMemo(
    () => ({
      visible: alertState.visible,
      title: alertState.title,
      message: alertState.message,
      confirmText: alertState.confirmText,
      dismissText: alertState.dismissText,
      isDestructive: alertState.isDestructive,
      onConfirm: alertState.onConfirm,
      onDismiss: alertState.onDismiss,
    }),
    [
      alertState.visible,
      alertState.title,
      alertState.message,
      alertState.confirmText,
      alertState.dismissText,
      alertState.isDestructive,
      alertState.onConfirm,
      alertState.onDismiss,
    ]
  );

  return {
    visible: alertState.visible,
    title: alertState.title,
    message: alertState.message,
    confirmText: alertState.confirmText,
    dismissText: alertState.dismissText,
    isDestructive: alertState.isDestructive,
    onConfirm: alertState.onConfirm,
    onDismiss: alertState.onDismiss,
    showAlert,
    hideAlert,
    alertProps,
  };
}

export default useAlertDialog;
