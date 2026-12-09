// Typer för firebaseConfig.js så att TypeScript-filer kan importera den.
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';

export declare const auth: Auth;
export declare const db: Firestore;
