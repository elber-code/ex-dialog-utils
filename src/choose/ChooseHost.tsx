import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../shared/Button';
import { DialogShell } from '../shared/DialogShell';
import { renderIcon, type DialogIcon } from '../shared/icon';
import { useDialogColors, type DialogLookProps } from '../shared/theme';
import { useDialogHost } from '../shared/useDialogHost';
import { chooseStore, type ChooseOption, type ChooseOptions } from './choose';
import { choosePresets, type ChoosePreset } from './presets';

export interface ChooseViewProps {
  request: ChooseOptions;
  /** Options already completed with their preset label and icon */
  options: (ChooseOption & { label: string; danger: boolean })[];
  select: (value: string) => void;
  cancel: () => void;
}

export interface ChooseHostProps extends DialogLookProps {
  /** Change preset icons for the whole app */
  icons?: Partial<Record<ChoosePreset, DialogIcon>> & Record<string, DialogIcon | undefined>;
  /** Change or translate preset labels for the whole app */
  labels?: Partial<Record<ChoosePreset, string>> & Record<string, string | undefined>;
  /** Default: 'Cancel' */
  cancelText?: string;
  /** Your own view inside the sheet */
  render?: (props: ChooseViewProps) => React.ReactNode;
}

/** Mount it once, at the root of your app */
export function ChooseHost({ icons, labels, cancelText = 'Cancel', render, ...look }: ChooseHostProps) {
  const host = useDialogHost(chooseStore);
  const colors = useDialogColors(look);
  const request = host.item?.request;

  const options = (request?.options ?? []).map((entry) => {
    const own: ChooseOption = typeof entry === 'string' ? { value: entry } : entry;
    const preset: { label: string; icon: string; danger?: boolean } | undefined =
      choosePresets[own.value as ChoosePreset];
    return {
      value: own.value,
      label: own.label ?? labels?.[own.value] ?? preset?.label ?? own.value,
      icon: own.icon ?? icons?.[own.value] ?? preset?.icon,
      danger: own.danger ?? preset?.danger ?? false,
    };
  });

  const select = (value: string) => host.finish(value);
  const cancel = () => host.finish(null);

  return (
    <DialogShell visible={host.visible} colors={colors} position="bottom" onDismiss={cancel} onClosed={host.onClosed} testID="ex-choose">
      {!request ? null : render ? (
        render({ request, options, select, cancel })
      ) : (
        <View style={styles.body}>
          <View style={[styles.handle, { backgroundColor: colors.line }]} />
          {!!request.title && <Text style={[styles.title, { color: colors.text }]}>{request.title}</Text>}
          <ScrollView style={styles.list} bounces={false}>
            {options.map((option) => {
              const tone = option.danger ? colors.danger : colors.text;
              return (
                <Pressable
                  key={option.value}
                  testID={`ex-choose-${option.value}`}
                  accessibilityRole="button"
                  accessibilityLabel={option.label}
                  onPress={() => select(option.value)}
                  style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.soft }]}
                >
                  {!!option.icon && (
                    <View style={[styles.iconBox, { backgroundColor: colors.soft }]}>
                      {renderIcon(option.icon, { color: option.danger ? colors.danger : colors.accent, size: 22 })}
                    </View>
                  )}
                  <Text style={[styles.label, { color: tone }]}>{option.label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <View style={styles.cancel}>
            <Button
              testID="ex-choose-cancel"
              label={request.cancelText ?? cancelText}
              onPress={cancel}
              background={colors.soft}
              color={colors.text}
            />
          </View>
        </View>
      )}
    </DialogShell>
  );
}

const styles = StyleSheet.create({
  body: { flexShrink: 1 },
  handle: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, marginBottom: 10 },
  title: { fontSize: 16, fontWeight: '800', textAlign: 'center', marginBottom: 8 },
  list: { flexGrow: 0, flexShrink: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 9, paddingHorizontal: 8, borderRadius: 14 },
  iconBox: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 16, fontWeight: '600' },
  cancel: { marginTop: 10 },
});
