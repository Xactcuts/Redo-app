// Önskemål från användarna (Tipsa oss). Knappen öppnar användarens egen mejlapp – ingen server.
//
// Mejlet innehåller bara det användaren själv skriver, plus appversion och plattform. Funktionerna
// här tar med flit inga argument och läser ingenting annat: inga uppgifter om hälsa, position,
// nivå eller sparad data kan följa med (dataskyddsprincip 6 och 8 i CLAUDE.md).
import { Platform } from 'react-native';
import { APP_VERSION_LABEL } from '../appVersion';

export const FEEDBACK_EMAIL = 'kontakt@getredo.app';
export const FEEDBACK_SUBJECT = 'Önskemål till REDO';
export const FEEDBACK_BUTTON = 'Saknar du något? Tipsa oss';

const PLATFORM_NAME: Record<string, string> = { android: 'Android', ios: 'iOS' };

/** "Android 16" eller "iOS 18.2". */
export function platformLabel(os: string = Platform.OS, version: string | number | undefined = Platform.Version) {
  const name = PLATFORM_NAME[os] ?? os;
  return version === undefined || version === '' ? name : `${name} ${version}`;
}

/** Texten i mejlet: plats att skriva överst, appversion och plattform sist. */
export function feedbackBody() {
  return [
    'Skriv ditt önskemål här:',
    '',
    '',
    '',
    '––',
    `Appversion: ${APP_VERSION_LABEL}`,
    `Plattform: ${platformLabel()}`,
  ].join('\n');
}

export const feedbackMailUrl = () =>
  `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(FEEDBACK_SUBJECT)}&body=${encodeURIComponent(feedbackBody())}`;
