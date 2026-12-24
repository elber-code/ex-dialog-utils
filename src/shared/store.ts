/**
 * Small queue of pending dialogs. Each utility creates its own, so they never
 * share state: using one does not involve the others.
 */
export interface DialogItem<Request, Result> {
  id: number;
  request: Request;
  resolve: (result: Result) => void;
  reject: (error: unknown) => void;
}

export interface DialogSnapshot<Request, Result> {
  queue: readonly DialogItem<Request, Result>[];
  /** The last mounted host is the one that renders */
  activeHost: number | null;
}

export function createDialogStore<Request, Result>(name: string, cancelValue: Result) {
  let nextId = 1;
  let hosts: number[] = [];
  let snapshot: DialogSnapshot<Request, Result> = { queue: [], activeHost: null };
  const listeners = new Set<() => void>();

  function set(queue: readonly DialogItem<Request, Result>[]) {
    snapshot = { queue, activeHost: hosts[hosts.length - 1] ?? null };
    listeners.forEach((listener) => listener());
  }

  return {
    open(request: Request): Promise<Result> {
      return new Promise<Result>((resolve, reject) => {
        const id = nextId++;
        set([...snapshot.queue, { id, request, resolve, reject }]);
        if (hosts.length) return;
        // A screen may ask while mounting, before the host has registered
        setTimeout(() => {
          if (hosts.length || !snapshot.queue.some((item) => item.id === id)) return;
          console.warn(`[ex-dialog-utils] Mount <${name} /> at the root of your app to show this dialog.`);
          this.remove(id);
          resolve(cancelValue);
        }, 0);
      });
    },

    remove(id: number): void {
      set(snapshot.queue.filter((item) => item.id !== id));
    },

    /** Closes everything that is open or waiting, as cancelled */
    clear(): void {
      const pending = snapshot.queue;
      set([]);
      pending.forEach((item) => item.resolve(cancelValue));
    },

    addHost(): number {
      const id = nextId++;
      hosts = [...hosts, id];
      set(snapshot.queue);
      return id;
    },

    removeHost(id: number): void {
      hosts = hosts.filter((host) => host !== id);
      set(snapshot.queue);
      const pending = snapshot.queue;
      // Nobody left to show them: do not leave promises hanging. What is asked
      // afterwards is not touched, it has its own check in open()
      setTimeout(() => {
        if (hosts.length) return;
        pending.forEach((item) => {
          this.remove(item.id);
          item.resolve(cancelValue);
        });
      }, 0);
    },

    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    getSnapshot(): DialogSnapshot<Request, Result> {
      return snapshot;
    },
  };
}

export type DialogStore<Request, Result> = ReturnType<typeof createDialogStore<Request, Result>>;
