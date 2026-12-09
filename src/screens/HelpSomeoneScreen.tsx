import React, { useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import HelplineList, { callHelpline } from '../components/HelplineList';
import {
  HELP_LINES,
  HELP_SOURCES,
  PFA_INTRO,
  PFA_SOURCES,
  PFA_STEPS,
  SELF_CARE,
  SIGNS,
  STEPS,
} from '../data/helpSomeone';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, radius, spacing, fonts } from '../theme';
import { useStyles } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Help Someone'>;

type Tab = 'suicide' | 'pfa';

/** Hjälp någon annan – alltid gratis (ALWAYS_FREE). Två delar: tankar på självmord och psykologisk första hjälp (#48). */
export default function HelpSomeoneScreen({ navigation, route }: Props) {
  const styles = useStyles(makeStyles);
  const [open, setOpen] = useState<number | null>(0);
  const [tab, setTab] = useState<Tab>(route.params?.tab ?? 'suicide');

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <Pressable
        onPress={() => callHelpline({ title: '112', text: '', tel: '112' })}
        style={({ pressed }) => [styles.urgent, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Ring 112 vid akut fara"
      >
        <Text style={styles.urgentText}>Är någon i akut fara? Ring 112</Text>
        <Text style={styles.urgentSub}>Lämna inte personen ensam</Text>
      </Pressable>

      <View style={styles.tabs} accessibilityRole="tablist">
        {(
          [
            ['suicide', 'Tankar på självmord'],
            ['pfa', 'Efter en svår händelse'],
          ] as const
        ).map(([key, label]) => (
          <Pressable
            key={key}
            onPress={() => setTab(key)}
            style={[styles.tab, tab === key && styles.tabOn]}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === key }}
          >
            <Text style={[styles.tabText, tab === key && styles.tabTextOn]}>
              {label}
            </Text>
          </Pressable>
        ))}
      </View>

      {tab === 'pfa' && (
        <>
          <View style={[styles.card, styles.hero]}>
            <Text style={styles.heroTitle}>Psykologisk första hjälp</Text>
            <Text style={styles.heroText}>{PFA_INTRO}</Text>
          </View>
          {PFA_STEPS.map((s, i) => (
            <View key={s.title} style={styles.card}>
              <View style={styles.head}>
                <View style={styles.stepNo}>
                  <Text style={styles.stepNoText}>{String(i + 1)}</Text>
                </View>
                <Text
                  style={[styles.cardTitle, styles.flex]}
                >{`${s.emoji}  ${s.title}`}</Text>
              </View>
              <Text style={styles.cardText}>{s.text}</Text>
              {s.say && (
                <View style={styles.sayBox}>
                  <Text style={styles.boxLabel}>Du kan säga</Text>
                  {s.say.map(t => (
                    <Text key={t} style={styles.sayText}>
                      {t}
                    </Text>
                  ))}
                </View>
              )}
              {s.avoid && (
                <View style={styles.avoidBox}>
                  <Text style={styles.boxLabel}>Undvik</Text>
                  {s.avoid.map(t => (
                    <Text key={t} style={styles.sayText}>{`•  ${t}`}</Text>
                  ))}
                </View>
              )}
            </View>
          ))}
          <Pressable
            onPress={() =>
              navigation.navigate('Mental Health', { topic: 'crisisReactions' })
            }
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Text style={styles.linkText}>
              Vanliga reaktioner efteråt – och när man ska söka hjälp ›
            </Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('Crisis Management')}
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Text style={styles.linkText}>
              Krishantering – stöd som kollega eller chef ›
            </Text>
          </Pressable>
          <Text style={styles.section}>Ta hand om dig själv efteråt</Text>
          <View style={styles.card}>
            <Text style={styles.bullet}>
              • Det är vanligt att själv må dåligt efter att ha hjälpt till.
              Prata med någon om det du har varit med om.
            </Text>
            <Text style={styles.bullet}>
              • Om det inte släpper efter några veckor – kontakta vårdcentralen
              eller 1177.
            </Text>
          </View>
        </>
      )}

      {tab === 'suicide' && (
        <>
          <View style={[styles.card, styles.hero]}>
            <Text style={styles.heroTitle}>Orolig för någon?</Text>
            <Text style={styles.heroText}>
              Du behöver inte vara expert för att hjälpa. Att fråga, lyssna och
              hjälpa någon vidare kan rädda liv. Här är stegen.
            </Text>
          </View>

          <Text style={styles.section}>Tecken att vara uppmärksam på</Text>
          <View style={styles.card}>
            {SIGNS.map(s => (
              <Text key={s} style={styles.bullet}>{`•  ${s}`}</Text>
            ))}
            <Text style={styles.small}>
              Alla visar inte tydliga tecken. Är du orolig – fråga.
            </Text>
          </View>

          <Text style={styles.section}>Så kan du hjälpa – steg för steg</Text>
          {STEPS.map((s, i) => {
            const isOpen = open === i;
            return (
              <View
                key={s.title}
                style={[styles.card, s.urgent && styles.cardUrgent]}
              >
                <Pressable
                  onPress={() => setOpen(isOpen ? null : i)}
                  style={styles.head}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: isOpen }}
                >
                  <View style={styles.stepNo}>
                    <Text style={styles.stepNoText}>{String(i + 1)}</Text>
                  </View>
                  <Text
                    style={[styles.cardTitle, styles.flex]}
                  >{`${s.emoji}  ${s.title}`}</Text>
                  <Text style={styles.chevron}>{isOpen ? '−' : '+'}</Text>
                </Pressable>
                {isOpen && (
                  <>
                    <Text style={styles.cardText}>{s.text}</Text>
                    {s.say && (
                      <View style={styles.sayBox}>
                        <Text style={styles.boxLabel}>Du kan säga</Text>
                        {s.say.map(t => (
                          <Text key={t} style={styles.sayText}>
                            {t}
                          </Text>
                        ))}
                      </View>
                    )}
                    {s.avoid && (
                      <View style={styles.avoidBox}>
                        <Text style={styles.boxLabel}>Undvik</Text>
                        {s.avoid.map(t => (
                          <Text
                            key={t}
                            style={styles.sayText}
                          >{`•  ${t}`}</Text>
                        ))}
                      </View>
                    )}
                  </>
                )}
              </View>
            );
          })}

          <Text style={styles.section}>Ta hand om dig själv efteråt</Text>
          <View style={styles.card}>
            {SELF_CARE.map(s => (
              <Text key={s} style={styles.bullet}>{`•  ${s}`}</Text>
            ))}
            <Pressable
              onPress={() => navigation.navigate('Crisis Management')}
              style={({ pressed }) => [
                styles.linkRow,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
            >
              <Text style={styles.linkText}>
                Har något redan hänt? Så stöttar du efter en svår händelse ›
              </Text>
            </Pressable>
          </View>
        </>
      )}

      <Text style={styles.section}>Här kan ni få hjälp</Text>
      <View style={styles.card}>
        <HelplineList lines={HELP_LINES} tone="calm" />
      </View>

      <Text style={styles.section}>Läs mer</Text>
      {(tab === 'pfa' ? PFA_SOURCES : HELP_SOURCES).map(l => (
        <Pressable
          key={l.url}
          onPress={() => Linking.openURL(l.url)}
          style={({ pressed }) => [
            styles.card,
            styles.head,
            pressed && styles.pressed,
          ]}
          accessibilityRole="link"
          accessibilityLabel={`Öppna ${l.title}`}
        >
          <View style={styles.flex}>
            <Text style={styles.linkTitle}>{l.title}</Text>
            <Text style={styles.meta}>{l.source}</Text>
          </View>
          <Text style={styles.chevron}>↗</Text>
        </Pressable>
      ))}
      <Text style={styles.footer}>
        {tab === 'pfa'
          ? 'Råden bygger på Svenska Röda Korset och 1177. Kontrollerade december 2026.'
          : 'Råden bygger på 1177, Mind och Karolinska institutet (NASP). Kontrollerade december 2026.'}
      </Text>
    </ScrollView>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    pressed: { opacity: 0.7 },
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
    urgent: {
      backgroundColor: colors.danger,
      borderRadius: radius.lg,
      padding: spacing.md,
      alignItems: 'center',
      marginBottom: spacing.md,
    },
    urgentText: { color: colors.onDanger, fontSize: 17, fontWeight: '800' },
    urgentSub: { color: colors.onDanger, fontSize: 13, marginTop: 2 },
    card: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      padding: spacing.lg,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: spacing.md,
    },
    cardUrgent: { borderColor: colors.dangerLine, borderWidth: 2 },
    hero: {
      backgroundColor: colors.primarySoft,
      borderColor: colors.primarySoft,
    },
    tabs: {
      flexDirection: 'row',
      backgroundColor: colors.primarySoft,
      borderRadius: radius.lg,
      padding: 4,
      marginBottom: spacing.md,
    },
    tab: {
      flex: 1,
      paddingVertical: 10,
      paddingHorizontal: 6,
      borderRadius: radius.md,
      alignItems: 'center',
    },
    tabOn: { backgroundColor: colors.surface },
    tabText: {
      color: colors.primary,
      fontWeight: '700',
      fontSize: 14,
      textAlign: 'center',
    },
    tabTextOn: { color: colors.text },
    heroTitle: { fontSize: 22, fontWeight: '800', color: colors.text },
    heroText: {
      fontSize: 15,
      color: colors.text,
      marginTop: 8,
      lineHeight: 22,
    },
    section: {
      fontSize: 17,
      color: colors.muted,
      marginTop: spacing.sm,
      marginBottom: spacing.sm,
      fontFamily: fonts.headingSoft,
    },
    head: { flexDirection: 'row', alignItems: 'center' },
    cardTitle: {
      fontSize: 18,
      color: colors.text,
      fontFamily: fonts.headingSoft,
    },
    cardText: {
      fontSize: 15,
      color: colors.text,
      marginTop: spacing.sm,
      lineHeight: 22,
    },
    bullet: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 6 },
    small: { fontSize: 13, color: colors.muted, marginTop: spacing.sm },
    stepNo: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: spacing.md,
    },
    stepNoText: { color: colors.onPrimary, fontWeight: '800' },
    chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
    sayBox: {
      backgroundColor: colors.successSoft,
      borderRadius: radius.md,
      padding: spacing.md,
      marginTop: spacing.md,
    },
    avoidBox: {
      backgroundColor: colors.surfaceAlt,
      borderRadius: radius.md,
      padding: spacing.md,
      marginTop: spacing.sm,
    },
    boxLabel: {
      fontSize: 15,
      color: colors.text,
      fontFamily: fonts.headingSoft,
    },
    sayText: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 4 },
    linkRow: { marginTop: spacing.md, paddingVertical: 4 },
    linkText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
    linkTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
    meta: {
      fontSize: 12,
      color: colors.primary,
      fontWeight: '700',
      marginTop: 2,
    },
    footer: {
      fontSize: 12,
      color: colors.muted,
      textAlign: 'center',
      marginTop: spacing.md,
      lineHeight: 18,
    },
  });
