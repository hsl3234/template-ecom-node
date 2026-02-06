import mongoose from 'mongoose';
import { BaseModel } from '../BaseModel.js';

/**
 * Модель местоположения (города)
 */
export class Location extends BaseModel {
  constructor() {
    const locationSchema = new mongoose.Schema({
      name: {
        type: String,
        required: [true, 'Название города обязательно'],
        trim: true,
        unique: true,
      },
      code: {
        type: String,
        required: [true, 'Код города обязателен'],
        trim: true,
        uppercase: true,
        unique: true,
      },
      region: {
        type: String,
        trim: true,
      },
      country: {
        type: String,
        default: 'Россия',
        trim: true,
      },
      isActive: {
        type: Boolean,
        default: true,
      },
      latitude: {
        type: Number,
      },
      longitude: {
        type: Number,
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
    locationSchema.index({ code: 1 });
    locationSchema.index({ isActive: 1 });
    locationSchema.index({ name: 1 });
    locationSchema.pre('save', function (next) {
      if (!this.isNew) {
        this.updatedAt = Date.now();
      }
      next();
    });
    locationSchema.statics.findActive = function () {
      return this.find({ isActive: true }).sort({ name: 1 });
    };

    locationSchema.statics.findByCode = function (code) {
      return this.findOne({ code: code.toUpperCase() });
    };

    super(locationSchema, 'Location');
  }
}



