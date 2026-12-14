import React, { useEffect, useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { StackScreenProps } from '@react-navigation/stack';
import { callHelpline } from '../components/HelplineList';
import { useAuth } from '../auth/AuthContext';
import { BODY_GUIDES, CHECKLISTS, FIRST_AID_VIDEOS, GUIDES, QUIZ, type Checklist, type Guide } from '../data/firstAid';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, radius, spacing, fonts } from '../theme';
import { useStyles } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'First Aid'>;
type Tab = 'guides' | 'body' | 'videos' | 'exercises' | 'checklists';

const TABS: [Tab, string][] = [
  ['guides', 'Guider'],
  ['body', 'Kroppen'],
  ['videos', 'Videor'],
  ['exercises', 'Övningar'],
  ['checklists', 'Listor'],
];

export default function FirstAidScreen({ navigation, route }: Props) {
  const styles = useStyles(makeStyles);
  // `guide` (t.ex. från sökningen) öppnar en viss guide i rätt flik.
  const guide = route.params?.guide;
  const guideIndex = guide ? GUIDES.findIndex((g) => g.title === guide) : -1;
  const bodyIndex = guide ? BODY_GUIDES.findIndex((g) => g.title === guide) : -1;
  const [tab, setTab] = useState<Tab>(route.params?.tab ?? (bodyIndex >= 0 ? 'body' : 'guides'));
  const scroll = useRef<ScrollViewInstance>(null);
  const scrollTo = (y: number) => scroll.current?.scrollTo({ y: Math.max(0, y - spacing.md), animated: false });

  return (
    <ScrollView ref={scroll} style={styles.screen} contentContainerStyle={styles.scroll}>
      <Pressable
        onPress={() => callHelpline({ title: '112', text: '', tel: '112' })}
        style={({ pressed }) => [styles.urgent, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Ring 112 vid akut fara"
      >
        <Text style={styles.urgentText}>Akut fara? Ring 112 först</Text>
        <Text style={styles.urgentSub}>Larmoperatören hjälper dig steg för steg</Text>
      </Pressable>

      <View style={styles.tabs} accessibilityRole="tablist">
        {TABS.map(([key, label]) => (
          <Pressable
            key={key}
            onPress={() => setTab(key)}
            style={[styles.tab, tab === key && styles.tabOn]}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === key }}
          >
            <Text style={[styles.tabText, tab === key && styles.tabTextOn]}>{label}</Text>
          </Pressable>
        ))}
      </View>

      {tab === 'guides' && (
        <Guides
          guides={GUIDES}
          onCpr={() => navigation.navigate('CPR')}
          onHelpSomeone={() => navigation.navigate('Help Someone')}
          initialOpen={guideIndex >= 0 ? guideIndex : 0}
          onFocusLayout={guideIndex >= 0 ? scrollTo : undefined}
        />
      )}
      {tab === 'body' && (
        <>
          <Text style={styles.intro}>Akuta sjukdomsfall och skador. Vid fara för liv: ring 112 först – larmoperatören hjälper dig.</Text>
          <Guides
            guides={BODY_GUIDES}
            onCpr={() => navigation.navigate('CPR')}
            initialOpen={bodyIndex >= 0 ? bodyIndex : null}
            onFocusLayout={bodyIndex >= 0 ? scrollTo : undefined}
          />
        </>
      )}
      {tab === 'videos' && <Videos />}
      {tab === 'exercises' && <QuizView />}
      {tab === 'checklists' && <Checklists onOpenPlan={() => navigation.navigate('Vulnerability', { tab: 'plan' })} />}

      <Pressable onPress={() => navigation.navigate('CPR')} style={({ pressed }) => [styles.card, styles.head, pressed && styles.pressed]} accessibilityRole="button">
        <Text style={styles.emoji}>❤️</Text>
        <View style={styles.flex}>
          <Text style={styles.cardTitle}>Öva HLR</Text>
          <Text style={styles.cardText}>Takthållare, guider och kunskapstest</Text>
        </View>
        <Text style={styles.chevron}>›</Text>
      </Pressable>

      <Text style={styles.footer}>
        Informationen ersätter inte en kurs i första hjälpen. Gå gärna en kurs i HLR och första hjälpen till psykisk hälsa.
      </Text>
    </ScrollView>
  );
}

