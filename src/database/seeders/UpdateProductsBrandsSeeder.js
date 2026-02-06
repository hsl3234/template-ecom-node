import { Product } from '../../models/Product/index.js';

/**
 * Seeder для обновления поля brand у существующих товаров
 */
export const seeder = {
  name: 'UpdateProductsBrandsSeeder',

  /**
   * Выполнение seeder
   */
  async run(force = false) {
    const productModel = new Product();
    const Model = productModel.getModel();
    const products = await Model.find({
      $or: [
        { brand: { $exists: false } },
        { brand: null },
        { brand: '' },
        { brand: 'Unknown' }
      ]
    });
    const productsToUpdate = products.filter(p => 
      !p.brand || 
      p.brand === '' || 
      p.brand === 'Unknown' ||
      !p.brand.trim()
    );

    if (productsToUpdate.length === 0) {
      console.log('✅ Все товары уже имеют корректные бренды');
      return;
    }

    console.log(`🔄 Найдено ${productsToUpdate.length} товаров без брендов. Обновление...`);
    const brandMapping = {
      'samsung': 'Samsung',
      'galaxy': 'Samsung',
      'PHONE-SAM': 'Samsung',
      'STORAGE-SAM': 'Samsung',
      'apple': 'Apple',
      'macbook': 'Apple',
      'ipad': 'Apple',
      'iphone': 'Apple',
      'watch': 'Apple',
      'magsafe': 'Apple',
      'LAPTOP-APPLE': 'Apple',
      'TABLET-APPLE': 'Apple',
      'WEARABLE-APPLE': 'Apple',
      'CHARGER-APPLE': 'Apple',
      'sony': 'Sony',
      'playstation': 'Sony',
      'AUDIO-SONY': 'Sony',
      'GAME-SONY': 'Sony',
      'canon': 'Canon',
      'eos': 'Canon',
      'CAMERA-CANON': 'Canon',
      'lg': 'LG',
      'ultrawide': 'LG',
      'MONITOR-LG': 'LG',
      'keychron': 'Keychron',
      'KEYBOARD-KEYCHRON': 'Keychron',
      'logitech': 'Logitech',
      'MOUSE-LOGITECH': 'Logitech',
      'WEBCAM-LOGITECH': 'Logitech',
      'asus': 'ASUS',
      'NETWORK-ASUS': 'ASUS',
      'hp': 'HP',
      'laserjet': 'HP',
      'PRINTER-HP': 'HP',
    };

    let updatedCount = 0;

    for (const product of productsToUpdate) {
      let brand = null;
      const nameLower = product.name.toLowerCase();
      const skuUpper = product.sku ? product.sku.toUpperCase() : '';
      for (const [key, brandName] of Object.entries(brandMapping)) {
        if (nameLower.includes(key.toLowerCase()) || skuUpper.includes(key.toUpperCase())) {
          brand = brandName;
          break;
        }
      }
      if (!brand) {
        brand = 'Unknown';
      }
      product.brand = brand;
      await product.save();
      updatedCount++;
      
      console.log(`  ✓ Обновлен товар "${product.name}" → бренд: ${brand}`);
    }

    console.log(`✅ Обновлено ${updatedCount} товаров`);
  },

  /**
   * Очистка данных seeder'а (не требуется для обновления)
   */
  async clear() {
    console.log('ℹ️  Этот seeder только обновляет данные, очистка не требуется');
  }
};

