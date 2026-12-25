import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp, getApps, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const configPath = path.resolve(__dirname, '../firebase-applet-config.json');

export const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));

export const adminApp =
  getApps().length > 0
    ? getApps()[0]
    : initializeApp({
        credential: applicationDefault(),
        projectId: firebaseConfig.projectId
      });

export const adminDb = getFirestore(adminApp, firebaseConfig.firestoreDatabaseId || 'citepulse-db');
export const adminAuth = getAuth(adminApp);

export async function verifyBearerToken(req) {
  const header = req.headers?.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return null;
  }
  const idToken = header.slice('Bearer '.length).trim();
  if (!idToken) {
    return null;
  }
  try {
    return await adminAuth.verifyIdToken(idToken);
  } catch {
    return null;
  }
}

export async function requireAuth(req, res, next) {
  const decoded = await verifyBearerToken(req);
  if (!decoded || !decoded.uid) {
    return res.status(401).json({
      error: 'AUTH_REQUIRED',
      message: 'Valid Firebase Authentication Bearer ID token is required.'
    });
  }
  req.user = decoded;
  return next();
}
