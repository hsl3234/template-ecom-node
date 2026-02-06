import mongoose from 'mongoose';

/**
 * Миграция: создание коллекции товаров
 */
export const migration = {
  name: '2024_12_04_create_products_collection',

  /**
   * Выполнение миграции
   */
  async up() {
    const db = mongoose.connection.db;
    const collection = db.collection('products');
    try {
      const indexes = await collection.indexes();
      const skuIndex = indexes.find(idx => idx.name === 'sku_1' || (idx.key && idx.key.sku));
      if (skuIndex && (!skuIndex.sparse || !skuIndex.unique)) {
        try {
          await collection.dropIndex('sku_1');
          console.log('🔄 Старый индекс sku удален для обновления');
        } catch (error) {
        }
      }
      await collection.createIndex({ sku: 1 }, { unique: true, sparse: true, name: 'sku_1' });
      console.log('✅ Индекс sku создан/обновлен');
    } catch (error) {
      if (error.code === 86 || error.codeName === 'IndexKeySpecsConflict') {
        console.log('ℹ️  Индекс sku уже существует');
      } else {
        throw error;
      }
    }
    try {
      await collection.createIndex({ category: 1 });
      await collection.createIndex({ warehouse: 1 });
      await collection.createIndex({ isAvailable: 1 });
      await collection.createIndex({ createdAt: -1 });
      console.log('✅ Остальные индексы для коллекции products созданы');
    } catch (error) {
      console.log('⚠️  Некоторые индексы уже существуют');
    }
  },

  /**
   * Откат миграции
   */
  async down() {
    const db = mongoose.connection.db;
    
    try {
      await db.collection('products').dropIndexes();
      console.log('✅ Индексы коллекции products удалены');
    } catch (error) {
      console.log('⚠️  Индексы уже удалены или не существуют');
    }
  },
};

