// Appens version – det enda stället appen hämtar den från (Inställningar och mejlet i Tipsa oss).
// Ska stämma med versionName och versionCode i android/app/build.gradle, vilket kontrolleras i
// __tests__/Feedback.test.tsx. Ändra båda ställena när versionen höjs.
export const APP_VERSION = '1.1';
export const APP_BUILD = 2;

/** Som i Inställningar och i mejlet: "1.1 (2)". */
export const APP_VERSION_LABEL = `${APP_VERSION} (${APP_BUILD})`;
