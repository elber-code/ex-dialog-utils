import { createDialogStore } from '../shared/store';
import type { DialogIcon } from '../shared/icon';

export interface UpdateOptions {
  title?: string;
  message?: string;
  /** New version, shown under the title */
  version?: string;
  /** What is new, one line each */
  notes?: string[];
  /** Cannot be closed: no "later" button, and back or tap outside do nothing */
  required?: boolean;
  updateText?: string;
  laterText?: string;
  icon?: DialogIcon;
  /** Opened by the update button when there is no `onUpdate` */
  storeUrl?: string | { ios?: string; android?: string };
  /** Your own update: open the store, reload an OTA update... */
  onUpdate?: () => unknown | Promise<unknown>;
  onLater?: () => void;
}

/** `hidden`: closed from code */
export type UpdateResult = 'update' | 'later' | 'hidden';

export const updateStore = createDialogStore<UpdateOptions, UpdateResult>('UpdateHost', 'hidden');

/**
 * Your app decides whether there is a new version; this only shows it.
 *
 * @example
 * if (isNewerVersion(latest, current)) ExUpdate.show({ version: latest, storeUrl });
 */
export const ExUpdate = {
  show(options: UpdateOptions): void {
    // Calling it again replaces what is on screen
    updateStore.clear();
    void updateStore.open(options).then((result) => {
      // Once the dialog is gone, so you can navigate or open something else
      if (result === 'later') options.onLater?.();
    });
  },
  /** Also closes a required one */
  hide(): void {
    updateStore.clear();
  },
};
