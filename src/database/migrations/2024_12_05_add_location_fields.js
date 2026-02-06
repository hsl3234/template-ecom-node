import mongoose from 'mongoose';

/**
 * Миграция: добавление полей для поддержки местоположений и вариаций
 */
export const migration = {
  name: '2024_12_05_add_location_fields',

  /**
   * Выполнение миграции
   */
  async up() {
    const db = mongoose.connection.db;
    await db.collection('users').updateMany(
      { locationId: { $exists: false } },
      { $set: { locationId: null } }
    );
    await db.collection('users').createIndex({ locationId: 1 });
    await db.collection('products').updateMany(
      { locationPrices: { $exists: false } },
      { $set: { locationPrices: {}, hasOffers: false } }
    );
    await db.collection('orders').updateMany(
      { locationId: { $exists: false } },
      { $set: { locationId: null } }
    );
    await db.collection('orders').createIndex({ locationId: 1 });
    console.log('✅ Поля для поддержки местоположений и вариаций добавлены');
  },

  /**
   * Откат миграции
   */
  async down() {
    const db = mongoose.connection.db;
    try {
      await db.collection('users').dropIndex('locationId_1');
      await db.collection('orders').dropIndex('locationId_1');
      
      console.log('✅ Поля для поддержки местоположений удалены');
    } catch (error) {
      console.log('⚠️  Индексы уже удалены или не существуют');
    }
  },
};



