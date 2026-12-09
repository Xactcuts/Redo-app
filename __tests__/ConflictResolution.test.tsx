/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import ConflictResolutionScreen, { buildIMessage } from '../src/screens/ConflictResolutionScreen';

const navigation = { navigate: jest.fn() } as any;
const route = { key: 'x', name: 'Conflict Resolution' } as any;

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0);

async function render() {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    r = ReactTestRenderer.create(<ConflictResolutionScreen navigation={navigation} route={route} />);
  });
  return r;
}

describe('buildIMessage', () => {
  test('bygger ett helt jag-budskap', () => {
    expect(
      buildIMessage({
        event: 'du kom hem en timme senare än vi sagt',
        feeling: 'orolig',
        need: 'kunna lita på det vi bestämmer',
        request: 'skicka ett sms om du blir sen.',
      }),
    ).toBe(
      'När du kom hem en timme senare än vi sagt känner jag mig orolig eftersom jag behöver kunna lita på det vi bestämmer. Skulle du kunna skicka ett sms om du blir sen?',
    );
  });

  test('fungerar med bara några fält ifyllda', () => {
    expect(buildIMessage({ event: '', feeling: 'ledsen', need: '', request: '' })).toBe('Jag känner mig ledsen.');
    expect(buildIMessage({ event: '', feeling: '', need: '', request: 'lyssna klart' })).toBe('Skulle du kunna lyssna klart?');
    expect(buildIMessage({ event: '', feeling: '', need: '', request: '' })).toBe('');
  });
});

test('guider går att fälla ut och stöd vid våld visas alltid', async () => {
  const r = await render();
  expect(texts(r)).toEqual(expect.arrayContaining(['Lugna ner dig först', 'Kvinnofridslinjen', 'Brottsofferjouren']));
  await ReactTestRenderer.act(() => byText(r, 'Jag-budskap i stället för du-anklagelser').props.onPress());
  expect(texts(r).some((t) => t.startsWith('Mall: "När'))).toBe(true);
  await ReactTestRenderer.act(() => r.unmount());
});

test('övningen "Förbered ett svårt samtal" visar jag-budskapet medan man skriver', async () => {
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, 'Övningar').props.onPress());
  await ReactTestRenderer.act(() => byText(r, 'Förbered ett svårt samtal').props.onPress());

  const input = (label: string) => r.root.find((n) => n.props.accessibilityLabel === label && typeof n.props.onChangeText === 'function');
  await ReactTestRenderer.act(() => input('2. Vad kände du?').props.onChangeText('sårad'));
  await ReactTestRenderer.act(() => input('4. Vad vill du be om?').props.onChangeText('höra av dig'));
  expect(texts(r)).toContain('Jag känner mig sårad. Skulle du kunna höra av dig?');

  await ReactTestRenderer.act(() => byText(r, '← Alla övningar').props.onPress());
  await ReactTestRenderer.act(() => byText(r, 'Ta en paus').props.onPress());
  expect(texts(r)).toContain('Känn efter');
  await ReactTestRenderer.act(() => r.unmount());
});
