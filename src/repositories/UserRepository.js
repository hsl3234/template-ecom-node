import { IRepository } from '../interfaces/IRepository.js';
import { User } from '../models/User/index.js';

/**
 * Репозиторий для работы с пользователями
 * Применяется принцип Dependency Inversion (SOLID)
 * Работает через интерфейс IRepository
 */
export class UserRepository extends IRepository {
  constructor() {
    super();
    this.userModel = new User();
  }

  /**
   * Найти пользователя по ID
   * @param {string} id
   * @returns {Promise<Object|null>}
   */
  async findById(id) {
    try {
      return await this.userModel.findById(id);
    } catch (error) {
      throw new Error(`Ошибка при поиске пользователя: ${error.message}`);
    }
  }

  /**
   * Найти всех пользователей
   * @param {Object} filter
   * @returns {Promise<Array>}
   */
  async findAll(filter = {}) {
    try {
      return await this.userModel.findAll(filter);
    } catch (error) {
      throw new Error(`Ошибка при получении пользователей: ${error.message}`);
    }
  }

  /**
   * Создать нового пользователя
   * @param {Object} userData
   * @returns {Promise<Object>}
   */
  async create(userData) {
    try {
      await this.userModel.validateUser(userData);
      return await this.userModel.create(userData);
    } catch (error) {
      throw new Error(`Ошибка при создании пользователя: ${error.message}`);
    }
  }

  /**
   * Обновить пользователя
   * @param {string} id
   * @param {Object} userData
   * @returns {Promise<Object|null>}
   */
  async update(id, userData) {
    try {
      return await this.userModel.update(id, userData);
    } catch (error) {
      throw new Error(`Ошибка при обновлении пользователя: ${error.message}`);
    }
  }

  /**
   * Удалить пользователя
   * @param {string} id
   * @returns {Promise<boolean>}
   */
  async delete(id) {
    try {
      return await this.userModel.delete(id);
    } catch (error) {
      throw new Error(`Ошибка при удалении пользователя: ${error.message}`);
    }
  }

  /**
   * Найти пользователя по email
   * @param {string} email
   * @returns {Promise<Object|null>}
   */
  async findByEmail(email) {
    try {
      const Model = this.userModel.getModel();
      return await Model.findByEmail(email);
    } catch (error) {
      throw new Error(`Ошибка при поиске по email: ${error.message}`);
    }
  }

  /**
   * Найти пользователей по роли
   * @param {string} role
   * @returns {Promise<Array>}
   */
  async findByRole(role) {
    try {
      const Model = this.userModel.getModel();
      return await Model.findByRole(role);
    } catch (error) {
      throw new Error(`Ошибка при поиске по роли: ${error.message}`);
    }
  }
}

