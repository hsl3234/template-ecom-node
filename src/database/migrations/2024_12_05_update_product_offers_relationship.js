import mongoose from 'mongoose';

/**
 * Миграция: изменение связи между Product и ProductOffer
 * Теперь товары содержат ссылки на офферы (как в 1С-Битрикс)
 */
export const migration = {
  name: '2024_12_05_update_product_offers_relationship',

  /**
   * Выполнение миграции
   */
  async up() {
    const db = mongoose.connection.db;
    await db.collection('products').updateMany(
      { offers: { $exists: false } },
      { $set: { offers: [] } }
    );
    try {
      await db.collection('products').createIndex({ offers: 1 });
    } catch (error) {
      console.log('Индекс для offers уже существует или ошибка:', error.message);
    }
    const offers = await db.collection('productoffers').find({}).toArray();
    let updatedProducts = 0;
    const offersByProduct = new Map();
    for (const offer of offers) {
      const productIds = Array.isArray(offer.productId) ? offer.productId : [offer.productId];
      for (const productId of productIds) {
        const productIdKey = productId?.toString() || productId;
        
        if (!offersByProduct.has(productIdKey)) {
          offersByProduct.set(productIdKey, []);
        }
        offersByProduct.get(productIdKey).push(offer._id);
      }
    }
    for (const [productIdKey, offerIds] of offersByProduct.entries()) {
      let productObjectId;
      try {
        productObjectId = new mongoose.Types.ObjectId(productIdKey);
      } catch (error) {
        console.log(`⚠️  Пропущен невалидный productId: ${productIdKey}`);
        continue;
      }

      const result = await db.collection('products').updateOne(
        { 
          _id: productObjectId,
        },
        { 
          $set: { offers: offerIds },
          $unset: { hasOffers: '' }
        }
      );

      if (result.modifiedCount > 0) {
        updatedProducts++;
      }
    }
    const allProductsWithOffers = await db.collection('products').find({
      $and: [
        { offers: { $exists: true } },
        { offers: { $ne: null } }
      ]
    }).toArray();
    const productsWithSingleOffer = allProductsWithOffers.filter(
      product => product.offers && !Array.isArray(product.offers)
    );

    for (const product of productsWithSingleOffer) {
      if (product.offers && !Array.isArray(product.offers)) {
        await db.collection('products').updateOne(
          { _id: product._id },
          { $set: { offers: [product.offers] } }
        );
        updatedProducts++;
      }
    }
    await db.collection('products').updateMany(
      {
        $or: [
          { offers: { $exists: false } },
          { offers: null },
        ]
      },
      { $set: { offers: [] } }
    );
    await db.collection('products').updateMany(
      { hasOffers: { $exists: true } },
      { $unset: { hasOffers: '' } }
    );
    const allOffers = await db.collection('productoffers').find({}).toArray();
    const offersWithArray = allOffers.filter(offer => Array.isArray(offer.productId));

    let updatedOffers = 0;

    for (const offer of offersWithArray) {
      if (Array.isArray(offer.productId) && offer.productId.length > 0) {
        let firstProductId = offer.productId[0];
        try {
          if (typeof firstProductId === 'string') {
            firstProductId = new mongoose.Types.ObjectId(firstProductId);
          }
        } catch (error) {
          console.log(`⚠️  Пропущен невалидный productId в оффере ${offer._id}: ${offer.productId[0]}`);
          continue;
        }
        await db.collection('productoffers').updateOne(
          { _id: offer._id },
          { $set: { productId: firstProductId } }
        );
        updatedOffers++;
        for (let i = 1; i < offer.productId.length; i++) {
          let productObjectId;
          try {
            productObjectId = typeof offer.productId[i] === 'string' 
              ? new mongoose.Types.ObjectId(offer.productId[i]) 
              : offer.productId[i];
          } catch (error) {
            console.log(`⚠️  Пропущен невалидный productId: ${offer.productId[i]}`);
            continue;
          }
          const product = await db.collection('products').findOne({ _id: productObjectId });
          if (!product) {
            console.log(`⚠️  Товар с _id ${productObjectId} не найден`);
            continue;
          }

          const currentOffers = Array.isArray(product?.offers) ? product.offers : (product?.offers ? [product.offers] : []);
          const offerIdStr = offer._id.toString();
          const currentOffersStr = currentOffers.map(id => id.toString());
          
          if (!currentOffersStr.includes(offerIdStr)) {
            currentOffers.push(offer._id);
          }
          
          await db.collection('products').updateOne(
            { _id: productObjectId },
            { $set: { offers: currentOffers } }
          );
        }
      }
    }

    console.log(`✅ Обновлено ${updatedProducts} товаров: добавлены ссылки на офферы`);
    console.log(`✅ Обновлено ${updatedOffers} офферов: productId преобразован из массива в единичное значение`);
    console.log('✅ Поле hasOffers удалено из всех товаров');
  },

  /**
   * Откат миграции
   */
  async down() {
    const db = mongoose.connection.db;
    const productsWithOffers = await db.collection('products').find({
      offers: { $exists: true, $ne: null }
    }).toArray();

    for (const product of productsWithOffers) {
      const hasOffers = Array.isArray(product.offers) 
        ? product.offers.length > 0 
        : !!product.offers;
        
      await db.collection('products').updateOne(
        { _id: product._id },
        { $set: { hasOffers } }
      );
    }

    console.log('✅ Откат: восстановлено поле hasOffers на основе offers');
  },
};

