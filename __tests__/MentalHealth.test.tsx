/**
 * @format
 */

import React from 'react';
import { Alert, Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import MentalHealthScreen from '../src/screens/MentalHealthScreen';
import EducationalResourcesScreen from '../src/screens/EducationalResourcesScreen';
import { TOPICS } from '../src/data/conditions';
import { ARTICLES } from '../src/data/articles';

const navigation = { navigate: jest.fn(), setOptions: jest.fn() } as any;
const routeFor = (topic?: string) => ({ key: 'x', name: 'Mental Health', params: topic ? { topic } : undefined }) as any;

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0)[0];
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];

async function render(topic?: string) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    r = ReactTestRenderer.create(<MentalHealthScreen navigation={navigation} route={routeFor(topic)} />);
  });
  return r;
}

beforeEach(() => jest.clearAllMocks());

test('alla områden har tecken, verktyg och råd om hjälp – och artiklar som finns', () => {
  for (const t of TOPICS) {
    // Oro för omvärlden har egna avsnitt i stället för tecken.
    expect(t.signs.length + (t.sections?.length ?? 0)).toBeGreaterThan(0);
    expect(t.tools.length).toBeGreaterThan(0);
    expect(t.seekHelp.length).toBeGreaterThan(0);
    if (t.articleId) expect(ARTICLES.some((a) => a.id === t.articleId)).toBe(true);
  }
});

test('översikten visar alla områden, vårdkedjan och akutraden', async () => {
  const r = await render();
  const t = texts(r);
  expect(t).toContain('Akut? Ring 112 · Självmordslinjen 90101');
  for (const topic of TOPICS) expect(t).toContain(topic.title);
  expect(t).toEqual(expect.arrayContaining(['Vårdcentral', 'Internetbehandling', 'Psykiatrisk akutmottagning']));
  await ReactTestRenderer.act(() => byLabel(r, 'Akut hjälp').props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('Crisis Resources');
  await ReactTestRenderer.act(() => r.unmount());
});

test('ett område visar tecken, leder till verktyg och öppnar rätt artikel', async () => {
  const r = await render();
  await ReactTestRenderer.act(() => byLabel(r, 'Nedstämdhet och depression').props.onPress());
  expect(navigation.setOptions).toHaveBeenLastCalledWith({ title: 'Nedstämdhet och depression' });
  expect(texts(r)).toContain('• Ingen lust till sådant du brukade tycka om');

  await ReactTestRenderer.act(() => byText(r, 'Guidad meditation').props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('Self-Help Exercises', { exercise: 'meditation' });

  await ReactTestRenderer.act(() => byText(r, '📖 Läs: Nedstämdhet och depression').props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('Educational Resources', { articleId: 'depression' });

  await ReactTestRenderer.act(() => byText(r, '← Alla områden').props.onPress());
  expect(texts(r)).toContain('Vad kämpar du med?');
  await ReactTestRenderer.act(() => r.unmount());
});

test('självmordstankar öppnas direkt och har ringknappar som frågar först', async () => {
  const alertSpy = jest.spyOn(Alert, 'alert');
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const r = await render('suicidal');
  await ReactTestRenderer.act(() => byLabel(r, 'Ring Självmordslinjen').props.onPress());
  expect(openSpy).not.toHaveBeenCalled();
  alertSpy.mock.calls[0][2]!.find((b) => b.text === 'Ring')!.onPress!();
  expect(openSpy).toHaveBeenCalledWith('tel:90101');
  await ReactTestRenderer.act(() => r.unmount());
});

test('Lär dig mer kan öppnas direkt på en artikel', async () => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    r = ReactTestRenderer.create(
      <EducationalResourcesScreen navigation={navigation} route={{ key: 'e', name: 'Educational Resources', params: { articleId: 'grief' } } as any} />,
    );
  });
  expect(texts(r)).toContain('Sorg');
  expect(texts(r)).toContain('← Alla artiklar');
  await ReactTestRenderer.act(() => r.unmount());
});

test('Oro för omvärlden: egna avsnitt, knappar för 90101 och 112, och länk till att prata med barn', async () => {
  const r = await render('worldWorry');
  const t = texts(r);
  expect(t).toContain('Det här kan hjälpa');
  expect(t).toContain('Oro-tid');
  expect(t).not.toContain('Vanliga tecken');
  expect(t).not.toContain('Fördjupning');
  expect(byLabel(r, 'Ring Självmordslinjen 90101')).toBeTruthy();
  expect(byLabel(r, 'Ring 112 vid akut fara')).toBeTruthy();
  await ReactTestRenderer.act(() => byText(r, 'Prata med barn om kris').props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('Parent Support', { tab: 'talk' });
  await ReactTestRenderer.act(() => r.unmount());
});

test('Utmattning är ett eget ämne och Sorg och förlust leder till barnens sorg', async () => {
  const ex = TOPICS.find((t) => t.id === 'exhaustion')!;
  expect(ex.title).toBe('Utmattning');
  expect(ex.sources.every((s) => s.url.startsWith('https://www.1177.se'))).toBe(true);
  expect(TOPICS.find((t) => t.id === 'stress')!.tools.some((t) => t.route === 'Mental Health')).toBe(true);
  expect(TOPICS.find((t) => t.id === 'grief')!.title).toBe('Sorg och förlust');

  const r = await render('grief');
  expect(texts(r)).toContain('Det finns många sorters förlust');
  await ReactTestRenderer.act(() => byText(r, 'När ett barn sörjer').props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('Parent Support', { tab: 'grief' });
  await ReactTestRenderer.act(() => r.unmount());
});

test('Efter en svår händelse: vanliga reaktioner, när du söker hjälp och länk till psykologisk första hjälp', async () => {
  const cr = TOPICS.find((t) => t.id === 'crisisReactions')!;
  expect(cr.seekHelp[0]).toMatch(/två till fyra veckor/);
  expect(cr.sources.every((s) => s.url.startsWith('https://www.1177.se'))).toBe(true);
  const r = await render('crisisReactions');
  expect(texts(r)).toContain('Det här brukar hjälpa');
  expect(byLabel(r, 'Ring 112 vid akut fara')).toBeTruthy();
  await ReactTestRenderer.act(() => byText(r, 'Psykologisk första hjälp – så stöttar du direkt efteråt').props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('Help Someone', { tab: 'pfa' });
  await ReactTestRenderer.act(() => r.unmount());
});
