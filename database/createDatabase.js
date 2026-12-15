import { initDatabase } from './database.js';

async function createDatabase() {
  console.log('Creating and seeding IPS SMS database...');
  await initDatabase();
  console.log('Database created and seeded successfully.');
}

createDatabase().catch((err) => {
  console.error('Failed to create database:', err);
  process.exit(1);
});
