import mongoose from 'mongoose';
import { BaseModel } from '../BaseModel.js';

/**
 * Модель промокода
 */
export class Promocode extends BaseModel {
  constructor() {
    const promocodeSchema = new mongoose.Schema({
      code: {
        type: String,
        required: [true, 'Код промокода обязателен'],
        unique: true,
        uppercase: true,
        trim: true,
      },
      name: {
        type: String,
        required: [true, 'Название промокода обязательно'],
        trim: true,
      },
      description: {
        type: String,
        trim: true,
      },
      discountType: {
        type: String,
        enum: {
          values: ['percentage', 'fixed'],
          message: 'Тип скидки должен быть percentage или fixed',
        },
        required: true,
      },
      discountValue: {
        type: Number,
        required: [true, 'Значение скидки обязательно'],
        min: [0, 'Скидка не может быть отрицательной'],
      },
      minOrderAmount: {
        type: Number,
        default: 0,
        min: 0,
      },
      maxDiscount: {
        type: Number,
        min: 0,
      },
      validFrom: {
        type: Date,
        default: Date.now,
      },
      validUntil: {
        type: Date,
        required: [true, 'Дата окончания действия обязательна'],
      },
      usageLimit: {
        type: Number,
        default: null,
        min: 1,
      },
      usageCount: {
        type: Number,
        default: 0,
        min: 0,
      },
      isActive: {
        type: Boolean,
        default: true,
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

    // Индексы
    promocodeSchema.index({ code: 1 });
    promocodeSchema.index({ isActive: 1 });
    promocodeSchema.index({ validFrom: 1, validUntil: 1 });

    // Middleware
    promocodeSchema.pre('save', function (next) {
      if (!this.isNew) {
        this.updatedAt = Date.now();
      }
      next();
    });

    // Методы экземпляра
    promocodeSchema.methods.isValid = function () {
      const now = new Date();
      return this.isActive &&
        this.validFrom <= now &&
        this.validUntil >= now &&
        (this.usageLimit === null || this.usageCount < this.usageLimit);
    };

    promocodeSchema.methods.calculateDiscount = function (orderAmount) {
      if (!this.isValid() || orderAmount < this.minOrderAmount) {
        return 0;
      }

      let discount = 0;
      if (this.discountType === 'percentage') {
        discount = (orderAmount * this.discountValue) / 100;
        if (this.maxDiscount) {
          discount = Math.min(discount, this.maxDiscount);
        }
      } else {
        discount = this.discountValue;
      }

      return Math.min(discount, orderAmount);
    };

    // Статические методы
    promocodeSchema.statics.findByCode = function (code) {
      return this.findOne({ code: code.toUpperCase() });
    };

    promocodeSchema.statics.findActive = function () {
      const now = new Date();
      return this.find({
        isActive: true,
        validFrom: { $lte: now },
        validUntil: { $gte: now },
      });
    };

    super(promocodeSchema, 'Promocode');
  }
}

