import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import fs from 'fs';
import path from 'path';
import Category from '../models/Category.js';
import User from '../models/User.js';
import Product from '../models/Product.js';

/**
 * Connects to MongoDB database using the MONGO_URI from environment variables,
 * with automatic fallback to an in-memory MongoDB database (MongoMemoryServer)
 * if connection fails or no MONGO_URI is specified.
 */
const connectDB = async () => {
  let mongoUri = process.env.MONGO_URI;
  let mongoServer = null;

  try {
    if (mongoUri) {
      console.log('[HS Aquatics] Connecting to primary MongoDB...');
      await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 3000,
      });
      console.log(`[HS Aquatics] MongoDB Connected: ${mongoose.connection.host}`);
    } else {
      console.log('[HS Aquatics] No MONGO_URI specified, initializing in-memory database...');
      const createWithTimeout = Promise.race([
        MongoMemoryServer.create(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('MongoMemoryServer initialization timed out')), 5000))
      ]);
      mongoServer = await createWithTimeout;
      mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri);
      console.log(`[HS Aquatics] In-Memory MongoDB Connected.`);
    }
  } catch (error) {
    const briefMessage = error.message ? error.message.split('\n')[0] : 'Timeout';
    console.log(`[HS Aquatics] Primary MongoDB notice: ${briefMessage}. Switching to in-memory store...`);
    try {
      if (!mongoServer) {
        const createWithTimeout = Promise.race([
          MongoMemoryServer.create(),
          new Promise((_, reject) => setTimeout(() => reject(new Error('MongoMemoryServer fallback timed out')), 5000))
        ]);
        mongoServer = await createWithTimeout;
        mongoUri = mongoServer.getUri();
        await mongoose.connect(mongoUri);
        console.log(`[HS Aquatics] In-Memory MongoDB Fallback Connected.`);
      }
    } catch (fallbackError) {
      console.log(`[HS Aquatics] In-Memory MongoDB fallback note: ${fallbackError.message}. Operating in mock/direct API mode.`);
      return;
    }
  }

  try {
    // Seed default categories if none exist or missing
    const ALL_CATALOG_CATEGORIES = [
      'Angels', 'Gourami', 'Barbs', 'Dollar', 'Corydoras', 'Shrimps', 'Betta',
      'Pleco', 'Flowerhorn', 'Loach', 'Livebearers', 'Apistogramma', 'Goby',
      'Rams', 'Algae Eaters', 'Catfish', 'Killifish', 'Snails', 'Rasbora',
      'Tetra', 'Rainbow', 'Danio', 'Cichlid', 'Equipment', 'Plants'
    ];

    for (const catName of ALL_CATALOG_CATEGORIES) {
      const exists = await Category.findOne({ name: { $regex: new RegExp(`^${catName}$`, 'i') } });
      if (!exists) {
        await Category.create({ name: catName });
      }
    }
    console.log('[HS Aquatics] Verified all catalog categories in database.');

    // Seed all products from static catalog if missing
    const productCount = await Product.countDocuments();
    if (productCount < 200) {
      console.log('[HS Aquatics] Syncing/seeding all specimens from catalog...');
      const catalogPath = path.join(process.cwd(), 'src', 'lib', 'catalog.ts');
      if (fs.existsSync(catalogPath)) {
        const catalogContent = fs.readFileSync(catalogPath, 'utf8');
        const lines = catalogContent.split('\n');
        const rawCatalogItems = [];
        let insideCatalog = false;
        for (const line of lines) {
          if (line.includes('export const RAW_CATALOG')) {
            insideCatalog = true;
            continue;
          }
          if (insideCatalog && line.trim().startsWith('];')) {
            insideCatalog = false;
            break;
          }
          if (insideCatalog) {
            const trimmed = line.trim();
            if (trimmed.startsWith('{')) {
              try {
                const jsonStr = trimmed.endsWith(',') ? trimmed.slice(0, -1) : trimmed;
                const item = JSON.parse(jsonStr);
                rawCatalogItems.push(item);
              } catch (err) {
                // ignore parsing errors
              }
            }
          }
        }

        if (rawCatalogItems.length > 0) {
          const descriptions = {
            Tetra: "Active, schooling tetras displaying brilliant iridescent colors. Perfect for planted community setups, bringing continuous life and synchronized movement.",
            Rasbora: "Peaceful, active schooling rasboras with distinctive, elegant markings. Perfect for aquascapes, they thrive in groups and display excellent schooling behavior.",
            Cichlid: "Personality-rich dwarf cichlids showing vivid, iridescent colors and captivating behaviors. Makes an exceptional centerpiece for mature community aquariums.",
            Pleco: "Premium, highly prized algae-eating armored catfish with striking patterns. Peaceful, hardy, and a fantastic clean-up crew member for any community tank.",
            Shrimp: "Vibrant and functional dwarf freshwater shrimp. Excellent scavengers, keeping mosses, plants, and hardscapes free of organic debris.",
            Shrimps: "Vibrant and functional dwarf freshwater shrimp. Excellent scavengers, keeping mosses, plants, and hardscapes free of organic debris.",
            Snail: "Efficient, peaceful cleanup snails that keep your aquarium glass and hardscape spotless. Highly beneficial for natural biological balance.",
            Snails: "Efficient, peaceful cleanup snails that keep your aquarium glass and hardscape spotless. Highly beneficial for natural biological balance.",
            Rainbow: "Stunning, rainbow-like schooling fish showing spectacular color displays under proper lighting. Hardy, active, and graceful swimmers.",
            Equipment: "Professional-grade aquascaping and filtration equipment selected by HS Aquatics. Designed for optimal performance, durability, and a clean aesthetic.",
            Angels: "An elegant, premium-grade angelfish specimen featuring majestic fins and breathtaking patterns. Meticulously acclimated, perfect for taller setups.",
            Gourami: "A peaceful and colorful gourami specimen showing exquisite coloration and curious personality. Highly suited for well-planted aquatic setups.",
            Barbs: "Active, shoaling barbs known for their vibrant colors and energetic movement. Adds group dynamics to community aquariums.",
            Dollar: "A beautiful, premium schooling fish with pristine silver coloration. Hardy, active, and highly satisfying to observe in larger tanks.",
            Corydoras: "The ultimate peaceful bottom-dweller. Keeps the substrate clean of debris while entertaining with its playful schooling behavior.",
            Betta: "A premium, hand-selected Betta with majestic fins and vivid coloration. Shows immense personality and works well as a center-piece specimen.",
            Loach: "Playful and active bottom-dwellers with beautiful markings. Highly effective at pest control and adds wonderful movement.",
            Killifish: "Dazzling, gem-like freshwater fish showcasing some of the most vibrant color patterns in nature. A truly prized addition.",
            Ricefish: "Hardy and extremely peaceful schooling fish known for their sparkling coloration and ease of care. Excellent for nano tanks and outdoor tubs.",
            Livebearers: "Hardy, active, and colorful fish that thrive in a variety of water parameters. A classic choice that brings continuous activity.",
            Apistogramma: "Exquisite, sought-after dwarf cichlids with magnificent fins and intricate breeding behaviors. A true connoisseur's choice.",
            Rams: "Prized dwarf cichlids displaying gorgeous coloration and curious, friendly behaviors. Captivating centerpiece fish.",
            Goby: "Fascinating bottom-dwelling gobies with unique physical adaptations and hopping behaviors. Excellent for specialty or community setups.",
            Catfish: "Quirky and unique catfish specimens that bring interesting behaviors and texture to the lower layers of the aquarium.",
            Danio: "Extremely active, fast-swimming schooling fish that are incredibly hardy. Adds fantastic energy and school dynamics."
          };

          for (const item of rawCatalogItems) {
            const existingProduct = await Product.findOne({ title: item.name });
            if (!existingProduct) {
              const defaultDesc = `A premium-grade ornamental ${item.name.toLowerCase()} specimen from HS Aquatics. Meticulously acclimated and quarantined to guarantee peak health, longevity, and color brilliance.`;
              const description = descriptions[item.category] || defaultDesc;
              const stockQuantity = ((item.name.length * (item.price || 50)) % 70) + 15;

              await Product.create({
                title: item.name,
                category: item.category,
                description: item.metadata ? `${description} Specimen size: ${item.metadata}.` : description,
                price: item.price || 50,
                size: item.metadata || 'Standard',
                stockQuantity,
                imageUrl: item.image || '',
                liveArrivalGuarantee: item.category !== 'Equipment'
              });
            }
          }
          console.log('[HS Aquatics] All products synced into database.');
        }
      }
    }

    // Seed default admin if none exists
    let admin = await User.findOne({ email: 'admin@hs.com' });
    if (!admin) {
      admin = await User.create({
        name: 'System Admin',
        email: 'admin@hs.com',
        password: '1234',
        role: 'admin'
      });
      console.log('[HS Aquatics] Seeded default admin account: admin@hs.com / 1234');
    } else if (admin.role !== 'admin') {
      admin.role = 'admin';
      await admin.save();
      console.log('[HS Aquatics] Updated existing user to admin role: admin@hs.com');
    }
  } catch (seedError) {
    console.error(`[HS Aquatics] Database seeding error: ${seedError.message}`);
  }
};

export default connectDB;
