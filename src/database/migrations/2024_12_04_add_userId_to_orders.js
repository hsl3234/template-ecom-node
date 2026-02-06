import mongoose from 'mongoose';

/**
 * Миграция: добавление поля userId в коллекцию orders
 */
export const migration = {
  name: '2024_12_04_add_userId_to_orders',

  /**
   * Выполнение миграции
   */
  async up() {
    const db = mongoose.connection.db;
    await db.collection('orders').updateMany(
      { userId: { $exists: false } },
      { $set: { userId: null } }
    );
    await db.collection('orders').createIndex({ userId: 1 });

    console.log('✅ Поле userId добавлено в коллекцию orders');
  },

  /**
   * Откат миграции
   */
  async down() {
    const db = mongoose.connection.db;
    
    try {
      await db.collection('orders').updateMany(
        {},
        { $unset: { userId: '' } }
      );
      await db.collection('orders').dropIndex('userId_1');
      console.log('✅ Поле userId удалено из коллекции orders');
    } catch (error) {
      console.log('⚠️  Ошибка при откате миграции:', error.message);
    }
  },
};

