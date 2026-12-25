import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../shared/Button';
import { DialogShell } from '../shared/DialogShell';
import { renderIcon } from '../shared/icon';
import { useDialogColors, type DialogLookProps } from '../shared/theme';
import { useDialogHost } from '../shared/useDialogHost';
import { confirmStore, type ConfirmOptions } from './confirm';

export interface ConfirmViewProps {
  request: ConfirmOptions;
  /** `onConfirm` is running */
  busy: boolean;
  confirm: () => void;
  cancel: () => void;
}

export interface ConfirmHostProps extends DialogLookProps {
  /** Default: 'Confirm' */
  confirmText?: string;
  /** Default: 'Cancel' */
  cancelText?: string;
  /** Your own view inside the dialog */
  render?: (props: ConfirmViewProps) => React.ReactNode;
}

/** Mount it once, at the root of your app */
export function ConfirmHost({ confirmText = 'Confirm', cancelText = 'Cancel', render, ...look }: ConfirmHostProps) {
  const host = useDialogHost(confirmStore);
  const colors = useDialogColors(look);
  const request = host.item?.request;

  function cancel() {
    if (host.idle()) host.finish(false);
  }

  async function confirm() {
    if (!request || !host.idle()) return;
    if (!request.onConfirm) {
      host.finish(true);
      return;
    }
    host.setBusy(true);
    try {
      await request.onConfirm();
      host.finish(true);
    } catch (error) {
      host.fail(error);
    }
  }

  const tone = request?.danger ? colors.danger : colors.accent;

  return (
    <DialogShell visible={host.visible} colors={colors} onDismiss={cancel} onClosed={host.onClosed} testID="ex-confirm">
      {!request ? null : render ? (
        render({ request, busy: host.busy, confirm, cancel })
      ) : (
        <View style={styles.body}>
          <ScrollView style={styles.scroll} bounces={false}>
            {!!request.icon && <View style={styles.icon}>{renderIcon(request.icon, { color: tone, size: 38 })}</View>}
            <Text style={[styles.title, { color: colors.text }]}>{request.title}</Text>
            {!!request.message && <Text style={[styles.message, { color: colors.muted }]}>{request.message}</Text>}
          </ScrollView>
          <View style={styles.actions}>
            {request.cancelText !== null && (
              <View style={styles.action}>
                <Button
                  testID="ex-confirm-cancel"
                  label={request.cancelText ?? cancelText}
                  onPress={cancel}
                  disabled={host.busy}
                  background={colors.soft}
                  color={colors.text}
                />
              </View>
            )}
            <View style={styles.action}>
              <Button
                testID="ex-confirm-ok"
                label={request.confirmText ?? confirmText}
                onPress={confirm}
                busy={host.busy}
                background={tone}
                color="#ffffff"
              />
            </View>
          </View>
        </View>
      )}
    </DialogShell>
  );
}

const styles = StyleSheet.create({
  body: { flexShrink: 1 },
  scroll: { flexGrow: 0, flexShrink: 1 },
  icon: { alignItems: 'center', marginBottom: 10 },
  title: { fontSize: 19, fontWeight: '800', textAlign: 'center' },
  message: { fontSize: 14, lineHeight: 20, textAlign: 'center', marginTop: 8 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 22 },
  action: { flex: 1 },
});
