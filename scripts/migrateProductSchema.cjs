/**
 * Database Migration Script: Merchandise & Product Schema Refinement
 * 
 * 1. Converts single `imageUrl` / `image` string fields into `images: [String]` array.
 * 2. Removes `careGuide` and `specimenDescription` from all 'Merchandise' products.
 * 3. Handles batch chunking within Firestore's 500-op limit.
 * 4. Syncs with MongoDB if configured.
 */

const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, writeBatch, doc, deleteField } = require('firebase/firestore');
const { readFileSync, existsSync } = require('fs');
const path = require('path');

let firebaseConfig = {
  projectId: "hs-aquatics",
  apiKey: "AIzaSyAGC7oqEGhGF3NJZUFhB9ZZvI9T7dy1-FM",
  authDomain: "hs-aquatics.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-hsaquatics-fbb0c2c1-e36a-40fd-a306-07179db3aa81",
  storageBucket: "hs-aquatics.firebasestorage.app",
};

const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
if (existsSync(configPath)) {
  try {
    const raw = JSON.parse(readFileSync(configPath, 'utf8'));
    firebaseConfig = { ...firebaseConfig, ...raw };
  } catch (e) {
    console.warn('Could not read firebase-applet-config.json, using defaults.');
  }
}

const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || '(default)');

async function migrateFirestoreProducts() {
  console.log('🚀 Starting Firestore Product Schema Migration...');
  console.log(`📡 Connected to Database: ${firebaseConfig.firestoreDatabaseId || '(default)'}`);

  const productsRef = collection(db, 'products');
  const snapshot = await getDocs(productsRef);

  console.log(`📦 Found ${snapshot.size} total product documents.`);

  if (snapshot.empty) {
    console.log('ℹ️ No documents found in products collection. Nothing to migrate.');
    return;
  }

  let batch = writeBatch(db);
  let batchCount = 0;
  let totalUpdated = 0;

  for (const docSnap of snapshot.docs) {
    const data = docSnap.data();
    const docRef = doc(db, 'products', docSnap.id);
    const updates = {};
    let shouldUpdate = false;

    // 1. Normalize images array
    if (!Array.isArray(data.images) || data.images.length === 0) {
      const existingSingle = data.imageUrl || data.image;
      if (typeof existingSingle === 'string' && existingSingle.trim()) {
        updates.images = [existingSingle.trim()];
        shouldUpdate = true;
      } else {
        updates.images = [];
        shouldUpdate = true;
      }
    }

    // 2. Check if product is Merchandise
    const category = (data.category || '').toLowerCase();
    const categories = Array.isArray(data.categories) ? data.categories.map((c) => (c || '').toLowerCase()) : [];
    const isMerch = category === 'merchandise' || categories.includes('merchandise');

    if (isMerch) {
      if (data.careGuide !== undefined && data.careGuide !== '') {
        updates.careGuide = deleteField();
        shouldUpdate = true;
      }
      if (data.specimenDescription !== undefined) {
        updates.specimenDescription = deleteField();
        shouldUpdate = true;
      }
    }

    if (shouldUpdate) {
      updates.updatedAt = new Date().toISOString();
      batch.update(docRef, updates);
      batchCount++;
      totalUpdated++;

      // Commit batch if limit reached (500 ops max)
      if (batchCount >= 450) {
        console.log(`💾 Committing batch of ${batchCount} document updates...`);
        await batch.commit();
        batch = writeBatch(db);
        batchCount = 0;
      }
    }
  }

  if (batchCount > 0) {
    console.log(`💾 Committing final batch of ${batchCount} document updates...`);
    await batch.commit();
  }

  console.log(`✅ Firestore Product Migration Complete! Total migrated documents: ${totalUpdated}`);
}

async function migrateMongoProducts() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.log('ℹ️ No MONGODB_URI found, skipping MongoDB direct migration.');
    return;
  }

  try {
    const mongoose = require('mongoose');
    console.log('🚀 Connecting to MongoDB for Product Schema Migration...');
    await mongoose.connect(mongoUri);

    const Product = require('../models/Product.js');
    const products = await Product.find({});

    console.log(`📦 Found ${products.length} MongoDB products.`);
    let mongoUpdated = 0;

    for (const prod of products) {
      let changed = false;

      // Normalize images
      if (!Array.isArray(prod.images) || prod.images.length === 0) {
        if (prod.imageUrl) {
          prod.images = [prod.imageUrl];
          changed = true;
        }
      }

      // Check Merchandise
      const cat = (prod.category || '').toLowerCase();
      const isMerch = cat === 'merchandise' || (Array.isArray(prod.categories) && prod.categories.some(c => (c || '').toLowerCase() === 'merchandise'));
      if (isMerch && prod.careGuide) {
        prod.careGuide = '';
        changed = true;
      }

      if (changed) {
        await prod.save();
        mongoUpdated++;
      }
    }

    console.log(`✅ MongoDB Migration Complete! Total updated: ${mongoUpdated}`);
    await mongoose.disconnect();
  } catch (err) {
    console.warn('MongoDB migration warning:', err.message);
  }
}

async function run() {
  try {
    await migrateFirestoreProducts();
    await migrateMongoProducts();
    console.log('🎉 All Database migrations completed successfully.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Migration Error:', err);
    process.exit(1);
  }
}

run();
