import mongoose from 'mongoose';
import { createSlug } from '../../utils/transliterate.js';
import { Product } from '../../models/Product/index.js';

/**
 * Миграция: добавление поля slug в коллекцию products
 */
export const migration = {
  name: '2024_12_04_add_slug_to_products',

  /**
   * Выполнение миграции
   */
  async up() {
    const db = mongoose.connection.db;
    const productModel = new Product();
    const ProductModel = productModel.getModel();
    try {
      await db.collection('products').createIndex({ slug: 1 }, { unique: true, sparse: true });
      console.log('✅ Индекс для slug создан');
    } catch (error) {
      console.log('⚠️  Индекс для slug уже существует');
    }
    const products = await ProductModel.find({ $or: [{ slug: { $exists: false } }, { slug: null }, { slug: '' }] });
    for (const product of products) {
      if (product.name) {
        let baseSlug = createSlug(product.name);
        let slug = baseSlug;
        let counter = 1;
        while (await ProductModel.findOne({ slug, _id: { $ne: product._id } })) {
          slug = `${baseSlug}-${counter}`;
          counter++;
        }
        
        product.slug = slug;
        await product.save();
      }
    }

    console.log(`✅ Сгенерировано slug для ${products.length} товаров`);
  },

  /**
   * Откат миграции
   */
  async down() {
    const db = mongoose.connection.db;
    
    try {
      await db.collection('products').updateMany({}, { $unset: { slug: '' } });
      await db.collection('products').dropIndex('slug_1');
      console.log('✅ Поле slug удалено из коллекции products');
    } catch (error) {
      console.log('⚠️  Ошибка при откате миграции:', error.message);
    }
  },
};

