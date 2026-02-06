import { ProductRepository } from '../repositories/ProductRepository.js';
import { ProductResource, ResourceCollection } from '../resources/index.js';
import { Product } from '../models/Product/index.js';

/**
 * Сервис для работы с товарами
 * Применяется принцип Single Responsibility (SOLID)
 */
export class ProductService {
  constructor() {
    this.productRepository = new ProductRepository();
  }

  /**
   * Получить все товары
   * @param {Object} filters
   * @param {Object} options
   * @returns {Promise<ResourceCollection>}
   */
  async getAllProducts(filters = {}, options = {}) {
    const products = await this.productRepository.findAll(filters);
    return new ResourceCollection(products, ProductResource, options);
  }

  /**
   * Получить товар по ID или slug
   * @param {string} idOrSlug - ID товара или slug
   * @param {Object} options
   * @returns {Promise<Object>}
   */
  async getProductById(idOrSlug, options = {}) {
    const productModel = new Product();
    const Model = productModel.getModel();
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(idOrSlug);
    let product;
    if (isObjectId) {
      try {
        product = await this.productRepository.findById(idOrSlug);
      } catch (e) {
        product = null;
      }
      if (!product) {
        product = await Model.findBySlug(idOrSlug);
      }
    } else {
      product = await Model.findBySlug(idOrSlug);
    }
    
    if (!product) {
      throw new Error('Товар не найден');
    }
    const resource = new ProductResource(product, options);
    return resource.toJSON();
  }

  /**
   * Создать новый товар
   * @param {Object} productData
   * @param {Object} options
   * @returns {Promise<Object>}
   */
  async createProduct(productData, options = {}) {
    const existingProduct = await this.productRepository.findBySku(productData.sku);
    if (existingProduct) {
      throw new Error('Товар с таким SKU уже существует');
    }

    const product = await this.productRepository.create(productData);
    const resource = new ProductResource(product, options);
    return resource.toJSON();
  }

  /**
   * Обновить товар
   * @param {string} id
   * @param {Object} productData
   * @param {Object} options
   * @returns {Promise<Object>}
   */
  async updateProduct(id, productData, options = {}) {
    const existingProduct = await this.productRepository.findById(id);
    if (!existingProduct) {
      throw new Error('Товар не найден');
    }
    if (productData.sku && productData.sku !== existingProduct.sku) {
      const duplicateProduct = await this.productRepository.findBySku(productData.sku);
      if (duplicateProduct) {
        throw new Error('Товар с таким SKU уже существует');
      }
    }

    const updatedProduct = await this.productRepository.update(id, productData);
    const resource = new ProductResource(updatedProduct, options);
    return resource.toJSON();
  }

  /**
   * Удалить товар
   * @param {string} id
   * @returns {Promise<boolean>}
   */
  async deleteProduct(id) {
    await this.getProductById(id);
    return await this.productRepository.delete(id);
  }

  /**
   * Получить товары по складу
   * @param {string} warehouse
   * @param {Object} options
   * @returns {Promise<ResourceCollection>}
   */
  async getProductsByWarehouse(warehouse, options = {}) {
    const products = await this.productRepository.findByWarehouse(warehouse);
    return new ResourceCollection(products, ProductResource, options);
  }

  /**
   * Получить доступные товары
   * @param {Object} options
   * @returns {Promise<ResourceCollection>}
   */
  async getAvailableProducts(options = {}) {
    const products = await this.productRepository.findAvailable();
    return new ResourceCollection(products, ProductResource, options);
  }

  /**
   * Получить товары с низким остатком
   * @param {number} threshold
   * @param {Object} options
   * @returns {Promise<ResourceCollection>}
   */
  async getLowStockProducts(threshold = 10, options = {}) {
    const products = await this.productRepository.findLowStock(threshold);
    return new ResourceCollection(products, ProductResource, options);
  }

  /**
   * Получить товар по SKU
   * @param {string} sku
   * @param {Object} options
   * @returns {Promise<Object>}
   */
  async getProductBySku(sku, options = {}) {
    const product = await this.productRepository.findBySku(sku);
    if (!product) {
      throw new Error('Товар не найден');
    }
    const resource = new ProductResource(product, options);
    return resource.toJSON();
  }
}

