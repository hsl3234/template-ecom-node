import { ProductOffer } from '../../models/ProductOffer/index.js';
import { Product } from '../../models/Product/index.js';

/**
 * Seeder для заполнения торговых предложений (вариаций товаров)
 */
export const seeder = {
  name: 'ProductOfferSeeder',

  /**
   * Выполнение seeder
   * @param {boolean} force - Принудительное выполнение (удалить старые данные)
   */
  async run(force = false) {
    const productOfferModel = new ProductOffer();
    const OfferModel = productOfferModel.getModel();
    const productModel = new Product();
    const ProductModel = productModel.getModel();

    if (force) {
      const deletedCount = await OfferModel.countDocuments();
      await OfferModel.deleteMany({});
      console.log(`🗑️  Удалено ${deletedCount} существующих вариаций`);
    } else {
      const existingCount = await OfferModel.countDocuments();
      if (existingCount > 0) {
        console.log(`⚠️  В базе уже есть ${existingCount} вариаций. Пропускаем заполнение.`);
        console.log(`💡 Используйте --force для принудительного пересоздания данных`);
        return;
      }
    }

    const products = await ProductModel.find({}).limit(10);

    if (products.length === 0) {
      console.log('⚠️  Нет товаров для создания вариаций. Сначала запустите ProductSeeder.');
      return;
    }

    let createdCount = 0;

    for (const product of products) {
      const shouldCreateOffers = Math.random() > 0.5;

      if (shouldCreateOffers) {
        const colors = ['красный', 'синий', 'черный', 'белый'];
        const sizes = ['S', 'M', 'L', 'XL'];
        const numOffers = Math.floor(Math.random() * 3) + 2;
        const offerIds = [];

        for (let i = 0; i < numOffers; i++) {
          const color = colors[Math.floor(Math.random() * colors.length)];
          const size = sizes[Math.floor(Math.random() * sizes.length)];
          const priceVariation = product.price * (0.9 + Math.random() * 0.2);
          const offerPrice = Math.round(priceVariation / 100) * 100;
          const offerSku = `${product.sku}-${color.substring(0, 3).toUpperCase()}-${size}`;

          try {
            const offerData = {
              productId: product._id,
              sku: offerSku,
              name: `${product.name} (${color}, ${size})`,
              attributes: new Map([
                ['цвет', color],
                ['размер', size],
              ]),
              price: offerPrice,
              quantity: Math.floor(Math.random() * 50) + 10,
              isAvailable: true,
            };

            const offer = await OfferModel.create(offerData);
            offerIds.push(offer._id);
            createdCount++;
          } catch (error) {
            if (error.code !== 11000) {
              console.error(`Ошибка при создании вариации ${offerSku}:`, error.message);
            }
          }
        }

        if (offerIds.length > 0) {
          await ProductModel.updateOne(
            { _id: product._id },
            { 
              $set: { offers: offerIds },
              $unset: { price: '' }
            }
          );
        }
      }
    }

    console.log(`✅ Создано ${createdCount} вариаций товаров`);
    console.log('✅ Сидер для вариаций товаров выполнен успешно');
  },
};

