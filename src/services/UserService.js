import { UserRepository } from '../repositories/UserRepository.js';
import { UserResource, ResourceCollection } from '../resources/index.js';

/**
 * Сервис для работы с пользователями
 * Применяется принцип Single Responsibility (SOLID)
 * Содержит бизнес-логику работы с пользователями
 */
export class UserService {
  constructor() {
    this.userRepository = new UserRepository();
  }

  /**
   * Получить всех пользователей
   * @param {Object} filters - Фильтры для поиска
   * @param {Object} options - Опции для Resource (includeTimestamps, includePermissions и т.д.)
   * @returns {Promise<ResourceCollection>}
   */
  async getAllUsers(filters = {}, options = {}) {
    const users = await this.userRepository.findAll(filters);
    return new ResourceCollection(users, UserResource, options);
  }

  /**
   * Получить пользователя по ID
   * @param {string} id
   * @param {Object} options - Опции для Resource
   * @returns {Promise<Object>}
   */
  async getUserById(id, options = {}) {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new Error('Пользователь не найден');
    }
    const resource = new UserResource(user, options);
    return resource.toJSON();
  }

  /**
   * Создать нового пользователя
   * @param {Object} userData
   * @param {Object} options - Опции для Resource
   * @returns {Promise<Object>}
   */
  async createUser(userData, options = {}) {
    const existingUser = await this.userRepository.findByEmail(userData.email);
    if (existingUser) {
      throw new Error('Пользователь с таким email уже существует');
    }

    const user = await this.userRepository.create(userData);
    const resource = new UserResource(user, options);
    return resource.toJSON();
  }

  /**
   * Обновить пользователя
   * @param {string} id
   * @param {Object} userData
   * @param {Object} options - Опции для Resource
   * @returns {Promise<Object>}
   */
  async updateUser(id, userData, options = {}) {
    const existingUser = await this.userRepository.findById(id);
    if (!existingUser) {
      throw new Error('Пользователь не найден');
    }
    if (userData.email && userData.email !== existingUser.email) {
      const duplicateUser = await this.userRepository.findByEmail(userData.email);
      if (duplicateUser) {
        throw new Error('Пользователь с таким email уже существует');
      }
    }

    const updatedUser = await this.userRepository.update(id, userData);
    const resource = new UserResource(updatedUser, options);
    return resource.toJSON();
  }

  /**
   * Удалить пользователя
   * @param {string} id
   * @returns {Promise<boolean>}
   */
  async deleteUser(id) {
    await this.getUserById(id);
    return await this.userRepository.delete(id);
  }

  /**
   * Получить всех администраторов
   * @param {Object} options - Опции для Resource
   * @returns {Promise<ResourceCollection>}
   */
  async getAdmins(options = {}) {
    const admins = await this.userRepository.findByRole('admin');
    return new ResourceCollection(admins, UserResource, options);
  }

  /**
   * Получить пользователя по email
   * @param {string} email
   * @param {Object} options - Опции для Resource
   * @returns {Promise<Object>}
   */
  async getUserByEmail(email, options = {}) {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new Error('Пользователь не найден');
    }
    const resource = new UserResource(user, options);
    return resource.toJSON();
  }
}

