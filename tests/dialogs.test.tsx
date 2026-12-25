import React, { useEffect } from 'react';
import { Linking, Text } from 'react-native';
import { act, fireEvent, render } from '@testing-library/react-native';
import {
  ChooseHost,
  ConfirmHost,
  ExChoose,
  ExConfirm,
  ExUpdate,
  isNewerVersion,
  UpdateHost,
} from '../src';

/** Lets the closing timer of the modal run */
const settle = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 700)));

afterEach(async () => {
  await act(async () => {
    ExConfirm.dismiss();
    ExChoose.dismiss();
    ExUpdate.hide();
  });
});

test('confirmar devuelve true y cancelar false', async () => {
  const view = await render(<ConfirmHost />);
  let first!: Promise<boolean>;
  await act(async () => {
    first = ExConfirm.ask({ title: '¿Borrar?' });
  });
  expect(view.getByText('¿Borrar?')).toBeTruthy();
  await fireEvent.press(view.getByTestId('ex-confirm-ok'));
  await settle();
  await expect(first).resolves.toBe(true);
  expect(view.queryByText('¿Borrar?')).toBeNull();

  let second!: Promise<boolean>;
  await act(async () => {
    second = ExConfirm.ask({ title: '¿Salir?' });
  });
  await fireEvent.press(view.getByTestId('ex-confirm-cancel'));
  await settle();
  await expect(second).resolves.toBe(false);
});

test('las preguntas seguidas se atienden en orden', async () => {
  const view = await render(<ConfirmHost />);
  let both!: Promise<boolean[]>;
  await act(async () => {
    both = Promise.all([ExConfirm.ask({ title: 'Uno' }), ExConfirm.ask({ title: 'Dos' })]);
  });
  expect(view.queryByText('Dos')).toBeNull();
  await fireEvent.press(view.getByTestId('ex-confirm-ok'));
  expect(view.getByText('Dos')).toBeTruthy();
  await fireEvent.press(view.getByTestId('ex-confirm-cancel'));
  await settle();
  await expect(both).resolves.toEqual([true, false]);
});

test('onConfirm corre antes de cerrar y un error llega a quien preguntó', async () => {
  const view = await render(<ConfirmHost />);
  let release!: () => void;
  const work = new Promise<void>((resolve) => {
    release = resolve;
  });
  let answer!: Promise<boolean>;
  await act(async () => {
    answer = ExConfirm.ask({ title: 'Subir', onConfirm: () => work });
  });
  await fireEvent.press(view.getByTestId('ex-confirm-ok'));
  expect(view.getByTestId('ex-confirm-cancel').props.accessibilityState.disabled).toBe(true);
  await act(async () => release());
  await settle();
  await expect(answer).resolves.toBe(true);

  let failing!: Promise<unknown>;
  await act(async () => {
    failing = ExConfirm.ask({
      title: 'Fallar',
      onConfirm: () => Promise.reject(new Error('sin red')),
    }).catch((error: Error) => error.message);
  });
  await fireEvent.press(view.getByTestId('ex-confirm-ok'));
  await settle();
  await expect(failing).resolves.toBe('sin red');
});

test('sin host avisa y responde que no, sin quedarse colgado', async () => {
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  await expect(ExConfirm.ask({ title: 'Nadie' })).resolves.toBe(false);
  expect(warn).toHaveBeenCalledWith(expect.stringContaining('ConfirmHost'));
  warn.mockRestore();
});

test('se puede preguntar al montar, antes de que el host se registre', async () => {
  function Screen() {
    useEffect(() => {
      void ExConfirm.ask({ title: 'Al entrar' });
    }, []);
    return null;
  }
  const view = await render(
    <>
      <Screen />
      <ConfirmHost />
    </>,
  );
  expect(view.getByText('Al entrar')).toBeTruthy();
});

test('actualizar: abre la tienda, «después» avisa al cerrarse y ocultar no', async () => {
  const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
  const onLater = jest.fn();
  const view = await render(<UpdateHost />);

  await act(async () => ExUpdate.show({ version: '2.0.0', storeUrl: 'https://example.com/app', onLater }));
  expect(view.getByText('v2.0.0')).toBeTruthy();
  await fireEvent.press(view.getByTestId('ex-update-ok'));
  await settle();
  expect(open).toHaveBeenCalledWith('https://example.com/app');
  expect(onLater).not.toHaveBeenCalled();

  await act(async () => ExUpdate.show({ onLater }));
  await fireEvent.press(view.getByTestId('ex-update-later'));
  await settle();
  expect(onLater).toHaveBeenCalledTimes(1);

  await act(async () => ExUpdate.show({ onLater }));
  await act(async () => ExUpdate.hide());
  await settle();
  expect(onLater).toHaveBeenCalledTimes(1);
  open.mockRestore();
});

test('una actualización obligatoria no se puede cerrar', async () => {
  const onUpdate = jest.fn();
  const view = await render(<UpdateHost />);
  await act(async () => ExUpdate.show({ required: true, onUpdate }));
  expect(view.queryByTestId('ex-update-later')).toBeNull();
  await fireEvent.press(view.getByTestId('ex-update-backdrop', { includeHiddenElements: true }));
  await fireEvent.press(view.getByTestId('ex-update-ok'));
  await settle();
  expect(onUpdate).toHaveBeenCalled();
  expect(view.getByTestId('ex-update')).toBeTruthy();
});

