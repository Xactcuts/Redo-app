/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import SettingsScreen from '../src/screens/SettingsScreen';
import { APP_VERSION_LABEL } from '../src/appVersion';

// Versionsraden i Inställningar: "· utvecklingsversion" visas bara när nivån får väljas för hand
// (utvecklar- och testbygget). I releasebygget är canOverrideTier() falsk och ordet försvinner.
let mockOverride = true;
jest.mock('../src/access/override', () => ({ canOverrideTier: () => mockOverride }));
jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: null, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn() }),
}));

const navigation = { navigate: jest.fn(), popToTop: jest.fn() } as any;
const route = { key: 's', name: 'Settings' } as any;

async function versionLine() {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<SettingsScreen navigation={navigation} route={route} />);
  });
  const lines = r.root
    .findAll((n) => typeof n.props.children === 'string' && n.props.children.startsWith('Version '))
    .map((n) => n.props.children as string);
  const all = JSON.stringify(r.toJSON());
  await ReactTestRenderer.act(() => r.unmount());
  return { line: lines[0], all };
}

test('test- och utvecklarbygget: versionsraden säger att det är en utvecklingsversion', async () => {
  mockOverride = true;
  const { line } = await versionLine();
  expect(line).toBe(`Version ${APP_VERSION_LABEL} · utvecklingsversion`);
});

test('releasebygget: versionsraden visar bara versionen', async () => {
  mockOverride = false;
  const { line, all } = await versionLine();
  expect(line).toBe(`Version ${APP_VERSION_LABEL}`);
  expect(all).not.toContain('utvecklingsversion');
});
