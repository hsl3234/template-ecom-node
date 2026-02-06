import mongoose from 'mongoose';

/**
 * Базовый класс для всех моделей
 * Применяется принцип Open/Closed и Liskov Substitution (SOLID)
 */
export class BaseModel {
  constructor(schema, modelName) {
    if (!schema || !modelName) {
      throw new Error('Schema and modelName are required');
    }
    this.schema = schema;
    this.modelName = modelName;
    this.Model = mongoose.models[modelName] || mongoose.model(modelName, schema);
  }

  /**
   * Получить Mongoose модель
   * @returns {mongoose.Model}
   */
  getModel() {
    return this.Model;
  }

  /**
   * Создать новый документ
   * @param {Object} data
   * @returns {Promise<mongoose.Document>}
   */
  async create(data) {
    const instance = new this.Model(data);
    return await instance.save();
  }

  /**
   * Найти по ID
   * @param {string} id
   * @returns {Promise<mongoose.Document|null>}
   */
  async findById(id) {
    return await this.Model.findById(id);
  }

  /**
   * Найти все
   * @param {Object} filter
   * @returns {Promise<Array>}
   */
  async findAll(filter = {}) {
    return await this.Model.find(filter);
  }

  /**
   * Обновить документ
   * @param {string} id
   * @param {Object} data
   * @returns {Promise<mongoose.Document|null>}
   */
  async update(id, data) {
    return await this.Model.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  }

  /**
   * Удалить документ
   * @param {string} id
   * @returns {Promise<boolean>}
   */
  async delete(id) {
    const result = await this.Model.findByIdAndDelete(id);
    return !!result;
  }
}

