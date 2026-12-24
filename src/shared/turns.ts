/**
 * iOS presents only one native modal at a time: a second one is silently lost.
 * The dialogs of this library take turns, in the order they were asked.
 */
let queue: symbol[] = [];
const listeners = new Set<() => void>();

function set(next: symbol[]) {
  queue = next;
  listeners.forEach((listener) => listener());
}

export const turns = {
  join(id: symbol): void {
    if (!queue.includes(id)) set([...queue, id]);
  },
  leave(id: symbol): void {
    if (queue.includes(id)) set(queue.filter((other) => other !== id));
  },
  holder(): symbol | undefined {
    return queue[0];
  },
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
