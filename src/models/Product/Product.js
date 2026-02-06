import mongoose from 'mongoose';
import { BaseModel } from '../BaseModel.js';
import { createSlug } from '../../utils/transliterate.js';

/**
 * Модель товара
 * Применяется принцип Single Responsibility (SOLID)
 */
export class Product extends BaseModel {
  constructor() {
    const productSchema = new mongoose.Schema({
      name: {
        type: String,
        required: [true, 'Название товара обязательно'],
        trim: true,
        minlength: [2, 'Название должно содержать минимум 2 символа'],
        maxlength: [200, 'Название не должно превышать 200 символов'],
      },
      sku: {
        type: String,
        required: function() {
          return !this.offers || this.offers.length === 0;
        },
        unique: true,
        sparse: true,
        trim: true,
        uppercase: true,
        match: [/^[A-Z0-9-]+$/, 'SKU может содержать только буквы, цифры и дефис'],
      },
      slug: {
        type: String,
        unique: true,
        sparse: true,
        trim: true,
        lowercase: true,
      },
      description: {
        type: String,
        trim: true,
        maxlength: [2000, 'Описание не должно превышать 2000 символов'],
      },
      price: {
        type: Number,
        required: function() {
          return !this.offers || this.offers.length === 0;
        },
        min: [0, 'Цена не может быть отрицательной'],
        validate: {
          validator: function(value) {
            if (this.offers && this.offers.length > 0) {
              return value === undefined || value === null;
            }
            return value >= 0;
          },
          message: 'Для товара с торговыми предложениями цена не указывается',
        },
      },
      locationPrices: {
        type: Map,
        of: Number,
        default: {},
      },
      offers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ProductOffer',
      }],
      quantity: {
        type: Number,
        required: [true, 'Количество товара обязательно'],
        min: [0, 'Количество не может быть отрицательным'],
        default: 0,
      },
      warehouse: {
        type: String,
        required: [true, 'Склад обязателен'],
        trim: true,
        enum: {
          values: ['main', 'secondary', 'warehouse_1', 'warehouse_2', 'store'],
          message: 'Склад должен быть: main, secondary, warehouse_1, warehouse_2 или store',
        },
      },
      warehouse_label: {
        type: String,
        enum: {
          values: ['Главный склад', 'Второй склад', 'Склад 1', 'Склад 2', 'Магазин'],
          message: 'Некорректное название склада',
        },
      },
      isAvailable: {
        type: Boolean,
        default: true,
      },
      category: {
        type: String,
        trim: true,
        default: 'uncategorized',
      },
      tags: [{
        type: String,
        trim: true,
      }],
      views: {
        type: Number,
        default: 0,
        min: 0,
      },
      isPromo: {
        type: Boolean,
        default: false,
      },
      promoDescription: {
        type: String,
        trim: true,
      },
      brand: {
        type: String,
        trim: true,
      },
      createdAt: {
        type: Date,
        default: Date.now,
        immutable: true,
      },
      updatedAt: {
        type: Date,
        default: Date.now,
      },
    });
    productSchema.index({ sku: 1 });
    productSchema.index({ category: 1 });
    productSchema.index({ warehouse: 1 });
    productSchema.index({ isAvailable: 1 });
    productSchema.index({ views: -1 });
    productSchema.index({ isPromo: 1 });
    productSchema.index({ brand: 1 });
    productSchema.index({ offers: 1 });
    productSchema.pre('save', function (next) {
      if (!this.isNew) {
        this.updatedAt = Date.now();
      }
      const warehouseLabels = {
        main: 'Главный склад',
        secondary: 'Второй склад',
        warehouse_1: 'Склад 1',
        warehouse_2: 'Склад 2',
        store: 'Магазин',
      };
      if (this.warehouse && !this.warehouse_label) {
        this.warehouse_label = warehouseLabels[this.warehouse] || this.warehouse;
      }
      if (this.quantity === 0) {
        this.isAvailable = false;
      }
      if (this.offers && this.offers.length > 0 && this.price !== undefined && this.price !== null) {
        this.price = undefined;
      }
      
      next();
    });
    productSchema.pre('save', async function (next) {
      if (this.isModified('name') && (!this.slug || this.slug === '')) {
        try {
          let baseSlug = createSlug(this.name);
          let slug = baseSlug;
          let counter = 1;
          const Model = this.constructor;
          while (await Model.findOne({ slug, _id: { $ne: this._id } })) {
            slug = `${baseSlug}-${counter}`;
            counter++;
          }
          
          this.slug = slug;
        } catch (error) {
          return next(error);
        }
      }
      
      next();
    });
    productSchema.methods.isInStock = function () {
      return this.quantity > 0;
    };
    productSchema.methods.getPriceForLocation = function (locationId) {
      if (this.offers && this.offers.length > 0) {
        return null;
      }
      if (locationId && this.locationPrices && this.locationPrices.get(locationId.toString())) {
        return this.locationPrices.get(locationId.toString());
      }
      return this.price || null;
    };

    productSchema.methods.getTotalValue = function () {
      return this.price * this.quantity;
    };

    productSchema.methods.canSell = function (requestedQuantity) {
      return this.isAvailable && this.quantity >= requestedQuantity;
    };
    productSchema.statics.findBySku = function (sku) {
      return this.findOne({ sku: sku.toUpperCase() });
    };

    productSchema.statics.findByWarehouse = function (warehouse) {
      return this.find({ warehouse });
    };

    productSchema.statics.findAvailable = function () {
      return this.find({ isAvailable: true, quantity: { $gt: 0 } });
    };

    productSchema.statics.findLowStock = function (threshold = 10) {
      return this.find({ quantity: { $lte: threshold, $gt: 0 } });
    };

    productSchema.statics.findOutOfStock = function () {
      return this.find({ quantity: 0 });
    };

    productSchema.statics.findPopular = function (limit = 10) {
      return this.find({ isAvailable: true, quantity: { $gt: 0 } })
        .sort({ views: -1 })
        .limit(limit)
        .populate('offers');
    };

    productSchema.statics.findPromo = function () {
      return this.find({ isPromo: true, isAvailable: true, quantity: { $gt: 0 } })
        .populate('offers');
    };

    productSchema.statics.findByBrand = function (brand) {
      return this.find({ brand, isAvailable: true, quantity: { $gt: 0 } });
    };

    productSchema.statics.findBySlug = function (slug) {
      return this.findOne({ slug });
    };
    productSchema.methods.incrementViews = async function () {
      this.views = (this.views || 0) + 1;
      return await this.save();
    };

    super(productSchema, 'Product');
  }

  /**
   * Валидация товара перед сохранением
   * @param {Object} productData
   * @returns {Promise<boolean>}
   */
  async validateProduct(productData) {
    const instance = new this.Model(productData);
    try {
      await instance.validate();
      return true;
    } catch (error) {
      throw new Error(`Ошибка валидации: ${error.message}`);
    }
  }
}

