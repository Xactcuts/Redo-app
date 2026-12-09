/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import LeadershipStrategiesScreen, { quadrantOf, sumWeights } from '../src/screens/LeadershipStrategiesScreen';

const navigation = { navigate: jest.fn() } as any;
const route = { key: 'x', name: 'Leadership Strategies' } as any;

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function');
const input = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => n.props.accessibilityLabel === label && typeof n.props.onChangeText === 'function');

async function render() {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    r = ReactTestRenderer.create(<LeadershipStrategiesScreen navigation={navigation} route={route} />);
  });
  return r;
}

test('quadrantOf och sumWeights', () => {
  expect(quadrantOf(true, true)).toBe('do');
  expect(quadrantOf(true, false)).toBe('plan');
  expect(quadrantOf(false, true)).toBe('delegate');
  expect(quadrantOf(false, false)).toBe('drop');
  expect(sumWeights([{ text: 'a', weight: 3 }, { text: 'b', weight: 1 }])).toBe(4);
});

test('guiden om medarbetare som mår dåligt hänvisar vidare', async () => {
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, 'När en medarbetare verkar må dåligt').props.onPress());
  expect(texts(r).some((t) => t.includes('företagshälsovården'))).toBe(true);
  await ReactTestRenderer.act(() => byText(r, 'Hantera stress').props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('Stress Management');
  await ReactTestRenderer.act(() => r.unmount());
});

test('matrisen sorterar uppgifter i rätt ruta', async () => {
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, 'Beslutsverktyg').props.onPress());
  await ReactTestRenderer.act(() => byText(r, 'Viktigt eller bråttom?').props.onPress());

  // Standard: viktigt, inte bråttom → Planera
  await ReactTestRenderer.act(() => input(r, 'Uppgift').props.onChangeText('Strategidag'));
  await ReactTestRenderer.act(() => byLabel(r, 'Lägg till uppgift').props.onPress());
  // Viktigt + bråttom → Gör nu
  await ReactTestRenderer.act(() => byLabel(r, 'Bråttom').props.onPress());
  await ReactTestRenderer.act(() => input(r, 'Uppgift').props.onChangeText('Svara kunden'));
  await ReactTestRenderer.act(() => byLabel(r, 'Lägg till uppgift').props.onPress());

  const inBox = (title: string) =>
    r.root.find((n) => n.props.accessibilityLabel === title && n.props.style !== undefined && typeof n.type !== 'string')
      .findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children);
  expect(inBox('Planera')).toContain('• Strategidag');
  expect(inBox('Gör nu')).toContain('• Svara kunden');
  await ReactTestRenderer.act(() => r.unmount());
});

test('för och emot väger samman med vikter', async () => {
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, 'Beslutsverktyg').props.onPress());
  await ReactTestRenderer.act(() => byText(r, 'För och emot med vikt').props.onPress());

  await ReactTestRenderer.act(() => input(r, 'Ny punkt För').props.onChangeText('Mer utveckling'));
  await ReactTestRenderer.act(() => byLabel(r, 'För vikt 3').props.onPress());
  await ReactTestRenderer.act(() => byLabel(r, 'Lägg till För').props.onPress());

  await ReactTestRenderer.act(() => input(r, 'Ny punkt Emot').props.onChangeText('Längre restid'));
  await ReactTestRenderer.act(() => byLabel(r, 'Emot vikt 1').props.onPress());
  await ReactTestRenderer.act(() => byLabel(r, 'Lägg till Emot').props.onPress());

  expect(texts(r)).toContain('Fördelarna väger tyngre (3 mot 1).');
  await ReactTestRenderer.act(() => r.unmount());
});
