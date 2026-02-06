import express from 'express';
import AdminJSExpress from '@adminjs/express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { databaseConfig } from './config/database.js';
import { AdminConfig } from './admin/adminConfig.js';
import { swaggerSpec } from './config/swagger.js';
import productsRouter from './routes/api/products.js';
import ordersRouter from './routes/api/orders.js';
import promocodesRouter from './routes/api/promocodes.js';
import profileRouter from './routes/api/profile.js';
import authRouter from './routes/api/auth.js';
import locationsRouter from './routes/api/locations.js';
import productOffersRouter from './routes/api/product-offers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Основной класс приложения
 */
export class App {
  constructor() {
    this.app = express();
    this.port = process.env.PORT || 3000;
    this.adminConfig = new AdminConfig();
  }

  /**
   * Инициализация приложения
   * @returns {Promise<void>}
   */
  async initialize() {
    try {
      await databaseConfig.connect();

      this.app.use(cors());
      this.app.use(express.json());
      this.app.use(express.urlencoded({ extended: true }));

      this.app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
        customCss: '.swagger-ui .topbar { display: none }',
        customSiteTitle: 'ShopStore API Documentation',
      }));

      this.app.use('/api/products', productsRouter);
      this.app.use('/api/orders', ordersRouter);
      this.app.use('/api/promocodes', promocodesRouter);
      this.app.use('/api/profile', profileRouter);
      this.app.use('/api/auth', authRouter);
      this.app.use('/api/locations', locationsRouter);
      this.app.use('/api/product-offers', productOffersRouter);

      const adminJs = this.adminConfig.createAdminJS();
      const router = AdminJSExpress.buildRouter(adminJs);

      this.app.use(adminJs.options.rootPath, router);

      this.app.use(express.static(join(__dirname, '../public')));

      this.app.get('*', (req, res) => {
        if (req.path.startsWith('/api') || req.path.startsWith('/admin')) {
          return res.status(404).json({ error: 'Not found' });
        }
        res.sendFile(join(__dirname, '../public/index.html'));
      });

      console.log(`🚀 Админ-панель запущена на http://localhost:${this.port}/admin`);
      console.log(`🌐 Фронтенд доступен на http://localhost:${this.port}`);
      console.log(`📚 Swagger документация: http://localhost:${this.port}/api-docs`);
      console.log(`📝 Для входа не требуется пароль (можно настроить аутентификацию)`);
    } catch (error) {
      console.error('❌ Ошибка при инициализации приложения:', error);
      throw error;
    }
  }

  /**
   * Запуск сервера
   */
  start() {
    this.app.listen(this.port, () => {
      console.log(`✅ Сервер запущен на порту ${this.port}`);
    });
  }

  /**
   * @returns {express.Application}
   */
  getApp() {
    return this.app;
  }
}

