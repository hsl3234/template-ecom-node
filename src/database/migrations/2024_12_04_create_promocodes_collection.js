import mongoose from 'mongoose';

/**
 * Миграция: создание коллекции промокодов
 */
export const migration = {
  name: '2024_12_04_create_promocodes_collection',

  /**
   * Выполнение миграции
   */
  async up() {
    const db = mongoose.connection.db;
    await db.collection('promocodes').createIndex({ code: 1 }, { unique: true });
    await db.collection('promocodes').createIndex({ isActive: 1 });
    await db.collection('promocodes').createIndex({ validFrom: 1, validUntil: 1 });

    console.log('✅ Индексы для коллекции promocodes созданы');
  },

  /**
   * Откат миграции
   */
  async down() {
    const db = mongoose.connection.db;
    
    try {
      await db.collection('promocodes').dropIndexes();
      console.log('✅ Индексы коллекции promocodes удалены');
    } catch (error) {
      console.log('⚠️  Индексы уже удалены или не существуют');
    }
  },
};

