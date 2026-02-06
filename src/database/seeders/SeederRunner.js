import mongoose from 'mongoose';

/**
 * Система seeders для заполнения базы данных
 * Аналог Laravel Seeders
 * Применяется принцип Single Responsibility (SOLID)
 */
export class SeederRunner {
  constructor() {
    this.seedersCollection = 'seeders';
  }

  /**
   * Создать коллекцию для отслеживания seeders
   * @returns {Promise<void>}
   */
  async ensureSeedersCollection() {
    try {
      const db = mongoose.connection.db;
      const collections = await db.listCollections({ name: this.seedersCollection }).toArray();
      
      if (collections.length === 0) {
        await db.createCollection(this.seedersCollection);
        console.log('✅ Коллекция seeders создана');
      }
    } catch (error) {
      console.error('❌ Ошибка при создании коллекции seeders:', error);
      throw error;
    }
  }

  /**
   * Получить список выполненных seeders
   * @returns {Promise<Array<string>>}
   */
  async getExecutedSeeders() {
    try {
      const db = mongoose.connection.db;
      const seeders = await db.collection(this.seedersCollection).find({}).toArray();
      return seeders.map(s => s.name);
    } catch (error) {
      console.error('❌ Ошибка при получении seeders:', error);
      return [];
    }
  }

  /**
   * Отметить seeder как выполненный
   * @param {string} seederName
   * @returns {Promise<void>}
   */
  async markAsExecuted(seederName) {
    try {
      const db = mongoose.connection.db;
      await db.collection(this.seedersCollection).insertOne({
        name: seederName,
        executedAt: new Date(),
      });
    } catch (error) {
      console.error(`❌ Ошибка при отметке seeder ${seederName}:`, error);
      throw error;
    }
  }

  /**
   * Убрать отметку о выполнении seeder
   * @param {string} seederName
   * @returns {Promise<void>}
   */
  async unmarkAsExecuted(seederName) {
    try {
      const db = mongoose.connection.db;
      await db.collection(this.seedersCollection).deleteOne({ name: seederName });
    } catch (error) {
      // Игнорируем ошибки если записи нет
    }
  }

  /**
   * Выполнить seeders
   * @param {Array} seeders
   * @param {boolean} force - Принудительно выполнить даже если уже был выполнен
   * @returns {Promise<void>}
   */
  async run(seeders = [], force = false) {
    await this.ensureSeedersCollection();
    const executed = force ? [] : await this.getExecutedSeeders();

    for (const seeder of seeders) {
      if (executed.includes(seeder.name) && !force) {
        console.log(`⏭️  Seeder ${seeder.name} уже выполнен`);
        continue;
      }

      try {
        console.log(`🌱 Выполнение seeder: ${seeder.name}`);
        
        // Передаем force в seeder если поддерживается
        if (force && typeof seeder.run === 'function' && seeder.run.length > 0) {
          await seeder.run(force);
        } else {
          await seeder.run();
        }
        
        // Если force - удаляем старую отметку и ставим новую
        if (force) {
          await this.unmarkAsExecuted(seeder.name);
        }
        
        await this.markAsExecuted(seeder.name);
        console.log(`✅ Seeder ${seeder.name} выполнен успешно`);
      } catch (error) {
        console.error(`❌ Ошибка при выполнении seeder ${seeder.name}:`, error);
        throw error;
      }
    }
  }
}

