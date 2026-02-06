import mongoose from 'mongoose';

/**
 * Миграция: создание коллекции торговых предложений (вариаций товаров)
 */
export const migration = {
  name: '2024_12_05_create_product_offers_collection',

  /**
   * Выполнение миграции
   */
  async up() {
    const db = mongoose.connection.db;
    await db.collection('productoffers').createIndex({ sku: 1 }, { unique: true });
    await db.collection('productoffers').createIndex({ productId: 1, sku: 1 });
    await db.collection('productoffers').createIndex({ productId: 1 });
    await db.collection('productoffers').createIndex({ isAvailable: 1 });

    console.log('✅ Индексы для коллекции productoffers созданы');
  },

  /**
   * Откат миграции
   */
  async down() {
    const db = mongoose.connection.db;
    
    try {
      await db.collection('productoffers').dropIndexes();
      console.log('✅ Индексы коллекции productoffers удалены');
    } catch (error) {
      console.log('⚠️  Индексы уже удалены или не существуют');
    }
  },
};



