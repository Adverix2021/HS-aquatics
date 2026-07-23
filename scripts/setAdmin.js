import admin from 'firebase-admin';
import { readFileSync } from 'fs';

// Initialize Firebase Admin SDK
// Make sure GOOGLE_APPLICATION_CREDENTIALS environment variable points to your service account key file
if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

/**
 * Elevates a user to Admin status using Custom User Claims and Firestore records.
 * @param {string} email - The email address of the target user.
 */
async function setAdminByEmail(email) {
  try {
    const user = await admin.auth().getUserByEmail(email);
    
    // 1. Set Firebase Auth Custom User Claim
    await admin.auth().setCustomUserClaims(user.uid, { admin: true, role: 'admin' });
    console.log(`✅ Custom claims set: User ${email} (${user.uid}) is now an admin.`);

    // 2. Register user document in Firestore 'admins' collection (matches firestore.rules)
    await db.collection('admins').doc(user.uid).set({
      email: user.email,
      role: 'admin',
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });

    // 3. Update user profile document in Firestore 'users' collection
    await db.collection('users').doc(user.uid).set({
      uid: user.uid,
      email: user.email,
      role: 'admin',
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });

    console.log(`✅ Firestore records updated for user ${email}.`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error setting admin role:', error);
    process.exit(1);
  }
}

// Usage: node scripts/setAdmin.js <user_email>
const targetEmail = process.argv[2] || 'umairansari1609@gmail.com';
setAdminByEmail(targetEmail);
