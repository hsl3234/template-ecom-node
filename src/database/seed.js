import { databaseConfig } from '../config/database.js';
import { SeederRunner } from './seeders/SeederRunner.js';
import { seeder as productSeeder } from './seeders/ProductSeeder.js';
import { seeder as promocodeSeeder } from './seeders/PromocodeSeeder.js';
import { seeder as updateBrandsSeeder } from './seeders/UpdateProductsBrandsSeeder.js';
import { seeder as userSeeder } from './seeders/UserSeeder.js';
import { seeder as locationSeeder } from './seeders/LocationSeeder.js';
import { seeder as productOfferSeeder } from './seeders/ProductOfferSeeder.js';

/**
 * Скрипт для выполнения seeders
 * Аналог: php artisan db:seed
 * 
 * Использование:
 *   npm run seed          - выполнить seeders (пропустит если уже были выполнены)
 *   npm run seed --force  - принудительно выполнить seeders заново
 */
async function seed() {
  try {
    const force = process.argv.includes('--force') || process.argv.includes('-f');
    if (force) {
      console.log('🔄 Принудительное выполнение seeders...');
    } else {
      console.log('🌱 Запуск seeders...');
    }
    await databaseConfig.connect();
    const seederRunner = new SeederRunner();
    await seederRunner.run([locationSeeder, productSeeder, productOfferSeeder, promocodeSeeder, updateBrandsSeeder, userSeeder], force);

    console.log('✅ Все seeders выполнены успешно');
    process.exit(0);
  } catch (error) {
    console.error('❌ Ошибка при выполнении seeders:', error);
    process.exit(1);
  }
}

seed();

