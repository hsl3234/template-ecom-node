import mongoose from 'mongoose';
import { BaseModel } from '../BaseModel.js';

/**
 * Модель торгового предложения (вариации товара)
 * Например: цвет, размер и т.п.
 */
export class ProductOffer extends BaseModel {
  constructor() {
    const productOfferSchema = new mongoose.Schema({
      productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: [true, 'ID товара обязателен'],
        index: true,
      },
      sku: {
        type: String,
        required: [true, 'SKU вариации обязательно'],
        trim: true,
        uppercase: true,
        unique: true,
      },
      name: {
        type: String,
        required: [true, 'Название вариации обязательно'],
        trim: true,
      },
      attributes: {
        type: Map,
        of: String,
        default: {},
      },
      price: {
        type: Number,
        required: [true, 'Цена вариации обязательна'],
        min: [0, 'Цена не может быть отрицательной'],
      },
      locationPrices: {
        type: Map,
        of: Number,
        default: {},
      },
      quantity: {
        type: Number,
        required: [true, 'Количество вариации обязательно'],
        min: [0, 'Количество не может быть отрицательным'],
        default: 0,
      },
      isAvailable: {
        type: Boolean,
        default: true,
      },
      image: {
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
    productOfferSchema.index({ productId: 1, sku: 1 });
    productOfferSchema.index({ sku: 1 });
    productOfferSchema.index({ isAvailable: 1 });
    productOfferSchema.pre('save', function (next) {
      if (!this.isNew) {
        this.updatedAt = Date.now();
      }
      if (this.quantity === 0) {
        this.isAvailable = false;
      }

      next();
    });
    productOfferSchema.methods.getPriceForLocation = function (locationId) {
      if (locationId && this.locationPrices && this.locationPrices.get(locationId.toString())) {
        return this.locationPrices.get(locationId.toString());
      }
      return this.price;
    };

    productOfferSchema.methods.isInStock = function () {
      return this.quantity > 0;
    };
    productOfferSchema.statics.findByProduct = function (productId) {
      return this.find({ productId, isAvailable: true });
    };

    productOfferSchema.statics.findAvailable = function (productId) {
      return this.find({ productId, isAvailable: true, quantity: { $gt: 0 } });
    };

    super(productOfferSchema, 'ProductOffer');
  }
}


