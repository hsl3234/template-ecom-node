import { Promocode } from '../../models/Promocode/index.js';

/**
 * Seeder для заполнения промокодов
 */
export const seeder = {
  name: 'PromocodeSeeder',

  /**
   * Выполнение seeder
   * @param {boolean} force - Принудительное выполнение
   */
  async run(force = false) {
    const promocodeModel = new Promocode();
    const Model = promocodeModel.getModel();

    if (force) {
      const deletedCount = await Model.countDocuments();
      await Model.deleteMany({});
      console.log(`🗑️  Удалено ${deletedCount} существующих промокодов`);
    } else {
      const existingCount = await Model.countDocuments();
      if (existingCount > 0) {
        console.log(`⚠️  В базе уже есть ${existingCount} промокодов. Пропускаем заполнение.`);
        return;
      }
    }

    const promocodes = [
      {
        code: 'WELCOME10',
        name: 'Скидка для новых клиентов',
        description: 'Скидка 10% для новых покупателей',
        discountType: 'percentage',
        discountValue: 10,
        minOrderAmount: 1000,
        maxDiscount: 5000,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 год
        usageLimit: null,
        isActive: true,
      },
      {
        code: 'SUMMER2024',
        name: 'Летняя акция',
        description: 'Скидка 15% на все товары',
        discountType: 'percentage',
        discountValue: 15,
        minOrderAmount: 5000,
        maxDiscount: 10000,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000), // 6 месяцев
        usageLimit: 1000,
        isActive: true,
      },
      {
        code: 'FIXED500',
        name: 'Фиксированная скидка',
        description: 'Скидка 500 рублей',
        discountType: 'fixed',
        discountValue: 500,
        minOrderAmount: 3000,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 3 месяца
        usageLimit: 500,
        isActive: true,
      },
      {
        code: 'NEWYEAR25',
        name: 'Новогодняя акция',
        description: 'Большая скидка 25%',
        discountType: 'percentage',
        discountValue: 25,
        minOrderAmount: 10000,
        maxDiscount: 15000,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 2 месяца
        usageLimit: 200,
        isActive: true,
      },
    ];

    try {
      await Model.insertMany(promocodes);
      console.log(`✅ Создано ${promocodes.length} промокодов`);
    } catch (error) {
      console.error('❌ Ошибка при создании промокодов:', error);
      throw error;
    }
  },
};

