// Stänger av tangentbordets inlärning för ett textfält (Android: IME_FLAG_NO_PERSONALIZED_LEARNING).
// Används av sökrutan på startsidan, så att ord som "våld" inte hamnar i tangentbordets förslag i andra appar
// (diskret läge, modul 40). Egen modul: android/app/src/main/java/app/getredo/keyboard/IncognitoKeyboardModule.kt.
// iPhone har ingen motsvarande flagga – där stänger autoCorrect={false} och spellCheck={false} av förslagen.
import { NativeModules, Platform, findNodeHandle } from 'react-native';

type Module = { apply: (tag: number) => void };

export function disableKeyboardLearning(ref: unknown) {
  const mod = NativeModules.IncognitoKeyboard as Module | undefined;
  if (Platform.OS !== 'android' || !mod?.apply || !ref) return;
  try {
    const tag = findNodeHandle(ref as Parameters<typeof findNodeHandle>[0]);
    if (tag) mod.apply(tag);
  } catch {
    // Fältet finns inte längre – inget att göra.
  }
}
