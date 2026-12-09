/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import Svg, { Path } from 'react-native-svg';
import RedoLogo, { APP_NAME, RedoMark, TAGLINE } from '../src/components/RedoLogo';
import { brand, contrast } from '../src/theme';

test('skölden: size är höjden och bredden följer viewBox 128×148', async () => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<RedoMark size={148} />);
  });
  const svg = r.root.findByType(Svg);
  expect(svg.props.height).toBe(148);
  expect(svg.props.width).toBe(128);
  expect(svg.props.viewBox).toBe('0 0 128 148');
  expect(r.root.findAllByType(Path).map((p) => p.props.fill)).toEqual([brand.shield, brand.letter]);
  await ReactTestRenderer.act(() => r.unmount());
});

test('logotypen har samma tillgänglighetsetikett som förut', async () => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<RedoLogo />);
  });
  expect(r.root.findAll((n) => n.props.accessibilityLabel === `${APP_NAME}. ${TAGLINE}`).length).toBeGreaterThan(0);
  await ReactTestRenderer.act(() => r.unmount());
});

// R:et är en grafisk del av logotypen, inte brödtext: WCAG 1.4.11 kräver 3:1 för grafik (4,08:1 i dag).
test('det gula R:et syns tydligt mot skölden', () => {
  expect(brand).toEqual({ shield: '#0E5E66', letter: '#F2B544' });
  expect(contrast(brand.letter, brand.shield)).toBeGreaterThanOrEqual(3);
});
