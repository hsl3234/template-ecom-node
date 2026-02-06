import mongoose from 'mongoose';

/**
 * Миграция: добавление полей views, isPromo, brand в коллекцию products
 */
export const migration = {
  name: '2024_12_04_add_product_fields',

  /**
   * Выполнение миграции
   */
  async up() {
    const db = mongoose.connection.db;
    await db.collection('products').createIndex({ views: -1 });
    await db.collection('products').createIndex({ isPromo: 1 });
    await db.collection('products').createIndex({ brand: 1 });
    await db.collection('products').updateMany(
      { views: { $exists: false } },
      { $set: { views: 0, isPromo: false } }
    );

    console.log('✅ Поля views, isPromo, brand добавлены в коллекцию products');
  },

  /**
   * Откат миграции
   */
  async down() {
    const db = mongoose.connection.db;
    
    try {
      await db.collection('products').updateMany(
        {},
        { $unset: { views: '', isPromo: '', promoDescription: '', brand: '' } }
      );
      await db.collection('products').dropIndex('views_-1');
      await db.collection('products').dropIndex('isPromo_1');
      await db.collection('products').dropIndex('brand_1');
      console.log('✅ Поля views, isPromo, brand удалены из коллекции products');
    } catch (error) {
      console.log('⚠️  Ошибка при откате миграции:', error.message);
    }
  },
};