function Guides({
  guides,
  onCpr,
  onHelpSomeone,
  initialOpen = 0,
  onFocusLayout,
}: {
  guides: Guide[];
  onCpr: () => void;
  onHelpSomeone?: () => void;
  initialOpen?: number | null;
  /** Anropas en gång med var den först öppnade guiden ligger, så att skärmen kan rulla dit. */
  onFocusLayout?: (y: number) => void;
}) {
  const styles = useStyles(makeStyles);
  const [open, setOpen] = useState<number | null>(initialOpen);
  const scrolled = useRef(false);
  return (
    <>
      {guides.map((g, i) => {
        const isOpen = open === i;
        return (
          <View
            key={g.title}
            style={[styles.card, g.urgent && styles.cardUrgent]}
            onLayout={
              onFocusLayout && i === initialOpen
                ? (ev) => {
                    if (scrolled.current) return;
                    scrolled.current = true;
                    onFocusLayout(ev.nativeEvent.layout.y);
                  }
                : undefined
            }
          >
            <Pressable onPress={() => setOpen(isOpen ? null : i)} style={styles.head} accessibilityRole="button" accessibilityState={{ expanded: isOpen }}>
              <Text style={styles.emoji}>{g.emoji}</Text>
              <Text style={[styles.cardTitle, styles.flex]}>{g.title}</Text>
              <Text style={styles.chevron}>{isOpen ? '−' : '+'}</Text>
            </Pressable>
            {isOpen && (
              <>
                {g.steps.map((s, k) => (
                  <View key={s} style={styles.step}>
                    <View style={styles.stepNo}>
                      <Text style={styles.stepNoText}>{String(k + 1)}</Text>
                    </View>
                    <Text style={styles.stepText}>{s}</Text>
                  </View>
                ))}
                {(g.calls?.length || g.openCpr) && (
                  <View style={styles.guideActions}>
                    {g.calls?.map((c) => (
                      <Pressable
                        key={c.tel}
                        onPress={() => callHelpline({ title: c.title, text: '', tel: c.tel })}
                        style={({ pressed }) => [styles.callBtn, c.tel === '112' && styles.callBtnUrgent, pressed && styles.pressed]}
                        accessibilityRole="button"
                        accessibilityLabel={`Ring ${c.title}`}
                      >
                        <Text style={[styles.callBtnText, c.tel === '112' && styles.callBtnTextUrgent]}>{`📞 ${c.title}`}</Text>
                      </Pressable>
                    ))}
                    {g.openCpr && (
                      <Pressable onPress={onCpr} style={({ pressed }) => [styles.callBtn, pressed && styles.pressed]} accessibilityRole="button">
                        <Text style={styles.callBtnText}>❤️ HLR i appen</Text>
                      </Pressable>
                    )}
                  </View>
                )}
                {g.helpOthers && onHelpSomeone && (
                  <Pressable onPress={onHelpSomeone} style={({ pressed }) => [styles.callBtn, styles.helpLink, pressed && styles.pressed]} accessibilityRole="button">
                    <Text style={styles.callBtnText}>🤝 Mer om hur du hjälper någon annan</Text>
                  </Pressable>
                )}
                {g.source && <Text style={styles.source}>{`Källa: ${g.source}`}</Text>}
              </>
            )}
          </View>
        );
      })}
    </>
  );
}

function Videos() {
  const styles = useStyles(makeStyles);
  return (
    <>
      <Text style={styles.intro}>Filmer och instruktioner från källor du kan lita på. Länkarna öppnas i webbläsaren.</Text>
      {FIRST_AID_VIDEOS.map((v) => (
        <Pressable
          key={v.title}
          onPress={() => Linking.openURL(v.url)}
          style={({ pressed }) => [styles.card, styles.head, pressed && styles.pressed]}
          accessibilityRole="link"
          accessibilityLabel={`Öppna ${v.title}`}
        >
          <Text style={styles.emoji}>▶️</Text>
          <View style={styles.flex}>
            <Text style={styles.cardTitle}>{v.title}</Text>
            <Text style={styles.meta}>{v.source}</Text>
            <Text style={styles.cardText}>{v.text}</Text>
          </View>
          <Text style={styles.chevron}>↗</Text>
        </Pressable>
      ))}
    </>
  );
}

