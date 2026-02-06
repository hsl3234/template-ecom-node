import { User } from '../../models/User/index.js';
import bcrypt from 'bcryptjs';

/**
 * Seeder для создания мокового пользователя
 */
export const seeder = {
  name: 'UserSeeder',

  /**
   * Выполнение seeder
   * @param {boolean} force - Принудительное выполнение (удалить старые данные)
   */
  async run(force = false) {
    const userModel = new User();
    const Model = userModel.getModel();
    const hashedPassword = await bcrypt.hash('password123', 10);

    const mockUser = {
      name: 'Иван Иванов',
      email: 'test@example.com',
      password: hashedPassword,
      phone: '+7 (999) 123-45-67',
      address: 'г. Москва, ул. Примерная, д. 1, кв. 10',
      role: 'user',
    };
    const existingUser = await Model.findByEmail(mockUser.email);

    if (force && existingUser) {
      await Model.deleteOne({ email: mockUser.email });
      console.log(`🗑️  Удален существующий пользователь: ${mockUser.email}`);
    }

    if (!existingUser || force) {
      const user = new Model(mockUser);
      await user.save();
      console.log(`✅ Создан моковый пользователь: ${mockUser.email}`);
      console.log(`   Имя: ${mockUser.name}`);
      console.log(`   Пароль: password123`);
      console.log(`   Телефон: ${mockUser.phone}`);
      console.log(`   Адрес: ${mockUser.address}`);
    } else {
      console.log(`⚠️  Пользователь ${mockUser.email} уже существует. Пропускаем создание.`);
      console.log(`💡 Используйте --force для принудительного пересоздания`);
      if (!existingUser.phone || !existingUser.address) {
        await Model.updateOne(
          { email: mockUser.email },
          { 
            $set: { 
              phone: existingUser.phone || mockUser.phone,
              address: existingUser.address || mockUser.address,
            }
          }
        );
        console.log(`✅ Обновлены контактные данные для пользователя ${mockUser.email}`);
      }
    }
  },
};

