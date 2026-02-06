/**
 * Базовый интерфейс для всех моделей
 * Применяется принцип Interface Segregation (SOLID)
 */
export class IModel {
  /**
   * Валидация данных модели
   * @returns {Promise<boolean>}
   */
  async validate() {
    throw new Error('Method validate() must be implemented');
  }

  /**
   * Сохранение модели
   * @returns {Promise<IModel>}
   */
  async save() {
    throw new Error('Method save() must be implemented');
  }

  /**
   * Удаление модели
   * @returns {Promise<boolean>}
   */
  async delete() {
    throw new Error('Method delete() must be implemented');
  }
}

