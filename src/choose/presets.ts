/** Ready-made options: pass their name and they bring label and icon */
export const choosePresets = {
  camera: { label: 'Camera', icon: '📷' },
  gallery: { label: 'Photo library', icon: '🖼️' },
  file: { label: 'File', icon: '📄' },
  scan: { label: 'Scan code', icon: '🔳' },
  location: { label: 'Location', icon: '📍' },
  contact: { label: 'Contact', icon: '👤' },
  link: { label: 'Link', icon: '🔗' },
  edit: { label: 'Edit', icon: '✏️' },
  delete: { label: 'Delete', icon: '🗑️', danger: true },
} as const;

export type ChoosePreset = keyof typeof choosePresets;
