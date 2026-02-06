import mongoose from 'mongoose';

/**
 * Конфигурация подключения к базе данных
 * Применяется принцип Single Responsibility (SOLID)
 */
export class DatabaseConfig {
  constructor() {
    this.mongoURI = process.env.MONGODB_URI || 'mongodb://127.127.126.28:27017/test-admin';
    this.options = {
      // Опции подключения Mongoose 8.x
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    };
  }

  /**
   * Подключение к MongoDB
   * @returns {Promise<void>}
   */
  async connect() {
    try {
      await mongoose.connect(this.mongoURI, this.options);
      console.log('✅ Подключение к MongoDB установлено');
      this.setupEventHandlers();
    } catch (error) {
      console.error('❌ Ошибка подключения к MongoDB:', error.message);
      console.log('💡 Убедитесь, что MongoDB запущена или установите MongoDB Atlas');
      throw error;
    }
  }

  /**
   * Настройка обработчиков событий подключения
   */
  setupEventHandlers() {
    mongoose.connection.on('error', (err) => {
      console.error('❌ Ошибка MongoDB:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('⚠️ MongoDB отключена');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB переподключена');
    });
  }

  /**
   * Отключение от MongoDB
   * @returns {Promise<void>}
   */
  async disconnect() {
    try {
      await mongoose.disconnect();
      console.log('✅ Отключение от MongoDB выполнено');
    } catch (error) {
      console.error('❌ Ошибка при отключении от MongoDB:', error.message);
      throw error;
    }
  }
}

// Singleton экземпляр
export const databaseConfig = new DatabaseConfig();

