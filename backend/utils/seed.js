import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { ensureDemoUserAndSeed, DEMO_EMAIL } from './seedData.js';

dotenv.config();

const runSeed = async () => {
  console.log('[Seed] Connecting to MongoDB...');
  await connectDB({ exitOnError: true });

  try {
    const { user, seedSummary } = await ensureDemoUserAndSeed();
    if (seedSummary.alreadySeeded) {
      console.log(
        `[Seed] Demo store already populated for ${user.email} (${seedSummary.productsCount} products, ${seedSummary.ordersCount} orders). No duplicates created.`
      );
    } else {
      console.log(
        `[Seed] Successfully seeded demo store for ${DEMO_EMAIL}: ${seedSummary.productsCount} products and ${seedSummary.ordersCount} orders.`
      );
    }
  } catch (error) {
    console.error('[Seed] Error seeding database:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('[Seed] Database connection closed.');
  }
};

runSeed();