test('si actualizar falla se avisa y se puede reintentar', async () => {
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  const view = await render(<UpdateHost errorText="No se pudo" />);
  await act(async () => ExUpdate.show({ onUpdate: () => Promise.reject(new Error('x')) }));
  await fireEvent.press(view.getByTestId('ex-update-ok'));
  expect(view.getByText('No se pudo')).toBeTruthy();
  expect(view.getByTestId('ex-update-ok').props.accessibilityState.disabled).toBe(false);
  warn.mockRestore();
});

test('elegir: trae etiquetas e iconos y se pueden cambiar', async () => {
  const view = await render(
    <ChooseHost labels={{ camera: 'Cámara' }} icons={{ gallery: ({ color }) => <Text>{`icono ${color}`}</Text> }} accentColor="#ff0000" />,
  );
  let choice!: Promise<string | null>;
  await act(async () => {
    choice = ExChoose.ask({ options: ['camera', 'gallery', { value: 'pdf', label: 'Un PDF', icon: '📕' }] });
  });
  expect(view.getByText('Cámara')).toBeTruthy();
  expect(view.getByText('📷')).toBeTruthy();
  expect(view.getByText('Photo library')).toBeTruthy();
  expect(view.getByText('icono #ff0000')).toBeTruthy();
  expect(view.getByText('Un PDF')).toBeTruthy();
  await fireEvent.press(view.getByTestId('ex-choose-gallery'));
  await settle();
  await expect(choice).resolves.toBe('gallery');

  let cancelled!: Promise<string | null>;
  await act(async () => {
    cancelled = ExChoose.ask({ options: ['file'] });
  });
  await fireEvent.press(view.getByTestId('ex-choose-cancel'));
  await settle();
  await expect(cancelled).resolves.toBeNull();
});

test('dos diálogos distintos no se presentan a la vez: el segundo espera', async () => {
  const view = await render(
    <>
      <ConfirmHost />
      <UpdateHost />
    </>,
  );
  let answer!: Promise<boolean>;
  await act(async () => {
    answer = ExConfirm.ask({ title: 'Primero' });
  });
  await act(async () => ExUpdate.show({ title: 'Segundo' }));
  expect(view.queryByText('Segundo')).toBeNull();
  await fireEvent.press(view.getByTestId('ex-confirm-ok'));
  await settle();
  await expect(answer).resolves.toBe(true);
  expect(view.getByText('Segundo')).toBeTruthy();
});

test('ocultar uno que esperaba turno no estorba a los siguientes', async () => {
  const view = await render(
    <>
      <ConfirmHost />
      <UpdateHost />
      <ChooseHost />
    </>,
  );
  await act(async () => {
    void ExConfirm.ask({ title: 'Primero' });
  });
  await act(async () => ExUpdate.show({ title: 'Nunca' }));
  await act(async () => ExUpdate.hide());
  await fireEvent.press(view.getByTestId('ex-confirm-ok'));
  await settle();
  await act(async () => {
    void ExChoose.ask({ options: ['camera'] });
  });
  expect(view.getByText('Camera')).toBeTruthy();
  expect(view.queryByText('Nunca')).toBeNull();
});

test('cancelar y confirmar en el mismo instante no ejecuta la acción', async () => {
  const onConfirm = jest.fn();
  let buttons!: { confirm: () => void; cancel: () => void };
  await render(
    <ConfirmHost
      render={(props) => {
        buttons = props;
        return <Text>{props.request.title}</Text>;
      }}
    />,
  );
  let answer!: Promise<boolean>;
  await act(async () => {
    answer = ExConfirm.ask({ title: 'Pagar', onConfirm });
  });
  await act(async () => {
    buttons.cancel();
    buttons.confirm();
  });
  await settle();
  await expect(answer).resolves.toBe(false);
  expect(onConfirm).not.toHaveBeenCalled();
});

test('dos toques en el mismo instante ejecutan la acción una sola vez', async () => {
  const onConfirm = jest.fn(() => Promise.resolve());
  let confirm!: () => void;
  await render(
    <ConfirmHost
      render={(props) => {
        confirm = props.confirm;
        return <Text>{props.request.title}</Text>;
      }}
    />,
  );
  await act(async () => {
    void ExConfirm.ask({ title: 'Pagar', onConfirm });
  });
  await act(async () => {
    confirm();
    confirm();
  });
  await settle();
  expect(onConfirm).toHaveBeenCalledTimes(1);
});

test('comparar versiones', () => {
  expect(isNewerVersion('1.10.0', '1.9.3')).toBe(true);
  expect(isNewerVersion('2.0', '2.0.0')).toBe(false);
  expect(isNewerVersion('v2.0.1', '2.0.0')).toBe(true);
  expect(isNewerVersion('1.0.0-beta', '1.0.0')).toBe(false);
  expect(isNewerVersion('1.0.0', '1.2.0')).toBe(false);
});
