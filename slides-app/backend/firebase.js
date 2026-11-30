import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';

const serviceAccount = JSON.parse(
  readFileSync(
    new URL('./serviceAccountKey.json', import.meta.url),
    'utf8'
  )
);

initializeApp({
  credential: cert(serviceAccount)
});

const db = getFirestore();

export default db;