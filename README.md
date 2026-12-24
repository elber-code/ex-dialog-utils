# @elberpg/ex-dialog-utils

Ready-made dialogs for React Native / Expo: **confirm**, **update available** and **choose an option**.  
Three independent pieces: mount only the one you use. No native dependencies.

[![npm version](https://img.shields.io/npm/v/@elberpg/ex-dialog-utils.svg)](https://www.npmjs.com/package/@elberpg/ex-dialog-utils)
[![license](https://img.shields.io/npm/l/@elberpg/ex-dialog-utils.svg)](./LICENSE)
[![platform](https://img.shields.io/badge/platform-React%20Native%20%7C%20Expo-blue.svg)](https://reactnative.dev)

> **Spanish docs:** [README_ES.md](./README_ES.md)

---

## Preview

![Confirm, update available and choose an option](./screenshots/overview.png)

| Confirm | Update | Choose | Dark theme |
|:-:|:-:|:-:|:-:|
| ![Confirm](./screenshots/confirm.png) | ![Update](./screenshots/update.png) | ![Choose](./screenshots/choose.png) | ![Dark](./screenshots/choose-dark.png) |

---

## Installation

```bash
npm install @elberpg/ex-dialog-utils
```

Each piece has a **host** that you mount once at the root of your app (with Expo Router, in `app/_layout.tsx`), and a function you call from anywhere.

```tsx
import { ChooseHost, ConfirmHost, UpdateHost } from '@elberpg/ex-dialog-utils';

<View style={{ flex: 1 }}>
  <MyScreens />
  <ConfirmHost />
  <UpdateHost />
  <ChooseHost />
</View>
```

---

## Confirm

```ts
import { ExConfirm } from '@elberpg/ex-dialog-utils';

const ok = await ExConfirm.ask({
  title: 'Delete this photo?',
  message: 'This cannot be undone.',
  confirmText: 'Delete',
  danger: true,
});
if (ok) removePhoto();
```

It resolves `true` on confirm, and `false` on cancel, Android back button or tap outside.

With `onConfirm` the button shows a spinner while your work runs. If it throws, the dialog closes and `ask()` rejects with that error.

```ts
await ExConfirm.ask({ title: 'Send the report?', onConfirm: () => upload() });
```

| Option | Type | Description |
|--------|------|-------------|
| `title` | `string` | Required |
| `message` | `string` | |
| `confirmText` | `string` | |
| `cancelText` | `string \| null` | `null` hides it: a notice with one button |
| `danger` | `boolean` | Red confirm button |
| `icon` | `DialogIcon` | Above the title |
| `onConfirm` | `() => unknown \| Promise` | Runs before closing |

`ExConfirm.dismiss()` closes whatever is open, as cancelled.

Host: `confirmText`, `cancelText`, `render`, and the [look props](#look).

---

## Update available

Your app decides whether there is a new version (your API, a remote config, `expo-updates`…); this only shows it.

```ts
import { ExUpdate, isNewerVersion } from '@elberpg/ex-dialog-utils';

if (isNewerVersion(latest.version, currentVersion)) {
  ExUpdate.show({
    version: latest.version,
    notes: ['Dark mode', 'Faster loading'],
    required: latest.required,
    storeUrl: { ios: APP_STORE_URL, android: PLAY_STORE_URL },
  });
}
```

For an over-the-air update use `onUpdate` instead of `storeUrl`:

```ts
ExUpdate.show({
  onUpdate: async () => {
    await Updates.fetchUpdateAsync();
    await Updates.reloadAsync();
  },
});
```

| Option | Type | Description |
|--------|------|-------------|
| `title` `message` `version` | `string` | |
| `notes` | `string[]` | What is new, one line each |
| `required` | `boolean` | No "later" button; back and tap outside do nothing |
| `storeUrl` | `string \| { ios, android }` | Opened by the update button |
| `onUpdate` | `() => unknown \| Promise` | Your own update, instead of `storeUrl` |
| `onLater` | `() => void` | After the user chooses "later" |
| `updateText` `laterText` | `string` | |
| `icon` | `DialogIcon` | Default 🚀 |

`ExUpdate.hide()` closes it, also a required one. A required dialog stays open after pressing update, so coming back from the store does not skip it.

Host: `title`, `updateText`, `laterText`, `errorText` (shown when updating throws), `render`, and the [look props](#look).

---

## Choose an option

It only asks what the user wants to do; your app opens the camera or the picker.

```ts
import { ExChoose } from '@elberpg/ex-dialog-utils';

const choice = await ExChoose.ask({ options: ['camera', 'gallery', 'file'] });

if (choice === 'camera') await ImagePicker.launchCameraAsync();
if (choice === 'gallery') await ImagePicker.launchImageLibraryAsync();
if (choice === 'file') await DocumentPicker.getDocumentAsync();
```

It resolves after the sheet is gone, so you can open another native screen right away. `null` means cancelled.

### Ready-made options

`camera` 📷 · `gallery` 🖼️ · `file` 📄 · `scan` 🔳 · `location` 📍 · `contact` 👤 · `link` 🔗 · `edit` ✏️ · `delete` 🗑️

### Changing icons and labels

Once for the whole app:

```tsx
<ChooseHost
  cancelText="Cancelar"
  labels={{ camera: 'Cámara', gallery: 'Galería', file: 'Archivo' }}
  icons={{ camera: ({ color, size }) => <Ionicons name="camera" color={color} size={size} /> }}
/>
```

Or for one call, and add your own options:

```ts
await ExChoose.ask({
  title: 'Add a document',
  options: ['camera', { value: 'pdf', label: 'PDF', icon: '📕' }],
});
```

An icon can be an emoji, an element, or a function that receives `color` and `size`.

`ExChoose.dismiss()` closes it, as cancelled. Host: `icons`, `labels`, `cancelText`, `render`, and the look props.

---

## Look

Every host accepts:

| Prop | Default | |
|------|---------|--|
| `theme` | system | `'light'` or `'dark'` |
| `accentColor` | `#2563eb` | Main button and icons |
| `dangerColor` | `#dc2626` | Destructive actions |

For a completely different design use `render`: you draw the content, the library keeps the logic.

```tsx
<ConfirmHost
  render={({ request, busy, confirm, cancel }) => (
    <MyCard title={request.title} loading={busy} onOk={confirm} onCancel={cancel} />
  )}
/>
```

---

## Good to know

- **One dialog at a time.** iOS shows a single native modal, so the dialogs of this library wait for their turn, in the order they were asked.
- Do not await another dialog from inside `onConfirm` or `onUpdate`: it would wait for the one that is waiting for it.
- On iOS, close your own native `Modal` (or a screen presented as modal) before asking: a dialog mounted at the root cannot appear above it.
- Calling `ask()` without a mounted host resolves as cancelled and warns in the console.
- Default texts are in English; change them on each host.

---

## Development

Checked with **React 19.3.1**, **React Native 0.88** and **Node.js 24**. React and React Native come from your app through peer dependencies (React 18 or newer).

```bash
nvm use
npm ci
npm run typecheck
npm test
npm run build
npm pack
```
