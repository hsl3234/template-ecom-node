import { Product } from '../../models/Product/index.js';

/**
 * Seeder для заполнения товаров тестовыми данными
 */
export const seeder = {
  name: 'ProductSeeder',

  /**
   * Выполнение seeder
   * @param {boolean} force - Принудительное выполнение (удалить старые данные)
   */
  async run(force = false) {
    const productModel = new Product();
    const Model = productModel.getModel();

    // Если принудительное выполнение - удаляем старые товары
    if (force) {
      const deletedCount = await Model.countDocuments();
      await Model.deleteMany({});
      console.log(`🗑️  Удалено ${deletedCount} существующих товаров`);
    } else {
      // Проверяем, есть ли уже товары
      const existingCount = await Model.countDocuments();
      if (existingCount > 0) {
        console.log(`⚠️  В базе уже есть ${existingCount} товаров. Пропускаем заполнение.`);
        console.log(`💡 Используйте --force для принудительного пересоздания данных`);
        return;
      }
    }

    const products = [
      {
        name: 'Смартфон Samsung Galaxy S23',
        sku: 'PHONE-SAM-S23-256',
        description: 'Смартфон Samsung Galaxy S23, 256 ГБ, черный',
        price: 69999,
        quantity: 25,
        warehouse: 'main',
        isAvailable: true,
        category: 'electronics',
        tags: ['смартфон', 'samsung', 'android'],
        views: 150,
        isPromo: true,
        promoDescription: 'Хит продаж! Скидка 10%',
        brand: 'Samsung',
      },
      {
        name: 'Ноутбук MacBook Pro 14"',
        sku: 'LAPTOP-APPLE-MBP14-512',
        description: 'Ноутбук Apple MacBook Pro 14", 512 ГБ SSD, M2 Pro',
        price: 199999,
        quantity: 8,
        warehouse: 'main',
        isAvailable: true,
        category: 'electronics',
        tags: ['ноутбук', 'apple', 'macbook'],
        views: 230,
        isPromo: false,
        brand: 'Apple',
      },
      {
        name: 'Наушники Sony WH-1000XM5',
        sku: 'AUDIO-SONY-WH1000XM5',
        description: 'Беспроводные наушники Sony WH-1000XM5 с шумоподавлением',
        price: 29999,
        quantity: 42,
        warehouse: 'secondary',
        isAvailable: true,
        category: 'audio',
        tags: ['наушники', 'sony', 'беспроводные'],
        views: 180,
        isPromo: true,
        promoDescription: 'Акция! Лучшее предложение',
        brand: 'Sony',
      },
      {
        name: 'Планшет iPad Air',
        sku: 'TABLET-APPLE-IPAD-AIR-256',
        description: 'Планшет Apple iPad Air, 10.9", 256 ГБ',
        price: 69999,
        quantity: 15,
        warehouse: 'warehouse_1',
        isAvailable: true,
        category: 'electronics',
        tags: ['планшет', 'apple', 'ipad'],
        views: 95,
        isPromo: false,
        brand: 'Apple',
      },
      {
        name: 'Умные часы Apple Watch Series 9',
        sku: 'WEARABLE-APPLE-WATCH-S9-45',
        description: 'Умные часы Apple Watch Series 9, 45 мм, GPS',
        price: 49999,
        quantity: 30,
        warehouse: 'store',
        isAvailable: true,
        category: 'wearables',
        tags: ['часы', 'apple', 'smartwatch'],
        views: 145,
        isPromo: true,
        promoDescription: 'Специальная цена',
        brand: 'Apple',
      },
      {
        name: 'Фотокамера Canon EOS R6',
        sku: 'CAMERA-CANON-EOS-R6',
        description: 'Беззеркальная камера Canon EOS R6 с объективом 24-105mm',
        price: 249999,
        quantity: 5,
        warehouse: 'main',
        isAvailable: true,
        category: 'photography',
        tags: ['камера', 'canon', 'фото'],
        views: 75,
        isPromo: false,
        brand: 'Canon',
      },
      {
        name: 'Игровая консоль PlayStation 5',
        sku: 'GAME-SONY-PS5-825',
        description: 'Игровая консоль Sony PlayStation 5, 825 ГБ SSD',
        price: 49999,
        quantity: 0,
        warehouse: 'secondary',
        isAvailable: false,
        category: 'gaming',
        tags: ['консоль', 'playstation', 'игры'],
        views: 320,
        isPromo: false,
        brand: 'Sony',
      },
      {
        name: 'Монитор LG UltraWide 34"',
        sku: 'MONITOR-LG-34UW-4K',
        description: 'Монитор LG 34" UltraWide, 4K, изогнутый',
        price: 89999,
        quantity: 12,
        warehouse: 'warehouse_2',
        isAvailable: true,
        category: 'monitors',
        tags: ['монитор', 'lg', 'ultrawide'],
        views: 110,
        isPromo: false,
        brand: 'LG',
      },
      {
        name: 'Клавиатура механическая Keychron K2',
        sku: 'KEYBOARD-KEYCHRON-K2-RGB',
        description: 'Механическая клавиатура Keychron K2, RGB подсветка',
        price: 8999,
        quantity: 58,
        warehouse: 'store',
        isAvailable: true,
        category: 'accessories',
        tags: ['клавиатура', 'механическая', 'rgb'],
        views: 85,
        isPromo: false,
        brand: 'Keychron',
      },
      {
        name: 'Мышь беспроводная Logitech MX Master 3',
        sku: 'MOUSE-LOGITECH-MX-MASTER-3',
        description: 'Беспроводная мышь Logitech MX Master 3 для профессионалов',
        price: 7999,
        quantity: 67,
        warehouse: 'main',
        isAvailable: true,
        category: 'accessories',
        tags: ['мышь', 'logitech', 'беспроводная'],
        views: 125,
        isPromo: true,
        promoDescription: 'Лучшая цена',
        brand: 'Logitech',
      },
      {
        name: 'Внешний SSD диск Samsung T7 1TB',
        sku: 'STORAGE-SAM-T7-1TB',
        description: 'Внешний SSD диск Samsung T7, 1 ТБ, USB 3.2',
        price: 12999,
        quantity: 35,
        warehouse: 'secondary',
        isAvailable: true,
        category: 'storage',
        tags: ['ssd', 'samsung', 'внешний'],
        views: 95,
        isPromo: false,
        brand: 'Samsung',
      },
      {
        name: 'Роутер ASUS RT-AX86U',
        sku: 'NETWORK-ASUS-RT-AX86U',
        description: 'Wi-Fi роутер ASUS RT-AX86U, AX5700, Wi-Fi 6',
        price: 19999,
        quantity: 20,
        warehouse: 'warehouse_1',
        isAvailable: true,
        category: 'networking',
        tags: ['роутер', 'asus', 'wifi6'],
        views: 70,
        isPromo: false,
        brand: 'ASUS',
      },
      {
        name: 'Принтер лазерный HP LaserJet Pro',
        sku: 'PRINTER-HP-LJ-PRO-M404',
        description: 'Лазерный принтер HP LaserJet Pro M404dn',
        price: 24999,
        quantity: 7,
        warehouse: 'main',
        isAvailable: true,
        category: 'office',
        tags: ['принтер', 'hp', 'лазерный'],
        views: 60,
        isPromo: false,
        brand: 'HP',
      },
      {
        name: 'Веб-камера Logitech C920',
        sku: 'WEBCAM-LOGITECH-C920',
        description: 'Веб-камера Logitech C920 HD Pro, Full HD 1080p',
        price: 5999,
        quantity: 43,
        warehouse: 'store',
        isAvailable: true,
        category: 'accessories',
        tags: ['веб-камера', 'logitech', 'hd'],
        views: 140,
        isPromo: false,
        brand: 'Logitech',
      },
      {
        name: 'Зарядное устройство беспроводное Apple MagSafe',
        sku: 'CHARGER-APPLE-MAGSAFE',
        description: 'Беспроводное зарядное устройство Apple MagSafe',
        price: 3499,
        quantity: 89,
        warehouse: 'secondary',
        isAvailable: true,
        category: 'accessories',
        tags: ['зарядка', 'apple', 'magsafe'],
        views: 200,
        isPromo: true,
        promoDescription: 'Популярный товар',
        brand: 'Apple',
      },
    ];

    try {
      await Model.insertMany(products);
      console.log(`✅ Создано ${products.length} товаров`);
    } catch (error) {
      console.error('❌ Ошибка при создании товаров:', error);
      throw error;
    }
  },
};

