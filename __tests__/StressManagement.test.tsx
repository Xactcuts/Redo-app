/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import StressManagementScreen, { STRESS_OPTIONS, STRESS_QUESTIONS, scoreStress } from '../src/screens/StressManagementScreen';

const navigation = { navigate: jest.fn() } as any;
const route = { key: 'x', name: 'Stress Management' } as any;

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function');

async function render() {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    r = ReactTestRenderer.create(<StressManagementScreen navigation={navigation} route={route} />);
  });
  return r;
}

test('scoreStress delar in i låg, mellan och hög', () => {
  expect(scoreStress([0, 0, 1, 1, 1, 2])).toEqual({ score: 5, max: 18, level: 'low' });
  expect(scoreStress([1, 1, 1, 1, 1, 1])).toMatchObject({ score: 6, level: 'medium' });
  expect(scoreStress([2, 2, 2, 2, 2, 2])).toMatchObject({ score: 12, level: 'high' });
});

test('Stresskollen kräver alla svar och visar varsamt resultat med 1177', async () => {
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, 'Stresskollen').props.onPress());
  expect(texts(r)).toContain('Svara på alla frågor');

  for (const q of STRESS_QUESTIONS) {
    await ReactTestRenderer.act(() => byLabel(r, `${q}: ${STRESS_OPTIONS[3]}`).props.onPress());
  }
  await ReactTestRenderer.act(() => byText(r, 'Visa resultat').props.onPress());
  const t = texts(r);
  expect(t).toContain('18 av 18');
  expect(t).toContain('Du har många tecken på stress');
  expect(t).toContain('1177');
  expect(t).toContain('Stresskollen är ett stöd för att reflektera – inte en diagnos.');
  await ReactTestRenderer.act(() => r.unmount());
});

test('Sortera stressen delar upp i det man kan påverka och släppa', async () => {
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, 'Sortera stressen').props.onPress());
  const input = (label: string) => r.root.find((n) => n.props.accessibilityLabel === label && typeof n.props.onChangeText === 'function');

  await ReactTestRenderer.act(() => input('Vad stressar dig?').props.onChangeText('Tentan'));
  await ReactTestRenderer.act(() => byLabel(r, 'Lägg till').props.onPress());
  await ReactTestRenderer.act(() => input('Vad stressar dig?').props.onChangeText('Vädret'));
  await ReactTestRenderer.act(() => byLabel(r, 'Lägg till').props.onPress());

  await ReactTestRenderer.act(() => byLabel(r, 'Tentan: Kan påverka').props.onPress());
  await ReactTestRenderer.act(() => input('Första steg för Tentan').props.onChangeText('Läsa kapitel 1'));
  await ReactTestRenderer.act(() => byLabel(r, 'Vädret: Kan inte påverka').props.onPress());

  const t = texts(r);
  expect(t).toContain('• Tentan → Läsa kapitel 1');
  expect(t).toContain('• Vädret');
  await ReactTestRenderer.act(() => r.unmount());
});

test('genvägar till befintliga övningar och guider', async () => {
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, 'Muskelavslappning').props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('Self-Help Exercises', { exercise: 'muscle' });

  await ReactTestRenderer.act(() => byText(r, 'Guider').props.onPress());
  await ReactTestRenderer.act(() => byText(r, 'Sömn').props.onPress());
  expect(texts(r).some((x) => x.startsWith('Försök gå och lägga dig'))).toBe(true);
  await ReactTestRenderer.act(() => r.unmount());
});
