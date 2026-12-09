/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import EmotionExercisesScreen from '../src/screens/EmotionExercisesScreen';
import { buildFeelingSentence } from '../src/data/feelings';

const navigation = { navigate: jest.fn() } as any;
const route = { key: 'x', name: 'Emotion Exercises' } as any;

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];

async function render() {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    r = ReactTestRenderer.create(<EmotionExercisesScreen navigation={navigation} route={route} />);
  });
  return r;
}

beforeEach(() => jest.clearAllMocks());

describe('buildFeelingSentence', () => {
  test('hel mening med flera behov', () => {
    expect(buildFeelingSentence('sad', 'ingen vill leka med mig.', ['få en kram', 'prata med någon', 'leka'])).toBe(
      'Jag känner mig ledsen när ingen vill leka med mig. Jag skulle vilja få en kram, prata med någon och leka.',
    );
  });
  test('bara känsla, och ingenting utan känsla', () => {
    expect(buildFeelingSentence('angry', '', [])).toBe('Jag känner mig arg.');
    expect(buildFeelingSentence(null, 'x', ['vila'])).toBe('');
  });
});

test('känslokartan: välj känsla, kropp och storlek – stor jobbig känsla föreslår lugnande', async () => {
  const r = await render();
  await ReactTestRenderer.act(() => byLabel(r, 'Arg').props.onPress());
  expect(texts(r)).toContain('Du känner dig arg');

  await ReactTestRenderer.act(() => byLabel(r, 'Händerna').props.onPress());
  await ReactTestRenderer.act(() => byLabel(r, 'Känslan är jättestor').props.onPress());
  expect(texts(r)).toContain('Jag känner mig arg. Det känns i händerna. Känslan är jättestor 🌋');

  await ReactTestRenderer.act(() => byText(r, 'Hjälp mig att lugna känslan').props.onPress());
  expect(texts(r)).toContain('Ballongandning');
  await ReactTestRenderer.act(() => r.unmount());
});

test('känslodetektiven ger snäll återkoppling och går vidare', async () => {
  const r = await render();
  expect(texts(r)).toContain('Berättelse 1 av 5');
  const detectiveOption = (label: string) =>
    r.root.findAll((n) => n.props.accessibilityLabel === label && n.props.accessibilityRole === 'radio' && typeof n.props.onPress === 'function')[0];

  await ReactTestRenderer.act(() => detectiveOption('Glad').props.onPress());
  expect(texts(r).some((t) => t.startsWith('Det kan man också känna'))).toBe(true);
  await ReactTestRenderer.act(() => detectiveOption('Ledsen').props.onPress());
  expect(texts(r).some((t) => t.startsWith('Ja! Man kan känna sig ledsen'))).toBe(true);

  await ReactTestRenderer.act(() => byText(r, 'Nästa berättelse').props.onPress());
  expect(texts(r)).toContain('Berättelse 2 av 5');
  await ReactTestRenderer.act(() => r.unmount());
});

test('Säga & visa bygger meningen, och länken till BRIS-stöd fungerar', async () => {
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, '🗣️ Säga & visa').props.onPress());
  await ReactTestRenderer.act(() => byLabel(r, 'Jag känner mig orolig').props.onPress());
  await ReactTestRenderer.act(() => byLabel(r, 'få en kram').props.onPress());
  expect(texts(r)).toContain('Jag känner mig orolig. Jag skulle vilja få en kram.');

  await ReactTestRenderer.act(() => byText(r, 'Är en känsla för stor att bära själv?').props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('Child Support');
  await ReactTestRenderer.act(() => r.unmount());
});
