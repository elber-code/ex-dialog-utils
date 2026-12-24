# Changelog

## 1.0.0

- First release, with three independent utilities:
  - `ExConfirm` / `<ConfirmHost />`: ask before doing something, with optional work before closing.
  - `ExUpdate` / `<UpdateHost />`: new version available, optional or required; `isNewerVersion()`.
  - `ExChoose` / `<ChooseHost />`: option sheet with ready-made presets and replaceable icons and labels.
- Dialogs take turns, so two requests never collide on iOS.
- Light and dark theme, accent colors and `render` for a custom design.
- No native dependencies. Built for Expo and React Native with React 18 or newer.
