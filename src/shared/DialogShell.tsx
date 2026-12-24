import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import type { DialogColors } from './theme';
import { turns } from './turns';

interface Props {
  visible: boolean;
  colors: DialogColors;
  position?: 'center' | 'bottom';
  /** Back button and tap outside */
  onDismiss: () => void;
  /** Runs once the modal is gone */
  onClosed: () => void;
  testID: string;
  children: React.ReactNode;
}

export function DialogShell({ visible, colors, position = 'center', onDismiss, onClosed, testID, children }: Props) {
  const [id] = useState(() => Symbol(testID));
  const holder = useSyncExternalStore(turns.subscribe, turns.holder, turns.holder);
  // Asked to show and nothing else of ours is on screen
  const presented = visible && holder === id;
  const pending = useRef(false);
  const closed = useRef(onClosed);
  useEffect(() => {
    closed.current = onClosed;
  });

  useEffect(() => () => turns.leave(id), [id]);

  function finishClose() {
    if (!pending.current) return;
    pending.current = false;
    turns.leave(id);
    closed.current();
  }

  useEffect(() => {
    if (visible) turns.join(id);
    // Cancelled while waiting for its turn: nothing to animate out
    else if (!pending.current) turns.leave(id);
  }, [visible, id]);

  useEffect(() => {
    if (presented) {
      pending.current = true;
      return;
    }
    if (!pending.current) return;
    // iOS reports it with onDismiss; the timer covers Android and any miss
    const timer = setTimeout(finishClose, Platform.OS === 'ios' ? 600 : 60);
    return () => clearTimeout(timer);
  }, [presented]);

  const sheet = position === 'bottom';

  return (
    <Modal
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="fade"
      visible={presented}
      onRequestClose={onDismiss}
      onDismiss={finishClose}
      // Without this, iOS only allows the modal in portrait
      supportedOrientations={['portrait', 'portrait-upside-down', 'landscape-left', 'landscape-right']}
    >
      <View style={[styles.backdrop, sheet ? styles.bottom : styles.center]}>
        <Pressable testID={`${testID}-backdrop`} accessible={false} style={styles.fill} onPress={onDismiss} />
        <View testID={testID} style={[styles.card, sheet ? styles.sheet : styles.box, { backgroundColor: colors.card }]}>
          {children}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  center: { alignItems: 'center', justifyContent: 'center', padding: 28 },
  bottom: { justifyContent: 'flex-end', alignItems: 'center' },
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  card: { width: '100%', maxHeight: '88%', overflow: 'hidden' },
  box: { maxWidth: 380, borderRadius: 22, padding: 22 },
  sheet: { maxWidth: 560, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 34 },
});
