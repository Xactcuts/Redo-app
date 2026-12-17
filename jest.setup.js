/* global jest */
// Testversioner av inbyggda moduler och Firebase, så att appen kan renderas i Jest.
import 'react-native-gesture-handler/jestSetup';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest'),
);

jest.mock('react-native-safe-area-context', () =>
  require('react-native-safe-area-context/jest/mock').default,
);

jest.mock('./firebaseConfig', () => ({ auth: {}, db: {} }));

// Google Play: inget köp finns och inget är till salu. Testerna i Premium.test.tsx och Billing.test.tsx styr
// svaren. Nitro laddas aldrig.
jest.mock('react-native-iap', () => ({
  initConnection: jest.fn(() => Promise.resolve(true)),
  endConnection: jest.fn(() => Promise.resolve(true)),
  getAvailablePurchases: jest.fn(() => Promise.resolve([])),
  finishTransaction: jest.fn(() => Promise.resolve()),
  fetchProducts: jest.fn(() => Promise.resolve([])),
  requestPurchase: jest.fn(() => Promise.resolve([])),
  purchaseErrorListener: jest.fn(() => ({ remove: jest.fn() })),
}));

// Urklipp (Tipsa oss → Kopiera adressen): paketets egen mock.
jest.mock('@react-native-clipboard/clipboard', () =>
  require('@react-native-clipboard/clipboard/jest/clipboard-mock.js'),
);

jest.mock('react-native-image-picker', () => ({
  launchImageLibrary: jest.fn(() => Promise.resolve({ didCancel: true })),
  launchCamera: jest.fn(() => Promise.resolve({ didCancel: true })),
}));

jest.mock('@react-native-community/geolocation', () => ({
  // Stockholm, Sergels torg – en fast position i testerna.
  getCurrentPosition: jest.fn((success) =>
    success({ coords: { latitude: 59.33258, longitude: 18.06490, accuracy: 12 }, timestamp: 1764410000000 }),
  ),
  watchPosition: jest.fn(),
  clearWatch: jest.fn(),
  requestAuthorization: jest.fn(),
  setRNConfiguration: jest.fn(),
}));

jest.mock('@mhpdev/react-native-speech', () => {
  // Talsyntes: inget ljud i testerna, men anropen går att kontrollera.
  const sub = { remove: jest.fn() };
  return {
    __esModule: true,
    default: {
      configure: jest.fn(),
      speak: jest.fn(() => Promise.resolve('utterance')),
      stop: jest.fn(() => Promise.resolve()),
      getAvailableVoices: jest.fn(() => Promise.resolve([{ language: 'sv-SE', name: 'Alva', identifier: 'sv', quality: 'Default' }])),
      openVoiceDataInstaller: jest.fn(() => Promise.resolve()),
      isSpeaking: jest.fn(() => Promise.resolve(false)),
      getEngines: jest.fn(() => Promise.resolve([{ name: 'com.google.android.tts', label: 'Google', isDefault: true }])),
      setEngine: jest.fn(() => Promise.resolve()),
      onStart: jest.fn(() => sub),
      onFinish: jest.fn(() => sub),
      onStopped: jest.fn(() => sub),
      onError: jest.fn(() => sub),
    },
  };
});

jest.mock('@sayem314/react-native-keep-awake', () => ({
  __esModule: true,
  default: () => null,
  useKeepAwake: jest.fn(),
  activateKeepAwake: jest.fn(),
  deactivateKeepAwake: jest.fn(),
}));

jest.mock('react-native-audio-api', () => require('react-native-audio-api/mock'));

jest.mock('react-native-volume-manager', () => ({
  VolumeManager: {
    getVolume: jest.fn(() => Promise.resolve({ volume: 0.4 })),
    setVolume: jest.fn(() => Promise.resolve()),
  },
}));

