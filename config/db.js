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
      console.log('[HS Aquatics] Connecting to MongoDB...');
      await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 2000,
      });
      console.log(`[HS Aquatics] MongoDB Connected: ${mongoose.connection.host}`);
    } else {
      console.log('[HS Aquatics] No MONGO_URI specified, attempting in-memory database...');
      mongoServer = await MongoMemoryServer.create();
      mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri);
      console.log(`[HS Aquatics] In-Memory MongoDB Connected.`);
    }
  } catch (error) {
    const briefMessage = error.message ? error.message.split('\n')[0] : 'Timeout';
    console.warn(`[HS Aquatics] Primary MongoDB skipped/failed (${briefMessage}). Attempting fallback...`);
    try {
      if (!mongoServer) {
        mongoServer = await MongoMemoryServer.create();
        mongoUri = mongoServer.getUri();
        await mongoose.connect(mongoUri);
        console.log(`[HS Aquatics] In-Memory MongoDB Fallback Connected.`);
      }
    } catch (fallbackError) {
      console.warn(`[HS Aquatics] In-Memory MongoDB unavailable (${fallbackError.message}). Operating with Firestore/Direct API mode.`);
      return;
    }
  }

  try {
    // Seed default categories if none exist
    const count = await Category.countDocuments();
    if (count === 0) {
      const defaultCategories = [
        'Tetra', 'Rasbora', 'Cichlid', 'Pleco', 'Shrimp', 'Snail', 'Rainbow', 
        'Equipment', 'Angels', 'Gourami', 'Barbs', 'Dollar', 'Corydoras', 
        'Betta', 'Loach', 'Killifish', 'Ricefish', 'Livebearers', 'Others'
      ];
      await Category.insertMany(defaultCategories.map(name => ({ name })));
      console.log('[HS Aquatics] Seeded default categories into database.');
    }

    // Seed all products from static catalog if none exist
    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      console.log('[HS Aquatics] Database has no products. Parsing and seeding all specimens from catalog...');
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

          const seededProducts = rawCatalogItems.map(item => {
            const defaultDesc = `A premium-grade ornamental ${item.name.toLowerCase()} specimen from HS Aquatics. Meticulously acclimated and quarantined to guarantee peak health, longevity, and color brilliance.`;
            const description = descriptions[item.category] || defaultDesc;

            // Generate deterministic stock quantity between 15 and 85
            const stockQuantity = ((item.name.length * (item.price || 50)) % 70) + 15;

            return {
              title: item.name,
              category: item.category,
              description: item.metadata ? `${description} Specimen size: ${item.metadata}.` : description,
              price: item.price || 50,
              scientificName: item.metadata ? `${item.name} (${item.metadata})` : `${item.name} sp.`,
              stockQuantity,
              imageUrl: item.image || 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=600&q=80',
              liveArrivalGuarantee: item.category !== 'Equipment'
            };
          });

          await Product.insertMany(seededProducts);
          console.log(`[HS Aquatics] Successfully seeded ${seededProducts.length} products from website catalog.`);

          // Ensure any unique category is also in Categories database
          const uniqueCats = [...new Set(rawCatalogItems.map(item => item.category))];
          for (const catName of uniqueCats) {
            const exists = await Category.findOne({ name: catName });
            if (!exists) {
              await Category.create({ name: catName });
            }
          }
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
