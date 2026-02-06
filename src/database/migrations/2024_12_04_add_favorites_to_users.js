import mongoose from 'mongoose';

/**
 * Миграция: добавление поля favorites в коллекцию users
 */
export const migration = {
  name: '2024_12_04_add_favorites_to_users',

  /**
   * Выполнение миграции
   */
  async up() {
    const db = mongoose.connection.db;
    await db.collection('users').updateMany(
      { favorites: { $exists: false } },
      { $set: { favorites: [] } }
    );

    console.log('✅ Поле favorites добавлено в коллекцию users');
  },

  /**
   * Откат миграции
   */
  async down() {
    const db = mongoose.connection.db;
    
    try {
      await db.collection('users').updateMany(
        {},
        { $unset: { favorites: '' } }
      );
      console.log('✅ Поле favorites удалено из коллекции users');
    } catch (error) {
      console.log('⚠️  Ошибка при откате миграции:', error.message);
    }
  },
};