function QuizView() {
  const styles = useStyles(makeStyles);
  const [i, setI] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  if (i >= QUIZ.length) {
    return (
      <View style={styles.card}>
        <Text style={styles.big}>🎓</Text>
        <Text style={[styles.cardTitle, styles.center]}>{`Du valde det bästa svaret ${score} av ${QUIZ.length} gånger`}</Text>
        <Text style={[styles.cardText, styles.center]}>
          Det viktigaste är att våga agera: fråga, lyssna, stanna kvar och ring 112 när det är akut.
        </Text>
        <Pressable onPress={() => { setI(0); setChoice(null); setScore(0); }} style={({ pressed }) => [styles.button, pressed && styles.pressed]} accessibilityRole="button">
          <Text style={styles.buttonText}>Gör om övningen</Text>
        </Pressable>
      </View>
    );
  }

  const q = QUIZ[i];
  const picked = choice !== null ? q.options[choice] : null;

  return (
    <View style={styles.card}>
      <Text style={styles.meta}>{`Situation ${i + 1} av ${QUIZ.length}`}</Text>
      <Text style={styles.situation}>{q.situation}</Text>
      <Text style={styles.question}>Vad gör du?</Text>
      {q.options.map((o, k) => {
        const chosen = choice === k;
        const reveal = choice !== null;
        return (
          <Pressable
            key={o.text}
            onPress={() => {
              if (choice !== null) return;
              setChoice(k);
              if (o.best) setScore((s) => s + 1);
            }}
            style={[styles.option, reveal && o.best && styles.optionBest, chosen && !o.best && styles.optionWrong]}
            accessibilityRole="radio"
            accessibilityState={{ selected: chosen, disabled: reveal && !chosen }}
            accessibilityLabel={o.text}
          >
            <Text style={styles.optionText}>{`${reveal && o.best ? '✓ ' : ''}${o.text}`}</Text>
          </Pressable>
        );
      })}
      {picked && (
        <>
          <Text style={[styles.why, picked.best ? styles.whyGood : styles.whyBad]}>{picked.why}</Text>
          {!picked.best && <Text style={styles.cardText}>{`Bästa svaret: ${q.options.find((o) => o.best)!.why}`}</Text>}
          <Pressable onPress={() => { setI(i + 1); setChoice(null); }} style={({ pressed }) => [styles.button, pressed && styles.pressed]} accessibilityRole="button">
            <Text style={styles.buttonText}>{i === QUIZ.length - 1 ? 'Se resultat' : 'Nästa situation'}</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

function Checklists({ onOpenPlan }: { onOpenPlan: () => void }) {
  return (
    <>
      {CHECKLISTS.map((c) => (
        <ChecklistCard key={c.id} list={c} onOpenPlan={onOpenPlan} />
      ))}
    </>
  );
}

function ChecklistCard({ list, onOpenPlan }: { list: Checklist; onOpenPlan: () => void }) {
  const styles = useStyles(makeStyles);
  const { user } = useAuth();
  const [done, setDone] = useState<number[]>([]);
  const key = user ? `firstAidChecklist:${list.id}:${user.uid}` : null;

  // "Var förberedd" sparas på telefonen; de akuta listorna börjar alltid tomma.
  useEffect(() => {
    if (!list.persist || !key) return;
    AsyncStorage.getItem(key)
      .then((raw) => raw && setDone(JSON.parse(raw)))
      .catch(() => {});
  }, [key, list.persist]);

  const toggle = (k: number) => {
    setDone((d) => {
      const next = d.includes(k) ? d.filter((x) => x !== k) : [...d, k];
      if (list.persist && key) AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => {});
      return next;
    });
  };

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Text style={[styles.cardTitle, styles.flex]}>{list.title}</Text>
        <Text style={styles.progress}>{`${done.length}/${list.items.length}`}</Text>
      </View>
      {list.items.map((item, k) => {
        const on = done.includes(k);
        return (
          <Pressable key={item} onPress={() => toggle(k)} style={styles.check} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={item}>
            <View style={[styles.box, on && styles.boxOn]}>{on && <Text style={styles.tick}>✓</Text>}</View>
            <Text style={[styles.checkText, on && styles.checkDone]}>{item}</Text>
          </Pressable>
        );
      })}
      {list.id === 'prepare' && (
        <Pressable onPress={onOpenPlan} style={styles.linkRow} accessibilityRole="button">
          <Text style={styles.linkText}>Öppna min säkerhetsplan ›</Text>
        </Pressable>
      )}
      {done.length > 0 && (
        <Pressable onPress={() => { setDone([]); if (list.persist && key) AsyncStorage.removeItem(key).catch(() => {}); }} style={styles.linkRow} accessibilityRole="button">
          <Text style={styles.resetText}>Börja om</Text>
        </Pressable>
      )}
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  urgent: { backgroundColor: colors.danger, borderRadius: radius.lg, padding: spacing.md, alignItems: 'center', marginBottom: spacing.md },
  urgentText: { color: colors.onDanger, fontSize: 18, fontWeight: '800' },
  urgentSub: { color: colors.onDanger, fontSize: 13, marginTop: 2 },
  tabs: { flexDirection: 'row', backgroundColor: colors.primarySoft, borderRadius: 999, padding: 4, marginBottom: spacing.md },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 999, alignItems: 'center' },
  tabOn: { backgroundColor: colors.surface },
  tabText: { color: colors.primary, fontSize: 12, fontFamily: fonts.label, textTransform: 'uppercase', letterSpacing: 0.6 },
  tabTextOn: { color: colors.text },
  intro: { fontSize: 15, color: colors.muted, lineHeight: 22, marginBottom: spacing.md },
  guideActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.md },
  callBtn: { borderRadius: 999, borderWidth: 1, borderColor: colors.primary, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: colors.surface },
  callBtnUrgent: { backgroundColor: colors.danger, borderColor: colors.danger },
  callBtnText: { color: colors.primary, fontWeight: '700', fontSize: 14 },
  callBtnTextUrgent: { color: colors.onDanger },
  helpLink: { alignSelf: 'flex-start', marginTop: spacing.sm },
  source: { fontSize: 12, color: colors.muted, marginTop: spacing.sm },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.dangerLine },
  cardUrgent: { borderLeftWidth: 4, borderLeftColor: colors.danger },
  head: { flexDirection: 'row', alignItems: 'center' },
  emoji: { fontSize: 24, width: 40 },
  cardTitle: { fontSize: 18, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
  cardText: { fontSize: 14, color: colors.muted, marginTop: 6, lineHeight: 20 },
  meta: { fontSize: 12, color: colors.primary, fontWeight: '700', marginTop: 2 },
  chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
  step: { flexDirection: 'row', alignItems: 'flex-start', marginTop: spacing.md },
  stepNo: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md, marginTop: 1 },
  stepNoText: { color: colors.primary, fontWeight: '800', fontSize: 13 },
  stepText: { flex: 1, fontSize: 15, color: colors.text, lineHeight: 22 },
  pressed: { opacity: 0.7 },
  big: { fontSize: 48, textAlign: 'center', marginBottom: spacing.sm },
  situation: { fontSize: 17, color: colors.text, lineHeight: 25, marginTop: spacing.sm, backgroundColor: colors.background, borderRadius: radius.md, padding: spacing.md },
  question: { fontSize: 16, fontWeight: '800', color: colors.text, marginTop: spacing.lg, marginBottom: spacing.sm },
  option: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 14, marginBottom: spacing.sm, backgroundColor: colors.surface },
  optionBest: { borderColor: colors.success, backgroundColor: colors.successSoft },
  optionWrong: { borderColor: colors.danger, backgroundColor: colors.dangerSoft },
  optionText: { fontSize: 15, color: colors.text, lineHeight: 21 },
  why: { fontSize: 15, lineHeight: 22, borderRadius: radius.sm, padding: 12, marginTop: spacing.sm, fontWeight: '600' },
  whyGood: { color: colors.success, backgroundColor: colors.successSoft },
  whyBad: { color: colors.dangerText, backgroundColor: colors.dangerSoft },
  button: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 15, alignItems: 'center', marginTop: spacing.md },
  buttonText: { color: colors.onPrimary, fontSize: 16, fontWeight: '700' },
  progress: { fontSize: 13, fontWeight: '800', color: colors.primary, backgroundColor: colors.primarySoft, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: 'hidden' },
  check: { flexDirection: 'row', alignItems: 'center', paddingVertical: 9 },
  box: { width: 24, height: 24, borderRadius: 7, borderWidth: 2, borderColor: colors.primary, marginRight: spacing.md, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: colors.primary },
  tick: { color: colors.onPrimary, fontWeight: '800', fontSize: 14 },
  checkText: { flex: 1, fontSize: 15, color: colors.text, lineHeight: 21 },
  checkDone: { color: colors.muted, textDecorationLine: 'line-through' },
  linkRow: { paddingTop: spacing.sm },
  linkText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
  resetText: { color: colors.muted, fontSize: 14 },
  footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.md, lineHeight: 18 },
});
