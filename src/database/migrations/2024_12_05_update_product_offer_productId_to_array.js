import mongoose from 'mongoose';

/**
 * Миграция: изменение productId в ProductOffer на массив (множественный выбор)
 */
export const migration = {
  name: '2024_12_05_update_product_offer_productId_to_array',

  /**
   * Выполнение миграции
   */
  async up() {
    const db = mongoose.connection.db;
    const offers = await db.collection('productoffers').find({
      productId: { $exists: true, $not: { $type: 'array' } }
    }).toArray();

    let updatedCount = 0;
    for (const offer of offers) {
      if (!Array.isArray(offer.productId)) {
        await db.collection('productoffers').updateOne(
          { _id: offer._id },
          { $set: { productId: [offer.productId] } }
        );
        updatedCount++;
      }
    }

    console.log(`✅ Обновлено ${updatedCount} записей ProductOffer: productId преобразован в массив`);
  },

  /**
   * Откат миграции
   */
  async down() {
    const db = mongoose.connection.db;
    const offers = await db.collection('productoffers').find({
      productId: { $exists: true, $type: 'array' }
    }).toArray();

    let updatedCount = 0;
    for (const offer of offers) {
      if (Array.isArray(offer.productId) && offer.productId.length > 0) {
        await db.collection('productoffers').updateOne(
          { _id: offer._id },
          { $set: { productId: offer.productId[0] } }
        );
        updatedCount++;
      }
    }

    console.log(`✅ Откат: обновлено ${updatedCount} записей ProductOffer: productId преобразован в единичное значение`);
  },
};

