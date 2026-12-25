import React, { useState } from 'react';
import { Linking, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../shared/Button';
import { DialogShell } from '../shared/DialogShell';
import { renderIcon } from '../shared/icon';
import { useDialogColors, type DialogLookProps } from '../shared/theme';
import { useDialogHost } from '../shared/useDialogHost';
import { updateStore, type UpdateOptions } from './update';

export interface UpdateViewProps {
  request: UpdateOptions;
  busy: boolean;
  /** The last attempt to update threw */
  failed: boolean;
  update: () => void;
  later: () => void;
}

export interface UpdateHostProps extends DialogLookProps {
  /** Default: 'Update available' */
  title?: string;
  /** Default: 'Update' */
  updateText?: string;
  /** Default: 'Later' */
  laterText?: string;
  /** Default: 'Could not update. Try again.' */
  errorText?: string;
  /** Your own view inside the dialog */
  render?: (props: UpdateViewProps) => React.ReactNode;
}

/** Mount it once, at the root of your app */
export function UpdateHost({
  title = 'Update available',
  updateText = 'Update',
  laterText = 'Later',
  errorText = 'Could not update. Try again.',
  render,
  ...look
}: UpdateHostProps) {
  const host = useDialogHost(updateStore);
  const colors = useDialogColors(look);
  const request = host.item?.request;
  const [failedId, setFailedId] = useState<number | null>(null);
  const failed = !!host.item && failedId === host.item.id;

  function later() {
    if (!request || request.required || !host.idle()) return;
    host.finish('later');
  }

  async function update() {
    if (!request || !host.idle()) return;
    setFailedId(null);
    host.setBusy(true);
    try {
      if (request.onUpdate) {
        await request.onUpdate();
      } else {
        const url = typeof request.storeUrl === 'string'
          ? request.storeUrl
          : request.storeUrl?.[Platform.OS === 'ios' ? 'ios' : 'android'];
        if (url) await Linking.openURL(url);
      }
      host.setBusy(false);
      // A required one stays: coming back from the store must not skip it
      if (!request.required) host.finish('update');
    } catch (error) {
      console.warn('[ex-dialog-utils] Update failed', error);
      host.setBusy(false);
      setFailedId(host.item?.id ?? null);
    }
  }

  return (
    <DialogShell visible={host.visible} colors={colors} onDismiss={later} onClosed={host.onClosed} testID="ex-update">
      {!request ? null : render ? (
        render({ request, busy: host.busy, failed, update, later })
      ) : (
        <View style={styles.body}>
          <ScrollView style={styles.scroll} bounces={false}>
          <View style={styles.icon}>{renderIcon(request.icon ?? '🚀', { color: colors.accent, size: 42 })}</View>
          <Text style={[styles.title, { color: colors.text }]}>{request.title ?? title}</Text>
          {!!request.version && (
            <Text style={[styles.version, { color: colors.accent, backgroundColor: colors.soft }]}>v{request.version}</Text>
          )}
          {!!request.message && <Text style={[styles.message, { color: colors.muted }]}>{request.message}</Text>}
          {!!request.notes?.length && (
            <View style={[styles.notes, { borderColor: colors.line }]}>
              {request.notes.map((note) => (
                <Text key={note} style={[styles.note, { color: colors.text }]}>•  {note}</Text>
              ))}
            </View>
          )}
          </ScrollView>
          {failed && <Text style={[styles.error, { color: colors.danger }]}>{errorText}</Text>}
          <View style={styles.actions}>
            <Button
              testID="ex-update-ok"
              label={request.updateText ?? updateText}
              onPress={update}
              busy={host.busy}
              background={colors.accent}
              color="#ffffff"
            />
            {!request.required && (
              <Button
                testID="ex-update-later"
                label={request.laterText ?? laterText}
                onPress={later}
                disabled={host.busy}
                background="transparent"
                color={colors.muted}
              />
            )}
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
  title: { fontSize: 20, fontWeight: '800', textAlign: 'center' },
  version: { alignSelf: 'center', fontSize: 12, fontWeight: '700', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, overflow: 'hidden', marginTop: 8 },
  message: { fontSize: 14, lineHeight: 20, textAlign: 'center', marginTop: 10 },
  notes: { borderTopWidth: StyleSheet.hairlineWidth, marginTop: 14, paddingTop: 10 },
  note: { fontSize: 14, lineHeight: 22 },
  error: { fontSize: 13, textAlign: 'center', marginTop: 12 },
  actions: { gap: 4, marginTop: 20 },
});
