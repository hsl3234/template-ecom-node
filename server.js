import { App } from './src/app.js';

/**
 * Точка входа приложения
 * @returns {Promise<void>}
 */
async function startServer() {
  try {
    const app = new App();
    await app.initialize();
    app.start();
  } catch (error) {
    console.error('❌ Критическая ошибка при запуске сервера:', error);
    process.exit(1);
  }
}

process.on('unhandledRejection', (error) => {
  console.error('❌ Необработанное отклонение промиса:', error);
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Неперехваченное исключение:', error);
  process.exit(1);
});

startServer();
