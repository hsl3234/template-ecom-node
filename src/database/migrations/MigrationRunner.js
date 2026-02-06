import mongoose from 'mongoose';

/**
 * Система миграций для MongoDB
 * Аналог Laravel Migrations
 * Применяется принцип Single Responsibility (SOLID)
 */
export class MigrationRunner {
  constructor() {
    this.migrationsCollection = 'migrations';
  }

  /**
   * Создать коллекцию для отслеживания миграций
   * @returns {Promise<void>}
   */
  async ensureMigrationsCollection() {
    try {
      const db = mongoose.connection.db;
      const collections = await db.listCollections({ name: this.migrationsCollection }).toArray();
      
      if (collections.length === 0) {
        await db.createCollection(this.migrationsCollection);
        console.log('✅ Коллекция migrations создана');
      }
    } catch (error) {
      console.error('❌ Ошибка при создании коллекции migrations:', error);
      throw error;
    }
  }

  /**
   * Получить список выполненных миграций
   * @returns {Promise<Array<string>>}
   */
  async getExecutedMigrations() {
    try {
      const db = mongoose.connection.db;
      const migrations = await db.collection(this.migrationsCollection).find({}).toArray();
      return migrations.map(m => m.name);
    } catch (error) {
      console.error('❌ Ошибка при получении миграций:', error);
      return [];
    }
  }

  /**
   * Отметить миграцию как выполненную
   * @param {string} migrationName
   * @returns {Promise<void>}
   */
  async markAsExecuted(migrationName) {
    try {
      const db = mongoose.connection.db;
      await db.collection(this.migrationsCollection).insertOne({
        name: migrationName,
        executedAt: new Date(),
      });
    } catch (error) {
      console.error(`❌ Ошибка при отметке миграции ${migrationName}:`, error);
      throw error;
    }
  }

  /**
   * Выполнить миграции
   * @param {Array} migrations
   * @returns {Promise<void>}
   */
  async run(migrations = []) {
    await this.ensureMigrationsCollection();
    const executed = await this.getExecutedMigrations();

    for (const migration of migrations) {
      if (executed.includes(migration.name)) {
        console.log(`⏭️  Миграция ${migration.name} уже выполнена`);
        continue;
      }

      try {
        console.log(`🔄 Выполнение миграции: ${migration.name}`);
        await migration.up();
        await this.markAsExecuted(migration.name);
        console.log(`✅ Миграция ${migration.name} выполнена успешно`);
      } catch (error) {
        console.error(`❌ Ошибка при выполнении миграции ${migration.name}:`, error);
        throw error;
      }
    }
  }
}

