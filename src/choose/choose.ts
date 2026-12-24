import { createDialogStore } from '../shared/store';
import type { DialogIcon } from '../shared/icon';
import type { ChoosePreset } from './presets';

export interface ChooseOption<Value extends string = string> {
  /** What `ask()` resolves to. A preset name brings its label and icon */
  value: Value;
  label?: string;
  icon?: DialogIcon;
  danger?: boolean;
}

export interface ChooseOptions<Value extends string = string> {
  title?: string;
  /** Preset names, your own options, or both */
  options: readonly (Value | ChooseOption<Value>)[];
  cancelText?: string;
}

export const chooseStore = createDialogStore<ChooseOptions, string | null>('ChooseHost', null);

/**
 * Only asks what the user wants to do; your app opens the camera or the picker.
 *
 * @example
 * const choice = await ExChoose.ask({ options: ['camera', 'gallery', 'file'] });
 */
export const ExChoose = {
  /** Resolves the chosen `value`, or `null` on cancel, back or tap outside */
  ask<Value extends string = ChoosePreset>(options: ChooseOptions<Value>): Promise<Value | null> {
    return chooseStore.open(options) as Promise<Value | null>;
  },
  /** Closes whatever is open or waiting, as cancelled */
  dismiss(): void {
    chooseStore.clear();
  },
};
