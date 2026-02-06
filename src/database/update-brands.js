import { databaseConfig } from '../config/database.js';
import { seeder as updateBrandsSeeder } from './seeders/UpdateProductsBrandsSeeder.js';

/**
 * Скрипт для обновления брендов у существующих товаров
 * 
 * Использование:
 *   node src/database/update-brands.js
 */
async function updateBrands() {
  try {
    console.log('🔄 Обновление брендов у товаров...');
    await databaseConfig.connect();
    await updateBrandsSeeder.run(false);

    console.log('✅ Обновление брендов завершено');
    process.exit(0);
  } catch (error) {
    console.error('❌ Ошибка при обновлении брендов:', error);
    process.exit(1);
  }
}

updateBrands();