jest.mock('firebase/auth', () => ({
  // Ingen inloggad användare i testerna → inloggningsskärmen visas.
  onAuthStateChanged: jest.fn((_auth, callback) => {
    callback(null);
    return jest.fn();
  }),
  signInWithEmailAndPassword: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
  sendPasswordResetEmail: jest.fn(),
  updateProfile: jest.fn(),
  signOut: jest.fn(() => Promise.resolve()),
  deleteUser: jest.fn(() => Promise.resolve()),
  reauthenticateWithCredential: jest.fn(() => Promise.resolve()),
  EmailAuthProvider: { credential: jest.fn((email, password) => ({ email, password })) },
}));

jest.mock('firebase/firestore', () => ({
  collection: jest.fn(),
  query: jest.fn(),
  orderBy: jest.fn(),
  limit: jest.fn(),
  onSnapshot: jest.fn(() => jest.fn()),
  addDoc: jest.fn(),
  doc: jest.fn(),
  deleteDoc: jest.fn(),
  getDoc: jest.fn(() => Promise.resolve({ exists: () => false })),
  setDoc: jest.fn(() => Promise.resolve()),
  getDocs: jest.fn(() => Promise.resolve({ docs: [] })),
  writeBatch: jest.fn(() => ({ delete: jest.fn(), commit: jest.fn(() => Promise.resolve()) })),
  serverTimestamp: jest.fn(),
}));

// Fjällkartan: MapLibre är inbyggd kod. Kartan blir en vanlig vy i testerna.
jest.mock('@maplibre/maplibre-react-native', () => {
  const React = require('react');
  const { View } = require('react-native');
  const passthrough = (name) => {
    const C = React.forwardRef((props, ref) => {
      React.useImperativeHandle(ref, () => ({
        getBounds: jest.fn(() => Promise.resolve([12.5, 63.15, 12.7, 63.25])),
        fitBounds: jest.fn(),
        zoomTo: jest.fn(),
        createStaticMapImage: jest.fn(() => Promise.resolve('file:///data/cache/BitmapUtils123.png')),
      }));
      return React.createElement(View, { testID: name, ...props });
    });
    C.displayName = name;
    return C;
  };
  const packs = [];
  const OfflineManager = {
    createPack: jest.fn(async (options, progress) => {
      const pack = {
        id: `pack${packs.length + 1}`,
        metadata: options.metadata ?? {},
        bounds: options.bounds,
        pause: jest.fn(() => Promise.resolve()),
        status: jest.fn(() =>
          Promise.resolve({ id: pack.id, state: 'complete', percentage: 100, completedResourceCount: 10, completedResourceSize: 2000000, completedTileCount: 10, completedTileSize: 2000000, requiredResourceCount: 10 }),
        ),
      };
      packs.push(pack);
      OfflineManager.lastProgress = (status) => progress(pack, status);
      return pack;
    }),
    getPacks: jest.fn(() => Promise.resolve([...packs])),
    deletePack: jest.fn((id) => {
      const i = packs.findIndex((p) => p.id === id);
      if (i >= 0) packs.splice(i, 1);
      return Promise.resolve();
    }),
    _reset: () => packs.splice(0),
  };
  return {
    Map: passthrough('Map'),
    Camera: passthrough('Camera'),
    GeoJSONSource: passthrough('GeoJSONSource'),
    RasterDEMSource: passthrough('RasterDEMSource'),
    Layer: passthrough('Layer'),
    NativeUserLocation: passthrough('NativeUserLocation'),
    Marker: passthrough('Marker'),
    LocationManager: { requestPermissions: jest.fn(() => Promise.resolve(true)), getCurrentPosition: jest.fn(() => Promise.resolve(undefined)) },
    useCurrentPosition: jest.fn(() => ({
      coords: { latitude: 63.2, longitude: 12.6, accuracy: 6, altitude: 900, altitudeAccuracy: null, heading: 47, speed: 1.2 },
      timestamp: 0,
    })),
    OfflineManager,
  };
});
