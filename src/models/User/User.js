import mongoose from 'mongoose';
import { BaseModel } from '../BaseModel.js';

/**
 * Модель пользователя
 * Применяется принцип Single Responsibility (SOLID)
 * Каждая модель отвечает только за свою сущность
 */
export class User extends BaseModel {
  constructor() {
    const userSchema = new mongoose.Schema({
      name: {
        type: String,
        required: [true, 'Имя пользователя обязательно'],
        trim: true,
        minlength: [2, 'Имя должно содержать минимум 2 символа'],
        maxlength: [100, 'Имя не должно превышать 100 символов'],
      },
      email: {
        type: String,
        required: [true, 'Email обязателен'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Неверный формат email'],
      },
      phone: {
        type: String,
        trim: true,
        default: null,
      },
      address: {
        type: String,
        trim: true,
        default: null,
      },
      password: {
        type: String,
        trim: true,
        default: null,
        select: false,
      },
      role: {
        type: String,
        enum: {
          values: ['admin', 'user', 'moderator'],
          message: 'Роль должна быть: admin, user или moderator',
        },
        default: 'user',
      },
      favorites: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: 'Product',
        default: [],
      },
      locationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Location',
        default: null,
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
    userSchema.pre('save', function (next) {
      if (!this.isNew) {
        this.updatedAt = Date.now();
      }
      next();
    });
    userSchema.methods.comparePassword = async function(candidatePassword) {
      if (!this.password) {
        return false;
      }
      const bcrypt = await import('bcryptjs');
      return bcrypt.default.compare(candidatePassword, this.password);
    };
    userSchema.methods.isAdmin = function () {
      return this.role === 'admin';
    };

    userSchema.methods.isModerator = function () {
      return this.role === 'moderator' || this.role === 'admin';
    };
    userSchema.statics.findByEmail = function (email) {
      return this.findOne({ email: email.toLowerCase() });
    };

    userSchema.statics.findByRole = function (role) {
      return this.find({ role });
    };

    super(userSchema, 'User');
  }

  /**
   * Валидация пользователя перед сохранением
   * @param {Object} userData
   * @returns {Promise<boolean>}
   */
  async validateUser(userData) {
    const instance = new this.Model(userData);
    try {
      await instance.validate();
      return true;
    } catch (error) {
      throw new Error(`Ошибка валидации: ${error.message}`);
    }
  }

  /**
   * Получить всех администраторов
   * @returns {Promise<Array>}
   */
  async getAdmins() {
    return await this.Model.find({ role: 'admin' });
  }
}

