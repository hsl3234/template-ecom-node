import jwt from 'jsonwebtoken';
import { User } from '../models/User/index.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

/**
 * Middleware для проверки JWT токена
 */
export const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Токен доступа отсутствует',
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const userModel = new User();
    const Model = userModel.getModel();
    const user = await Model.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Пользователь не найден',
      });
    }

    req.user = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Неверный токен',
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Токен истек',
      });
    }
    
    console.error('Ошибка проверки токена:', error);
    return res.status(500).json({
      success: false,
      message: 'Ошибка проверки токена',
    });
  }
};

/**
 * Генерация JWT токена
 */
export const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
};

