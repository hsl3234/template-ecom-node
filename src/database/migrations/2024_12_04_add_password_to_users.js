import mongoose from 'mongoose';

/**
 * Миграция: добавление поля password в коллекцию users
 */
export const migration = {
  name: '2024_12_04_add_password_to_users',

  /**
   * Выполнение миграции
   */
  async up() {
    const db = mongoose.connection.db;
    await db.collection('users').updateMany(
      { password: { $exists: false } },
      { $set: { password: null } }
    );

    console.log('✅ Поле password добавлено в коллекцию users');
  },

  /**
   * Откат миграции
   */
  async down() {
    const db = mongoose.connection.db;
    
    try {
      await db.collection('users').updateMany(
        {},
        { $unset: { password: '' } }
      );
      console.log('✅ Поле password удалено из коллекции users');
    } catch (error) {
      console.log('⚠️  Ошибка при откате миграции:', error.message);
    }
  },
};

