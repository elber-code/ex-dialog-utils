import { createDialogStore } from '../shared/store';
import type { DialogIcon } from '../shared/icon';

export interface ConfirmOptions {
  title: string;
  message?: string;
  confirmText?: string;
  /** `null` hides it: a notice with a single button */
  cancelText?: string | null;
  /** Paints the confirm button with the danger color */
  danger?: boolean;
  icon?: DialogIcon;
  /**
   * Work to do before closing: the button shows a spinner while it runs.
   * If it throws, the dialog closes and `ask()` rejects with that error.
   */
  onConfirm?: () => unknown | Promise<unknown>;
}

export const confirmStore = createDialogStore<ConfirmOptions, boolean>('ConfirmHost', false);

/**
 * @example
 * const ok = await ExConfirm.ask({ title: 'Delete this file?', danger: true });
 */
export const ExConfirm = {
  /** Resolves `true` on confirm and `false` on cancel, back or tap outside */
  ask(options: ConfirmOptions): Promise<boolean> {
    return confirmStore.open(options);
  },
  /** Closes whatever is open or waiting, as cancelled */
  dismiss(): void {
    confirmStore.clear();
  },
};
