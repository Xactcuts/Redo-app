/**
 * @format
 */

import React from 'react';
import { Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Clipboard from '@react-native-clipboard/clipboard';
import FeedbackButton from '../src/components/FeedbackButton';
import { APP_BUILD, APP_VERSION, APP_VERSION_LABEL } from '../src/appVersion';
import { DEV_TIER_KEY } from '../src/access/EntitlementContext';
import { DEMO_POSITION_KEY } from '../src/data/demoPosition';
import { FEEDBACK_BUTTON, FEEDBACK_EMAIL, FEEDBACK_SUBJECT, feedbackBody, feedbackMailUrl, platformLabel } from '../src/data/feedback';
import { POLICY, PRIVACY_VERSION } from '../src/data/privacyPolicy';

jest.useFakeTimers();

// Jest körs från projektmappen. Projektet har inga typer för Node, därav require.
const fs = require('fs') as { readFileSync: (file: string, enc: string) => string };

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const button = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0)[0];

async function render() {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<FeedbackButton />);
  });
  return r;
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

test('mejltexten innehåller appversion och plattform men aldrig position eller nivå', async () => {
  // Även när en demoposition och nivån Premium är valda på telefonen.
  await AsyncStorage.setItem(DEMO_POSITION_KEY, 'gimo');
  await AsyncStorage.setItem(DEV_TIER_KEY, 'premium');

  const body = feedbackBody();
  const url = decodeURIComponent(feedbackMailUrl());
  expect(body).toContain(`Appversion: ${APP_VERSION_LABEL}`);
  expect(body).toMatch(/Plattform: (Android|iOS)/);

  for (const text of [body, url]) {
    // Ingen position: inga koordinater, ortnamn eller ord om position.
    expect(text).not.toMatch(/\d+\.\d{3,}/);
    expect(text.toLowerCase()).not.toMatch(/position|\blat\b|\blng\b|longitud|latitud|gimo|sweref/);
    // Ingen nivå.
    expect(text.toLowerCase()).not.toMatch(/nivå|premium|gratis|företag|enterprise|plus/);
  }
});

test('mailto-länken går till kontakt@getredo.app med ämnet "Önskemål till REDO"', () => {
  const url = feedbackMailUrl();
  expect(url.startsWith(`mailto:${FEEDBACK_EMAIL}?subject=`)).toBe(true);
  expect(FEEDBACK_EMAIL).toBe('kontakt@getredo.app');
  const params = new URLSearchParams(url.split('?')[1]);
  expect(params.get('subject')).toBe(FEEDBACK_SUBJECT);
  expect(FEEDBACK_SUBJECT).toBe('Önskemål till REDO');
  expect(params.get('body')).toBe(feedbackBody());
});

test('plattformen skrivs som Android eller iOS', () => {
  expect(platformLabel('android', 34)).toBe('Android 34');
  expect(platformLabel('ios', '18.2')).toBe('iOS 18.2');
  expect(platformLabel('ios', undefined)).toBe('iOS');
});

test('knappen öppnar mejlappen', async () => {
  const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const r = await render();
  expect(texts(r)).toContain(`💡 ${FEEDBACK_BUTTON}`);
  await ReactTestRenderer.act(async () => r.root.findByProps({ accessibilityHint: 'Öppnar din mejlapp' }).props.onPress());
  expect(open).toHaveBeenCalledWith(feedbackMailUrl());
  expect(texts(r)).not.toContain(FEEDBACK_EMAIL);
  await ReactTestRenderer.act(() => r.unmount());
});

test('utan mejlapp visas adressen och den går att kopiera', async () => {
  jest.spyOn(Linking, 'openURL').mockRejectedValue(new Error('No activity found'));
  const r = await render();
  await ReactTestRenderer.act(async () => r.root.findByProps({ accessibilityHint: 'Öppnar din mejlapp' }).props.onPress());
  expect(texts(r)).toEqual(expect.arrayContaining(['Det finns ingen mejlapp på telefonen. Skriv gärna till oss på:', FEEDBACK_EMAIL]));
  await ReactTestRenderer.act(() => button(r, 'Kopiera adressen').props.onPress());
  expect(Clipboard.setString).toHaveBeenCalledWith(FEEDBACK_EMAIL);
  expect(texts(r)).toContain('Adressen är kopierad.');
  await ReactTestRenderer.act(() => r.unmount());
});

test('knappen finns i Inställningar och längst ner på startsidan', () => {
  const settings = fs.readFileSync('src/screens/SettingsScreen.tsx', 'utf8');
  const home = fs.readFileSync('src/screens/HomeScreen.tsx', 'utf8');
  expect(settings).toContain('<FeedbackButton />');
  // Startsidan: sist i listan, direkt före slutet av ScrollView (eller av innehållet som döljs medan man söker).
  expect(home).toMatch(/<FeedbackButton \/>\s*(<\/>\s*\)\}\s*)?<\/ScrollView>/);
  // Inställningar visar samma version som mejlet.
  expect(settings).toContain('APP_VERSION_LABEL');
  expect(settings).not.toContain('Version 0.1');
});

test('APP_VERSION stämmer med versionName och versionCode i build.gradle', () => {
  const gradle = fs.readFileSync('android/app/build.gradle', 'utf8');
  expect(gradle).toContain(`versionName "${APP_VERSION}"`);
  expect(gradle).toMatch(new RegExp(`versionCode ${APP_BUILD}\\b`));
});

test('integritetspolicyn beskriver tipsen och har en ny version', () => {
  const section = POLICY.find((s) => s.title === 'Om du tipsar oss');
  expect(section).toBeDefined();
  const text = section!.body.join(' ');
  expect(text).toContain('skickas mejlet från din egen mejlapp och innehåller bara det du själv skriver, plus appversion och plattform');
  expect(text).toContain('Vi får då också din e-postadress. Vi använder den bara för att svara dig och raderar mejlet när ärendet är klart.');
  expect(PRIVACY_VERSION).toBe('2026-12-13');
});
