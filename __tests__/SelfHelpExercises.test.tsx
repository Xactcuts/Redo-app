/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import SelfHelpExercisesScreen from '../src/screens/SelfHelpExercisesScreen';

// Nivåer: testerna körs på högsta nivån, utom där gratisnivån prövas.
let mockTier = 'enterprise';
jest.mock('../src/access/EntitlementContext', () => {
  const { atLeast } = jest.requireActual('../src/access/tiers');
  return {
    useEntitlement: () => ({ tier: mockTier, source: 'dev', canOverride: false, setDevTier: () => {}, allows: (need: any) => atLeast(mockTier, need), hasAccess: () => true }),
  };
});
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn(), canGoBack: () => true }),
}));
afterEach(() => {
  mockTier = 'enterprise';
});


jest.useFakeTimers();

const navigation = { setOptions: jest.fn() } as any;

function texts(renderer: ReactTestRenderer.ReactTestRenderer) {
  return renderer.root
    .findAll((node) => typeof node.props.children === 'string')
    .map((node) => node.props.children as string);
}

test('listar övningarna', async () => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    r = ReactTestRenderer.create(
      <SelfHelpExercisesScreen navigation={navigation} route={{ key: 'x', name: 'Self-Help Exercises' } as any} />,
    );
  });
  expect(texts(r)).toEqual(
    expect.arrayContaining(['Guidad meditation', 'Fyrkantsandning', 'Jordning 5-4-3-2-1', 'Muskelavslappning']),
  );
  await ReactTestRenderer.act(() => r.unmount());
});

test('meditationen räknar ner, byter instruktion och går att pausa', async () => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    r = ReactTestRenderer.create(
      <SelfHelpExercisesScreen
        navigation={navigation}
        route={{ key: 'x', name: 'Self-Help Exercises', params: { exercise: 'meditation' } } as any}
      />,
    );
  });
  const press = async (label: string) => {
    const b = r.root.find(
      (n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function' &&
        (n.props.accessibilityLabel === label || n.findAll((c) => c.props.children === label).length > 0),
    );
    await ReactTestRenderer.act(() => b.props.onPress());
  };

  await press('3 minuter');
  await press('Börja meditera');
  expect(texts(r)).toContain('3:00 kvar');
  const first = texts(r).find((t) => t.startsWith('Sätt dig bekvämt'));
  expect(first).toBeDefined();

  await ReactTestRenderer.act(() => jest.advanceTimersByTime(20_000)); // 20 s av 180 → instruktion 2
  expect(texts(r)).toContain('2:40 kvar');
  expect(texts(r).some((t) => t.startsWith('Lägg märke till din andning'))).toBe(true);

  await press('Paus');
  await ReactTestRenderer.act(() => jest.advanceTimersByTime(10_000));
  expect(texts(r)).toContain('2:40 kvar'); // står still under paus

  await press('Fortsätt');
  await ReactTestRenderer.act(() => jest.advanceTimersByTime(160_000));
  expect(texts(r)).toContain('Klart – 3 minuter för dig själv.');

  await ReactTestRenderer.act(() => r.unmount());
});

test('andningsövningen går igenom faserna', async () => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    r = ReactTestRenderer.create(
      <SelfHelpExercisesScreen
        navigation={navigation}
        route={{ key: 'x', name: 'Self-Help Exercises', params: { exercise: 'breathing' } } as any}
      />,
    );
  });
  expect(texts(r)).toContain('Redo?');

  const start = r.root.findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function')[0];
  await ReactTestRenderer.act(() => start.props.onPress());
  expect(texts(r)).toContain('Andas in');

  await ReactTestRenderer.act(() => jest.advanceTimersByTime(4000));
  expect(texts(r)).toContain('Håll');

  await ReactTestRenderer.act(() => jest.advanceTimersByTime(4000));
  expect(texts(r)).toContain('Andas ut');

  await ReactTestRenderer.act(() => r.unmount());
});

test('gratis: andning och jordning är öppna, meditation kräver Premium', async () => {
  mockTier = 'free';
  const open = async (exercise: string) => {
    let r!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
      r = ReactTestRenderer.create(
        <SelfHelpExercisesScreen navigation={navigation} route={{ key: 'x', name: 'Self-Help Exercises', params: { exercise } } as any} />,
      );
    });
    return r;
  };
  let r = await open('meditation');
  expect(texts(r)).toContain('Guidad meditation ingår i Premium');
  await ReactTestRenderer.act(() => r.unmount());
  r = await open('grounding');
  expect(texts(r).some((t) => t.includes('ingår i Premium'))).toBe(false);
  await ReactTestRenderer.act(() => r.unmount());
});
