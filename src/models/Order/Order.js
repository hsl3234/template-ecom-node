import mongoose from 'mongoose';
import { BaseModel } from '../BaseModel.js';

/**
 * Модель заказа
 * Применяется принцип Single Responsibility (SOLID)
 */
export class Order extends BaseModel {
  constructor() {
    const orderSchema = new mongoose.Schema({
      orderNumber: {
        type: String,
        required: true,
        unique: true,
      },
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
      },
      items: [{
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
          required: true,
        },
        offerId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'ProductOffer',
          default: null,
        },
        name: {
          type: String,
          required: true,
        },
        sku: {
          type: String,
          required: true,
        },
        attributes: {
          type: Map,
          of: String,
          default: {},
        },
        price: {
          type: Number,
          required: true,
          min: 0,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
      }],
      locationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Location',
        default: null,
      },
      totalAmount: {
        type: Number,
        required: true,
        min: 0,
      },
      customer: {
        name: {
          type: String,
          required: [true, 'Имя клиента обязательно'],
          trim: true,
        },
        phone: {
          type: String,
          required: [true, 'Телефон обязателен'],
          trim: true,
        },
        email: {
          type: String,
          required: [true, 'Email обязателен'],
          trim: true,
          lowercase: true,
          match: [/^\S+@\S+\.\S+$/, 'Неверный формат email'],
        },
        address: {
          type: String,
          trim: true,
        },
        comment: {
          type: String,
          trim: true,
          maxlength: [500, 'Комментарий не должен превышать 500 символов'],
        },
      },
      status: {
        type: String,
        enum: {
          values: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
          message: 'Неверный статус заказа',
        },
        default: 'pending',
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
    orderSchema.pre('save', function (next) {
      if (!this.isNew) {
        this.updatedAt = Date.now();
      }
      next();
    });
    orderSchema.statics.findByOrderNumber = function (orderNumber) {
      return this.findOne({ orderNumber });
    };

    super(orderSchema, 'Order');
  }

  /**
   * Создать новый заказ с автоматической генерацией номера
   * @param {Object} data
   * @returns {Promise<mongoose.Document>}
   */
  async create(data) {
    if (!data.orderNumber) {
      const date = new Date();
      const dateStr = date.getFullYear().toString() +
        (date.getMonth() + 1).toString().padStart(2, '0') +
        date.getDate().toString().padStart(2, '0');
      
      const count = await this.Model.countDocuments({
        orderNumber: new RegExp(`^${dateStr}`)
      });
      data.orderNumber = `${dateStr}-${(count + 1).toString().padStart(4, '0')}`;
    }

    const instance = new this.Model(data);
    return await instance.save();
  }
}

