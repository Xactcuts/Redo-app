/**
 * @format
 */

import React from 'react';
import { Alert, Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import ScamsScreen from '../src/screens/ScamsScreen';
import { GOLDEN_RULES, IF_SCAMMED, SCAM_LINKS, SCAM_TYPES } from '../src/data/scams';
import { MODULE_TIER } from '../src/access/tiers';
import { TOOL_GROUPS } from '../src/screens/HomeScreen';

jest.useFakeTimers();

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.type === 'string' && typeof n.props.children === 'string').map((n) => n.props.children as string);

test('Premium (beslut 2026-12-15), i Hem och beredskap, och länkarna går till https', () => {
  expect(MODULE_TIER.Scams).toBe('premium');
  expect(TOOL_GROUPS.find((g) => g.title === 'Hem och beredskap')!.tools.map((t) => t.route)).toContain('Scams');
  for (const l of SCAM_LINKS) expect(l.url.startsWith('https://')).toBe(true);
  expect(SCAM_TYPES.map((s) => s.id)).toEqual(['phone', 'sms', 'bankid', 'romance']);
  expect(GOLDEN_RULES[0]).toMatch(/BankID/);
  expect(IF_SCAMMED.join(' ')).toMatch(/114 14/);
});

test('skärmen visar reglerna och typerna, ringer 114 14 efter en fråga och länkar till Källkritik', async () => {
  const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const navigate = jest.fn();
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<ScamsScreen {...({ navigation: { navigate } } as unknown as React.ComponentProps<typeof ScamsScreen>)} />);
  });
  const t = texts(r);
  for (const rule of GOLDEN_RULES) expect(t).toContain(rule);
  for (const s of SCAM_TYPES) expect(t).toContain(`${s.emoji} ${s.title}`);

  const call = r.root.findAll((n) => n.props.accessibilityLabel === 'Ring Polisen på 114 14 och polisanmäl' && typeof n.props.onPress === 'function')[0];
  await ReactTestRenderer.act(async () => call.props.onPress());
  expect(alertSpy).toHaveBeenCalledWith('Ringa Polisen, 114 14?', expect.any(String), expect.any(Array));
  const ring = (alertSpy.mock.calls[0][2] as { text: string; onPress?: () => void }[]).find((b) => b.text === 'Ring')!;
  ring.onPress!();
  expect(openSpy).toHaveBeenCalledWith('tel:11414');

  const source = r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === 'Källkritik').length > 0);
  await ReactTestRenderer.act(async () => source.props.onPress());
  expect(navigate).toHaveBeenCalledWith('Source Criticism');
});
