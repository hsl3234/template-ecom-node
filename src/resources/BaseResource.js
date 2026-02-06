/**
 * Базовый класс Resource для трансформации данных
 * Аналог Laravel Resources
 * Применяется принцип Open/Closed и Template Method (SOLID)
 */
export class BaseResource {
  /**
   * @param {Object|Array} resource - Данные для трансформации
   * @param {Object} options - Дополнительные опции (например, включаемые поля)
   */
  constructor(resource, options = {}) {
    this.resource = resource;
    this.options = options;
  }

  /**
   * Трансформация одной записи
   * Должен быть переопределен в дочерних классах
   * @param {Object} item
   * @returns {Object}
   */
  toArray(item) {
    throw new Error('Method toArray() must be implemented in child class');
  }

  /**
   * Преобразовать ресурс в массив
   * @returns {Object|Array}
   */
  toJSON() {
    // Если это массив - преобразуем каждый элемент
    if (Array.isArray(this.resource)) {
      return this.resource.map(item => this.transformItem(item));
    }

    // Если это null или undefined
    if (!this.resource) {
      return null;
    }

    // Одиночный объект
    return this.transformItem(this.resource);
  }

  /**
   * Трансформировать отдельный элемент
   * @param {Object} item
   * @returns {Object}
   */
  transformItem(item) {
    // Конвертируем Mongoose документ в обычный объект, если нужно
    const data = item?.toObject ? item.toObject() : item;
    return this.toArray(data);
  }

  /**
   * Условное включение поля
   * @param {boolean} condition
   * @param {Function} callback
   * @returns {Object|null}
   */
  when(condition, callback) {
    return condition ? callback() : null;
  }

  /**
   * Условное включение поля (обратное условие)
   * @param {boolean} condition
   * @param {Function} callback
   * @returns {Object|null}
   */
  whenNot(condition, callback) {
    return !condition ? callback() : null;
  }

  /**
   * Получить значение с fallback
   * @param {*} value
   * @param {*} defaultValue
   * @returns {*}
   */
  value(value, defaultValue = null) {
    return value !== undefined && value !== null ? value : defaultValue;
  }

  /**
   * Форматирование даты
   * @param {Date|string} date
   * @param {string} format
   * @returns {string}
   */
  formatDate(date, format = 'YYYY-MM-DD HH:mm:ss') {
    if (!date) return null;
    const d = new Date(date);
    if (isNaN(d.getTime())) return null;

    // Простой форматтер (можно заменить на date-fns или moment)
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');

    return format
      .replace('YYYY', year)
      .replace('MM', month)
      .replace('DD', day)
      .replace('HH', hours)
      .replace('mm', minutes)
      .replace('ss', seconds);
  }
}

