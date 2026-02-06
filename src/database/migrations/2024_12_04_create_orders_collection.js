import mongoose from 'mongoose';

/**
 * Миграция: создание коллекции заказов
 */
export const migration = {
  name: '2024_12_04_create_orders_collection',

  /**
   * Выполнение миграции
   */
  async up() {
    const db = mongoose.connection.db;
    await db.collection('orders').createIndex({ orderNumber: 1 }, { unique: true });
    await db.collection('orders').createIndex({ status: 1 });
    await db.collection('orders').createIndex({ 'customer.email': 1 });
    await db.collection('orders').createIndex({ createdAt: -1 });

    console.log('✅ Индексы для коллекции orders созданы');
  },

  /**
   * Откат миграции
   */
  async down() {
    const db = mongoose.connection.db;
    
    try {
      await db.collection('orders').dropIndexes();
      console.log('✅ Индексы коллекции orders удалены');
    } catch (error) {
      console.log('⚠️  Индексы уже удалены или не существуют');
    }
  },
};

