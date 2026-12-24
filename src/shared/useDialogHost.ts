import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { DialogItem, DialogStore } from './store';

/**
 * Connects a host component with its queue. The promise is resolved only after
 * the native modal is gone, so you can open the camera, a picker or another
 * screen right after `await` (iOS refuses to present two at once).
 */
export function useDialogHost<Request, Result>(store: DialogStore<Request, Result>) {
  const [hostId, setHostId] = useState<number | null>(null);
  const [closingId, setClosingId] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const settle = useRef<(() => void) | null>(null);
  const shown = useRef<DialogItem<Request, Result> | null>(null);
  const { queue, activeHost } = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);

  useEffect(() => {
    const id = store.addHost();
    setHostId(id);
    return () => store.removeHost(id);
  }, [store]);

  const active = hostId !== null && activeHost === hostId;
  const current = active ? queue[0] ?? null : null;
  // Keeps the content on screen while the modal fades out
  if (current) shown.current = current;

  function close(item: DialogItem<Request, Result>, done: () => void) {
    // Already closed from code (dismiss, hide)
    if (!store.getSnapshot().queue.includes(item)) return;
    if (store.getSnapshot().queue.length > 1) {
      // The next one reuses the same modal
      store.remove(item.id);
      done();
      return;
    }
    settle.current = () => {
      store.remove(item.id);
      done();
    };
    setClosingId(item.id);
  }

  return {
    item: current ?? shown.current,
    visible: !!current && closingId !== current.id,
    busy: !!current && busyId === current.id,
    setBusy(busy: boolean) {
      setBusyId(busy && current ? current.id : null);
    },
    finish(result: Result) {
      if (!current || closingId === current.id) return;
      close(current, () => current.resolve(result));
    },
    fail(error: unknown) {
      if (!current || closingId === current.id) return;
      close(current, () => current.reject(error));
    },
    onClosed() {
      const run = settle.current;
      settle.current = null;
      setBusyId(null);
      run?.();
    },
  };
}
