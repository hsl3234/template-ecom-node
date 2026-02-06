import mongoose from 'mongoose';

/**
 * Миграция: создание коллекции местоположений (городов)
 */
export const migration = {
  name: '2024_12_05_create_locations_collection',

  /**
   * Выполнение миграции
   */
  async up() {
    const db = mongoose.connection.db;
    await db.collection('locations').createIndex({ code: 1 }, { unique: true });
    await db.collection('locations').createIndex({ name: 1 }, { unique: true });
    await db.collection('locations').createIndex({ isActive: 1 });

    console.log('✅ Индексы для коллекции locations созданы');
  },

  /**
   * Откат миграции
   */
  async down() {
    const db = mongoose.connection.db;
    
    try {
      await db.collection('locations').dropIndexes();
      console.log('✅ Индексы коллекции locations удалены');
    } catch (error) {
      console.log('⚠️  Индексы уже удалены или не существуют');
    }
  },
};



