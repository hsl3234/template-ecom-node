/**
 * Интерфейс репозитория для работы с данными
 * Применяется принцип Dependency Inversion (SOLID)
 */
export class IRepository {
  /**
   * Найти по ID
   * @param {string} id
   * @returns {Promise<Object|null>}
   */
  async findById(id) {
    throw new Error('Method findById() must be implemented');
  }

  /**
   * Найти все записи
   * @param {Object} filter
   * @returns {Promise<Array>}
   */
  async findAll(filter = {}) {
    throw new Error('Method findAll() must be implemented');
  }

  /**
   * Создать запись
   * @param {Object} data
   * @returns {Promise<Object>}
   */
  async create(data) {
    throw new Error('Method create() must be implemented');
  }

  /**
   * Обновить запись
   * @param {string} id
   * @param {Object} data
   * @returns {Promise<Object|null>}
   */
  async update(id, data) {
    throw new Error('Method update() must be implemented');
  }

  /**
   * Удалить запись
   * @param {string} id
   * @returns {Promise<boolean>}
   */
  async delete(id) {
    throw new Error('Method delete() must be implemented');
  }
}

