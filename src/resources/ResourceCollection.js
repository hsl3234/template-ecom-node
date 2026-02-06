import { BaseResource } from './BaseResource.js';

/**
 * Коллекция ресурсов для трансформации массивов данных
 * Аналог Laravel ResourceCollection
 * Применяется принцип Single Responsibility (SOLID)
 */
export class ResourceCollection {
  /**
   * @param {Array} collection - Массив данных для трансформации
   * @param {Function} resourceClass - Класс ресурса для трансформации
   * @param {Object} options - Дополнительные опции
   */
  constructor(collection, resourceClass, options = {}) {
    this.collection = collection || [];
    this.resourceClass = resourceClass;
    this.options = options;
  }

  /**
   * Преобразовать коллекцию в массив
   * @returns {Array}
   */
  toArray() {
    return this.collection.map(item => {
      const resource = new this.resourceClass(item, this.options);
      return resource.toJSON();
    });
  }

  /**
   * Получить коллекцию с метаданными (пагинация, фильтры и т.д.)
   * @param {Object} meta - Метаданные (total, page, perPage и т.д.)
   * @returns {Object}
   */
  toResponse(meta = {}) {
    return {
      data: this.toArray(),
      ...meta,
    };
  }

  /**
   * Получить коллекцию с пагинацией
   * @param {Object} pagination - { page, perPage, total }
   * @returns {Object}
   */
  paginate(pagination = {}) {
    return this.toResponse({
      pagination: {
        page: pagination.page || 1,
        per_page: pagination.perPage || 15,
        total: pagination.total || this.collection.length,
        last_page: Math.ceil((pagination.total || this.collection.length) / (pagination.perPage || 15)),
      },
    });
  }

  /**
   * Количество элементов в коллекции
   * @returns {number}
   */
  count() {
    return this.collection.length;
  }

  /**
   * Проверка на пустоту
   * @returns {boolean}
   */
  isEmpty() {
    return this.collection.length === 0;
  }
}

