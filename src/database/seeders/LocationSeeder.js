import { Location } from '../../models/Location/index.js';

/**
 * Seeder для заполнения базовых городов
 */
export const seeder = {
  name: 'LocationSeeder',

  /**
   * Выполнение seeder
   * @param {boolean} force - Принудительное выполнение (удалить старые данные)
   */
  async run(force = false) {
    const locationModel = new Location();
    const Model = locationModel.getModel();

    if (force) {
      const deletedCount = await Model.countDocuments();
      await Model.deleteMany({});
      console.log(`🗑️  Удалено ${deletedCount} существующих городов`);
    } else {
      const existingCount = await Model.countDocuments();
      if (existingCount > 0) {
        console.log(`⚠️  В базе уже есть ${existingCount} городов. Пропускаем заполнение.`);
        console.log(`💡 Используйте --force для принудительного пересоздания данных`);
        return;
      }
    }

    const locations = [
      {
        name: 'Москва',
        code: 'MSK',
        region: 'Московская область',
        country: 'Россия',
        latitude: 55.7558,
        longitude: 37.6173,
        isActive: true,
      },
      {
        name: 'Санкт-Петербург',
        code: 'SPB',
        region: 'Ленинградская область',
        country: 'Россия',
        latitude: 59.9343,
        longitude: 30.3351,
        isActive: true,
      },
      {
        name: 'Новосибирск',
        code: 'NSK',
        region: 'Новосибирская область',
        country: 'Россия',
        latitude: 55.0084,
        longitude: 82.9357,
        isActive: true,
      },
      {
        name: 'Екатеринбург',
        code: 'EKB',
        region: 'Свердловская область',
        country: 'Россия',
        latitude: 56.8431,
        longitude: 60.6454,
        isActive: true,
      },
      {
        name: 'Казань',
        code: 'KZN',
        region: 'Республика Татарстан',
        country: 'Россия',
        latitude: 55.8304,
        longitude: 49.0661,
        isActive: true,
      },
    ];

    for (const locationData of locations) {
      const existingLocation = await Model.findOne({ code: locationData.code });
      if (!existingLocation) {
        await Model.create(locationData);
        console.log(`✅ Город ${locationData.name} добавлен`);
      } else {
        console.log(`⏭️  Город ${locationData.name} уже существует`);
      }
    }

    console.log('✅ Сидер для городов выполнен успешно');
  },
};

