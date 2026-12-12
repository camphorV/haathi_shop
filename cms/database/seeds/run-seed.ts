import { createStrapi } from '@strapi/strapi';
import { seedCatalog } from './seed';

async function main(): Promise<void> {
  const app = await createStrapi({ distDir: './dist' }).load();
  try {
    await seedCatalog(app);
    console.log('Seed completed cleanly.');
  } finally {
    await app.destroy();
  }
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
