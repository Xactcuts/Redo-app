/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

// Navigationens animationer körs på timers – simulera dem så att inget
// fortsätter att köra efter att testet är klart.
jest.useFakeTimers();

// Appen har inga konton i första versionen (beslut 2026-12-16). Testet av inloggningen slår på flaggan.
let mockAccounts = false;
jest.mock('../src/auth/accounts', () => ({
  get ACCOUNTS_ENABLED() {
    return mockAccounts;
  },
  ACCOUNT_ONLY_ROUTES: ['Mood Tracking'],
  isRouteShown: (route: string) => mockAccounts || route !== 'Mood Tracking',
}));
beforeEach(() => {
  mockAccounts = false;
});

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((node) => typeof node.props.children === 'string').map((node) => node.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0)[0];

test('appen startar på startsidan utan inloggning – med SOS och verktyg öppna för alla', async () => {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });
  const t = texts(renderer);
  expect(t).toContain('SOS');
  expect(t).toContain('⚙️'); // inställningar
  expect(t).toEqual(expect.arrayContaining(['Första hjälpen', 'HLR', 'Stöd för barn och unga']));
  // Första versionen: ingen inloggning och ingen humörincheckning på startsidan.
  expect(t.some((x) => x.startsWith('Logga in'))).toBe(false);
  expect(t).not.toContain('Hur mår du just nu?');
  expect(byText(renderer, 'Logga in eller skapa konto')).toBeUndefined();

  await ReactTestRenderer.act(() => renderer.unmount());
});

test('med konton: "Logga in eller skapa konto" öppnar inloggningen, som går att stänga utan konto', async () => {
  mockAccounts = true;
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });
  await ReactTestRenderer.act(() => byText(renderer, 'Logga in eller skapa konto').props.onPress());
  await ReactTestRenderer.act(() => jest.runOnlyPendingTimers());
  expect(texts(renderer)).toContain('Välkommen tillbaka');
  expect(texts(renderer)).toContain('✕ Fortsätt utan konto');

  await ReactTestRenderer.act(() => renderer.unmount());
});

test('låsta verktyg är märkta på startsidan och öppnar en uppmaning om nivån', async () => {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });
  const t = texts(renderer);
  expect(t).toEqual(expect.arrayContaining(['🔒 Premium']));
  // Krisstöd och SOS är aldrig märkta.
  const sos = renderer.root.findAll((n) => n.props.accessibilityLabel === 'Krisstöd & säkerhetsplan – kräver Premium');
  expect(sos).toHaveLength(0);

  await ReactTestRenderer.act(() => byText(renderer, 'Hållbart ledarskap').props.onPress());
  await ReactTestRenderer.act(() => jest.runOnlyPendingTimers());
  expect(texts(renderer)).toEqual(expect.arrayContaining(['Det här ingår i Premium', 'Se Premium']));

  await ReactTestRenderer.act(() => byText(renderer, 'Se Premium').props.onPress());
  await ReactTestRenderer.act(() => jest.runOnlyPendingTimers());
  expect(texts(renderer)).toContain('Köp kommer snart');

  await ReactTestRenderer.act(() => renderer.unmount());
});

test('panikknappen öppnar andningsövningen som startar direkt, och startsidans grupper finns', async () => {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });
  expect(texts(renderer)).toEqual(
    expect.arrayContaining([
      'TOTALFÖRSVARET BÖRJAR HEMMA',
      'Beredskapsnivå',
      'Andas med mig',
      'Akut hjälp',
      'Må bättre',
      'Relationer',
      'Hem och beredskap',
      'Friluftsliv',
      'Barn och unga',
      'Arbete och ledarskap',
      'Totalförsvaret',
      'Jag är i säkerhet',
      'Brand i hemmet',
      'Hjälp någon annan',
      'Nödkort',
      'Familjens krisplan',
      'Väder och natur',
      'På vägen',
    ]),
  );
  await ReactTestRenderer.act(() => renderer.root.findAll((n) => n.props.accessibilityLabel === 'Panikknapp – andas med mig' && typeof n.props.onPress === 'function')[0].props.onPress());
  await ReactTestRenderer.act(() => jest.runOnlyPendingTimers());
  expect(texts(renderer)).toEqual(expect.arrayContaining(['Andas in', 'Avsluta']));
  await ReactTestRenderer.act(() => renderer.unmount());
});
