import mongoose from 'mongoose';

/**
 * Миграция: добавление полей phone и address в коллекцию users
 */
export const migration = {
  name: '2024_12_04_add_user_contact_fields',

  /**
   * Выполнение миграции
   */
  async up() {
    const db = mongoose.connection.db;
    await db.collection('users').updateMany(
      { phone: { $exists: false } },
      { $set: { phone: null } }
    );

    await db.collection('users').updateMany(
      { address: { $exists: false } },
      { $set: { address: null } }
    );

    console.log('✅ Поля phone и address добавлены в коллекцию users');
  },

  /**
   * Откат миграции
   */
  async down() {
    const db = mongoose.connection.db;
    
    try {
      await db.collection('users').updateMany(
        {},
        { $unset: { phone: '', address: '' } }
      );
      console.log('✅ Поля phone и address удалены из коллекции users');
    } catch (error) {
      console.log('⚠️  Ошибка при откате миграции:', error.message);
    }
  },
};

