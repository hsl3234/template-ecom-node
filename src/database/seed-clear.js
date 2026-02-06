import { databaseConfig } from '../config/database.js';
import mongoose from 'mongoose';

/**
 * Скрипт для очистки выполненных seeders
 * Аналог: php artisan db:seed:clear
 * 
 * Использование:
 *   npm run seed:clear
 */
async function clearSeeders() {
  try {
    console.log('🗑️  Очистка выполненных seeders...');
    
    // Подключение к БД
    await databaseConfig.connect();

    const db = mongoose.connection.db;
    const result = await db.collection('seeders').deleteMany({});
    
    console.log(`✅ Удалено ${result.deletedCount} записей о выполненных seeders`);
    console.log('💡 Теперь можно выполнить npm run seed заново');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Ошибка при очистке seeders:', error);
    process.exit(1);
  }
}

clearSeeders();

