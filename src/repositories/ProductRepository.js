import { IRepository } from '../interfaces/IRepository.js';
import { Product } from '../models/Product/index.js';

/**
 * Репозиторий для работы с товарами
 * Применяется принцип Dependency Inversion (SOLID)
 */
export class ProductRepository extends IRepository {
  constructor() {
    super();
    this.productModel = new Product();
  }

  /**
   * Найти товар по ID
   * @param {string} id
   * @returns {Promise<Object|null>}
   */
  async findById(id) {
    try {
      const Model = this.productModel.getModel();
      return await Model.findById(id).populate('offers');
    } catch (error) {
      throw new Error(`Ошибка при поиске товара: ${error.message}`);
    }
  }

  /**
   * Найти все товары
   * @param {Object} filter
   * @returns {Promise<Array>}
   */
  async findAll(filter = {}) {
    try {
      const Model = this.productModel.getModel();
      return await Model.find(filter).populate('offers');
    } catch (error) {
      throw new Error(`Ошибка при получении товаров: ${error.message}`);
    }
  }

  /**
   * Создать новый товар
   * @param {Object} productData
   * @returns {Promise<Object>}
   */
  async create(productData) {
    try {
      await this.productModel.validateProduct(productData);
      return await this.productModel.create(productData);
    } catch (error) {
      throw new Error(`Ошибка при создании товара: ${error.message}`);
    }
  }

  /**
   * Обновить товар
   * @param {string} id
   * @param {Object} productData
   * @returns {Promise<Object|null>}
   */
  async update(id, productData) {
    try {
      return await this.productModel.update(id, productData);
    } catch (error) {
      throw new Error(`Ошибка при обновлении товара: ${error.message}`);
    }
  }

  /**
   * Удалить товар
   * @param {string} id
   * @returns {Promise<boolean>}
   */
  async delete(id) {
    try {
      return await this.productModel.delete(id);
    } catch (error) {
      throw new Error(`Ошибка при удалении товара: ${error.message}`);
    }
  }

  /**
   * Найти товар по SKU
   * @param {string} sku
   * @returns {Promise<Object|null>}
   */
  async findBySku(sku) {
    try {
      const Model = this.productModel.getModel();
      return await Model.findBySku(sku);
    } catch (error) {
      throw new Error(`Ошибка при поиске по SKU: ${error.message}`);
    }
  }

  /**
   * Найти товары по складу
   * @param {string} warehouse
   * @returns {Promise<Array>}
   */
  async findByWarehouse(warehouse) {
    try {
      const Model = this.productModel.getModel();
      return await Model.findByWarehouse(warehouse);
    } catch (error) {
      throw new Error(`Ошибка при поиске по складу: ${error.message}`);
    }
  }

  /**
   * Найти доступные товары
   * @returns {Promise<Array>}
   */
  async findAvailable() {
    try {
      const Model = this.productModel.getModel();
      return await Model.findAvailable();
    } catch (error) {
      throw new Error(`Ошибка при поиске доступных товаров: ${error.message}`);
    }
  }

  /**
   * Найти товары с низким остатком
   * @param {number} threshold
   * @returns {Promise<Array>}
   */
  async findLowStock(threshold = 10) {
    try {
      const Model = this.productModel.getModel();
      return await Model.findLowStock(threshold);
    } catch (error) {
      throw new Error(`Ошибка при поиске товаров с низким остатком: ${error.message}`);
    }
  }
}

