import { BaseResource } from './BaseResource.js';

/**
 * Resource для трансформации данных товара
 */
export class ProductResource extends BaseResource {
  /**
   * @param {Object} product
   * @returns {Object}
   */
  toArray(product) {
    return {
      id: this.value(product._id?.toString(), product.id),
      name: this.value(product.name),
      slug: this.value(product.slug),
      sku: this.value(product.sku),
      description: this.value(product.description),
      price: (product.offers && product.offers.length > 0) ? null : this.value(product.price, 0),
      current_price: (product.offers && product.offers.length > 0) ? null : this.getCurrentPrice(product),
      price_formatted: (product.offers && product.offers.length > 0) ? 'Цена зависит от выбора' : this.formatPrice(this.getCurrentPrice(product)),
      has_offers: !!(product.offers && product.offers.length > 0),
      offers: (product.offers && product.offers.length > 0) ? (() => {
        const locationId = this.options.locationId;
        const offersArray = Array.isArray(product.offers) ? product.offers : [product.offers];
        return offersArray.map(offer => {
          const offerObj = offer.toObject ? offer.toObject() : offer;
          const price = locationId && offer.getPriceForLocation ? offer.getPriceForLocation(locationId) : (offerObj.price || 0);
          return {
            id: offerObj._id?.toString() || offerObj.id,
            sku: offerObj.sku,
            name: offerObj.name,
            attributes: offerObj.attributes ? (offerObj.attributes instanceof Map ? Object.fromEntries(offerObj.attributes) : offerObj.attributes) : {},
            price: offerObj.price,
            current_price: price,
            price_formatted: this.formatPrice(price),
            quantity: offerObj.quantity,
            is_available: offerObj.isAvailable,
            image: offerObj.image || null,
          };
        });
      })() : [],
      quantity: this.value(product.quantity, 0),
      warehouse: this.value(product.warehouse),
      warehouse_label: this.value(product.warehouse_label, this.getWarehouseLabel(product.warehouse)),
      is_available: this.value(product.isAvailable, false),
      is_in_stock: this.value(product.isInStock?.(), product.quantity > 0),
      category: this.value(product.category, 'uncategorized'),
      tags: this.value(product.tags, []),
      total_value: this.value(product.getTotalValue?.(), (product.price || 0) * (product.quantity || 0)),
      total_value_formatted: this.formatPrice((product.price || 0) * (product.quantity || 0)),
      created_at: this.formatDate(product.createdAt),
      updated_at: this.formatDate(product.updatedAt),
      views: product.views || 0,
      is_promo: product.isPromo || false,
      promo_description: product.promoDescription || null,
      brand: product.brand || null,
      
      ...this.when(this.options.includeStats, () => ({
        stock_status: this.getStockStatus(product.quantity),
        can_sell: product.canSell ? (quantity) => product.canSell(quantity) : null,
      })),
    };
  }

  /**
   * @param {number} price
   * @returns {string}
   */
  formatPrice(price) {
    if (!price && price !== 0) return '0,00 ₽';
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 2,
    }).format(price);
  }

  /**
   * @param {number} quantity
   * @returns {string}
   */
  getStockStatus(quantity) {
    if (quantity === 0) return 'Нет в наличии';
    if (quantity <= 10) return 'Мало';
    if (quantity <= 50) return 'Средний остаток';
    return 'В наличии';
  }

  /**
   * @param {string} warehouse
   * @returns {string}
   */
  getWarehouseLabel(warehouse) {
    const labels = {
      main: 'Главный склад',
      secondary: 'Второй склад',
      warehouse_1: 'Склад 1',
      warehouse_2: 'Склад 2',
      store: 'Магазин',
    };
    return labels[warehouse] || warehouse;
  }

  /**
   * @param {Object} product
   * @returns {number|null}
   */
  getCurrentPrice(product) {
    if (product.offers && product.offers.length > 0) {
      return null;
    }
    
    const locationId = this.options.locationId;
    
    if (locationId && product.getPriceForLocation) {
      return product.getPriceForLocation(locationId);
    }
    
    return this.value(product.price, null);
  }
}

