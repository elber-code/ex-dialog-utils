# @elberpg/ex-dialog-utils

Diálogos listos para React Native / Expo: **confirmar**, **hay una versión nueva** y **elegir una opción**.  
Son tres piezas independientes: montas solo la que uses. Sin dependencias nativas.

[![npm version](https://img.shields.io/npm/v/@elberpg/ex-dialog-utils.svg)](https://www.npmjs.com/package/@elberpg/ex-dialog-utils)
[![license](https://img.shields.io/npm/l/@elberpg/ex-dialog-utils.svg)](./LICENSE)

> **English docs:** [README.md](./README.md)

---

## Vista previa

![Confirmar, actualizar y elegir una opción](./screenshots/overview.png)

| Confirmar | Actualizar | Elegir | Tema oscuro |
|:-:|:-:|:-:|:-:|
| ![Confirmar](./screenshots/confirm.png) | ![Actualizar](./screenshots/update.png) | ![Elegir](./screenshots/choose.png) | ![Oscuro](./screenshots/choose-dark.png) |

---

## Instalación

```bash
npm install @elberpg/ex-dialog-utils
```

Cada pieza tiene un **host** que se monta una sola vez en la raíz de la app (con Expo Router, en `app/_layout.tsx`) y una función que llamas desde donde quieras.

```tsx
<View style={{ flex: 1 }}>
  <MisPantallas />
  <ConfirmHost confirmText="Confirmar" cancelText="Cancelar" />
  <UpdateHost title="Hay una versión nueva" updateText="Actualizar" laterText="Después" />
  <ChooseHost cancelText="Cancelar" labels={{ camera: 'Cámara', gallery: 'Galería', file: 'Archivo' }} />
</View>
```

---

## Confirmar

```ts
const ok = await ExConfirm.ask({
  title: '¿Borrar la foto?',
  message: 'No se puede deshacer.',
  confirmText: 'Borrar',
  danger: true,
});
if (ok) borrarFoto();
```

Devuelve `true` al confirmar y `false` al cancelar, con el botón Atrás de Android o al tocar fuera.

Con `onConfirm` el botón muestra un indicador de carga mientras corre tu tarea. Si falla, el diálogo se cierra y `ask()` rechaza con ese error.

```ts
await ExConfirm.ask({ title: '¿Enviar el reporte?', onConfirm: () => subir() });
```

| Opción | Tipo | Descripción |
|--------|------|-------------|
| `title` | `string` | Obligatorio |
| `message` | `string` | |
| `confirmText` | `string` | |
| `cancelText` | `string \| null` | `null` lo oculta: un aviso con un solo botón |
| `danger` | `boolean` | Botón de confirmar en rojo |
| `icon` | emoji, elemento o función | Arriba del título |
| `onConfirm` | función o promesa | Corre antes de cerrar |

`ExConfirm.dismiss()` cierra lo que esté abierto, como cancelado.

---

## Hay una versión nueva

Tu app decide si hay versión nueva (tu API, configuración remota, `expo-updates`…); la librería solo lo muestra.

```ts
if (isNewerVersion(ultima.version, versionActual)) {
  ExUpdate.show({
    version: ultima.version,
    notes: ['Modo oscuro', 'Carga más rápida'],
    required: ultima.obligatoria,
    storeUrl: { ios: URL_APP_STORE, android: URL_PLAY_STORE },
  });
}
```

Para una actualización sin tienda usa `onUpdate` en lugar de `storeUrl`:

```ts
ExUpdate.show({
  onUpdate: async () => {
    await Updates.fetchUpdateAsync();
    await Updates.reloadAsync();
  },
});
```

| Opción | Tipo | Descripción |
|--------|------|-------------|
| `title` `message` `version` | `string` | |
| `notes` | `string[]` | Novedades, una por línea |
| `required` | `boolean` | Sin botón «Después»; Atrás y tocar fuera no la cierran |
| `storeUrl` | `string \| { ios, android }` | Lo que abre el botón de actualizar |
| `onUpdate` | función o promesa | Tu propia actualización, en lugar de `storeUrl` |
| `onLater` | `() => void` | Cuando el usuario elige «Después» |
| `updateText` `laterText` | `string` | |
| `icon` | emoji, elemento o función | 🚀 por defecto |

`ExUpdate.hide()` la cierra, incluso si es obligatoria. Una obligatoria se queda abierta después de tocar «Actualizar», para que volver de la tienda no la salte.

---

## Elegir una opción

Solo pregunta qué quiere hacer el usuario; tu app abre la cámara o el selector.

```ts
const eleccion = await ExChoose.ask({ options: ['camera', 'gallery', 'file'] });

if (eleccion === 'camera') await ImagePicker.launchCameraAsync();
if (eleccion === 'gallery') await ImagePicker.launchImageLibraryAsync();
if (eleccion === 'file') await DocumentPicker.getDocumentAsync();
```

Responde cuando la hoja ya se cerró, así puedes abrir enseguida otra pantalla nativa. `null` es cancelado.

### Opciones que ya vienen

`camera` 📷 · `gallery` 🖼️ · `file` 📄 · `scan` 🔳 · `location` 📍 · `contact` 👤 · `link` 🔗 · `edit` ✏️ · `delete` 🗑️

### Cambiar iconos y textos

Para toda la app, en el host:

```tsx
<ChooseHost
  labels={{ camera: 'Cámara' }}
  icons={{ camera: ({ color, size }) => <Ionicons name="camera" color={color} size={size} /> }}
/>
```

O en una sola llamada, con opciones propias:

```ts
await ExChoose.ask({
  title: 'Agregar documento',
  options: ['camera', { value: 'pdf', label: 'PDF', icon: '📕' }],
});
```

---

## Apariencia

Todos los hosts aceptan `theme` (`'light'` o `'dark'`; por defecto el del sistema), `accentColor` y `dangerColor`.

Para un diseño totalmente distinto usa `render`: tú dibujas el contenido y la librería pone la lógica.

```tsx
<ConfirmHost
  render={({ request, busy, confirm, cancel }) => (
    <MiTarjeta titulo={request.title} cargando={busy} onOk={confirm} onCancel={cancel} />
  )}
/>
```

---

## Ten en cuenta

- **Un diálogo a la vez.** iOS solo muestra un modal nativo, así que los diálogos de esta librería esperan su turno, en el orden en que se pidieron.
- No esperes otro diálogo desde dentro de `onConfirm` u `onUpdate`: se quedaría esperando al que lo espera a él.
- En iOS, cierra tu propio `Modal` nativo (o una pantalla presentada como modal) antes de preguntar: un diálogo montado en la raíz no puede salir encima.
- Si llamas a `ask()` sin el host montado, responde como cancelado y avisa en la consola.
- Los textos por defecto están en inglés; cámbialos en cada host.
