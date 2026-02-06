/**
 * Примеры использования Resources
 * Демонстрация работы с паттерном Resources (аналог Laravel)
 */

import { UserService } from '../services/UserService.js';
import { UserResource, ResourceCollection } from '../resources/index.js';

/**
 * Пример 1: Получение одного пользователя через Resource
 */
export async function exampleSingleUser() {
  const userService = new UserService();
  
  try {
    // Получить пользователя с базовыми полями
    const user = await userService.getUserById('user_id_here');
    console.log('Базовый формат:', user);
    
    // Получить пользователя с дополнительными полями
    const userWithDetails = await userService.getUserById('user_id_here', {
      includeTimestamps: true,
      includePermissions: true,
    });
    console.log('С деталями:', userWithDetails);
  } catch (error) {
    console.error('Ошибка:', error.message);
  }
}

/**
 * Пример 2: Получение коллекции пользователей
 */
export async function exampleUserCollection() {
  const userService = new UserService();
  
  try {
    // Получить всех пользователей
    const collection = await userService.getAllUsers(
      {}, // фильтры
      { includePermissions: true } // опции
    );
    
    // Преобразовать в массив
    const usersArray = collection.toArray();
    console.log('Массив пользователей:', usersArray);
    
    // Получить с пагинацией
    const paginated = collection.paginate({
      page: 1,
      perPage: 15,
      total: collection.count(),
    });
    console.log('С пагинацией:', paginated);
  } catch (error) {
    console.error('Ошибка:', error.message);
  }
}

/**
 * Пример 3: Прямое использование Resource
 */
export function exampleDirectResource() {
  // Создать Resource напрямую
  const userData = {
    _id: '123',
    name: 'Иван Иванов',
    email: 'ivan@example.com',
    role: 'admin',
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  const resource = new UserResource(userData, {
    includeTimestamps: true,
    includePermissions: true,
  });
  
  console.log('Преобразованные данные:', resource.toJSON());
}

/**
 * Пример 4: Использование ResourceCollection напрямую
 */
export function exampleDirectCollection() {
  const users = [
    { _id: '1', name: 'Иван', email: 'ivan@example.com', role: 'admin' },
    { _id: '2', name: 'Петр', email: 'petr@example.com', role: 'user' },
  ];
  
  const collection = new ResourceCollection(users, UserResource, {
    includePermissions: true,
  });
  
  console.log('Коллекция:', collection.toArray());
}

