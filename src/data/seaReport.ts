// Rapportera det som avviker – fliken Till sjöss (Kustbevakningen).
// Bara text och nummer: appen skickar aldrig något själv. Ring frågar alltid först, och Mejla öppnar
// användarens egen mejlapp. Inget sparas.
//
// Källa: kustbevakningen.se/om-oss/kontakt/
// Växeln (0776-70 70 00) är inte för tips och visas därför inte.
//
// KONTROLLERA: Marinen (tips@mil.se och "vakthavande befäl") – läggs INTE in i appen än. Ta reda på
// om och när allmänheten ska tipsa Försvarsmakten direkt i stället för Kustbevakningen.

export const SEA_INTRO = {
  title: 'Till sjöss – Kustbevakningen',
  // GRANSKA (Kustbevakningen): vad man kan tipsa om.
  text: 'Tipsa Kustbevakningen om något misstänkt till havs, olja eller andra utsläpp i vattnet, vårdslösa båtförare eller misstänkt sjöfylleri.',
};

export const SEA_TOPICS = [
  'Något misstänkt till havs',
  'Olja eller andra utsläpp i vattnet',
  'Vårdslösa båtförare',
  'Misstänkt sjöfylleri',
];

export const SEA_URGENT = 'Akut fara? Ring 112.';

// Ledningscentralens nummer, bemannat dygnet runt. Kontrollerat mot källan 2026-12-11.
export const COAST_GUARD_LC = '0776-70 60 00';
export const COAST_GUARD_LC_TEL = '0776706000';
export const COAST_GUARD_LC_NOTE = 'Ledningscentralen – dygnet runt';
// Ledningscentralens e-postadress. Kontrollerat mot källan 2026-12-11.
export const COAST_GUARD_EMAIL = 'lc@kustbevakningen.se';

/** Mejla öppnar användarens egen mejlapp med adressen och ett ämne ifyllt. Inget skickas av appen. */
export const coastGuardMailto = () => `mailto:${COAST_GUARD_EMAIL}?subject=${encodeURIComponent('Tips till Kustbevakningen')}`;
