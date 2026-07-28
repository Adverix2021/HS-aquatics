const admin = require('firebase-admin');
const { readFileSync, existsSync } = require('fs');
const path = require('path');

// Load service account key if present locally
const serviceAccountPath = path.resolve(process.cwd(), 'serviceAccountKey.json');

if (!admin.apps.length) {
  if (existsSync(serviceAccountPath)) {
    const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, 'utf8'));
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: serviceAccount.project_id || 'hs-aquatics',
    });
    console.log(`[setAdminClaim] Initialized Firebase Admin SDK using serviceAccountKey.json for project: ${serviceAccount.project_id || 'hs-aquatics'}`);
  } else {
    // Attempt default initialization (e.g. GOOGLE_APPLICATION_CREDENTIALS or Cloud environment)
    admin.initializeApp({
      projectId: 'hs-aquatics',
    });
    console.log('[setAdminClaim] Initialized Firebase Admin SDK using default credentials for project: hs-aquatics');
  }
}

const db = admin.firestore();

/**
 * Sets { admin: true } custom user claim for the specified email.
 * @param {string} email - Target account email address.
 */
async function setAdminClaim(email) {
  if (!email) {
    console.error('❌ Error: No email provided. Usage: node scripts/setAdminClaim.cjs <email>');
    process.exit(1);
  }

  const cleanEmail = email.trim().toLowerCase();
  console.log(`🔍 Looking up user by email: ${cleanEmail}...`);

  try {
    const user = await admin.auth().getUserByEmail(cleanEmail);
    console.log(`👤 Found user UID: ${user.uid}`);

    // Set custom claim { admin: true }
    await admin.auth().setCustomUserClaims(user.uid, { admin: true, role: 'admin' });
    console.log(`✅ Custom claims successfully set: { admin: true } for UID ${user.uid} (${cleanEmail})`);

    // Sync admin record in Firestore
    await db.collection('admins').doc(user.uid).set({
      email: cleanEmail,
      role: 'admin',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });

    await db.collection('users').doc(user.uid).set({
      uid: user.uid,
      email: cleanEmail,
      role: 'admin',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });

    console.log(`✅ Firestore 'admins' and 'users' records updated for UID ${user.uid}.`);
    console.log(`💡 NOTE: The user must log out and log back in (or call getIdToken(true)) to receive the updated token claims.`);
    process.exit(0);
  } catch (error) {
    if (error.code === 'auth/user-not-found') {
      console.error(`❌ Error: User with email "${cleanEmail}" was not found in Firebase Auth.`);
    } else {
      console.error('❌ Error setting admin claim:', error.message || error);
    }
    process.exit(1);
  }
}

const targetEmail = process.argv[2] || 'admin@hsaquatics.in';
setAdminClaim(targetEmail);
