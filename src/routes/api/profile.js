import express from 'express';
import { User } from '../../models/User/index.js';
import { Order } from '../../models/Order/index.js';
import { Product } from '../../models/Product/index.js';
import { UserResource } from '../../resources/index.js';
import { authenticateToken } from '../../middleware/auth.js';

const router = express.Router();

/**
 * @swagger
 * /api/profile:
 *   get:
 *     summary: Получить профиль текущего авторизованного пользователя
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Данные профиля пользователя
 *       401:
 *         description: Не авторизован
 */
router.get('/', authenticateToken, async (req, res) => {
  try {
    const userModel = new User();
    const Model = userModel.getModel();
    const user = await Model.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Пользователь не найден',
      });
    }

    const resource = new UserResource(user);
    res.json({
      success: true,
      data: resource.toJSON(),
    });
  } catch (error) {
    console.error('Ошибка при получении профиля:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении профиля',
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/profile:
 *   put:
 *     summary: Обновить контактные данные текущего пользователя
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               phone:
 *                 type: string
 *               address:
 *                 type: string
 *     responses:
 *       200:
 *         description: Профиль успешно обновлен
 *       401:
 *         description: Не авторизован
 */
router.put('/', authenticateToken, async (req, res) => {
  try {
    const { phone, address } = req.body;
    const userModel = new User();
    const Model = userModel.getModel();
    const user = await Model.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Пользователь не найден',
      });
    }
    if (phone !== undefined) {
      user.phone = phone;
    }
    if (address !== undefined) {
      user.address = address;
    }

    await user.save();

    const resource = new UserResource(user);
    res.json({
      success: true,
      data: resource.toJSON(),
      message: 'Контактные данные успешно обновлены',
    });
  } catch (error) {
    console.error('Ошибка при обновлении профиля:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при обновлении профиля',
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/profile/orders:
 *   get:
 *     summary: Получить историю заказов текущего пользователя
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: История заказов
 *       401:
 *         description: Не авторизован
 */
router.get('/orders', authenticateToken, async (req, res) => {
  try {
    const orderModel = new Order();
    const Model = orderModel.getModel();
    const orders = await Model.find({
      userId: req.user.id,
    })
      .sort({ createdAt: -1 })
      .populate('items.productId', 'name image slug')
      .lean();

    res.json({
      success: true,
      data: orders,
    });
  } catch (error) {
    console.error('Ошибка при получении истории заказов:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении истории заказов',
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/profile/favorites:
 *   get:
 *     summary: Получить избранные товары текущего пользователя
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Список избранных товаров
 *       401:
 *         description: Не авторизован
 */
router.get('/favorites', authenticateToken, async (req, res) => {
  try {
    const userModel = new User();
    const Model = userModel.getModel();
    const user = await Model.findById(req.user.id).populate('favorites');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Пользователь не найден',
      });
    }
    const productModel = new Product();
    const ProductModel = productModel.getModel();
    const products = await ProductModel.find({
      _id: { $in: user.favorites || [] },
    }).lean();

    res.json({
      success: true,
      data: products,
    });
  } catch (error) {
    console.error('Ошибка при получении избранного:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении избранного',
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/profile/favorites:
 *   put:
 *     summary: Обновить список избранных товаров
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               favorites:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Массив ID товаров
 *     responses:
 *       200:
 *         description: Избранное успешно обновлено
 *       401:
 *         description: Не авторизован
 */
router.put('/favorites', authenticateToken, async (req, res) => {
  try {
    const { favorites } = req.body;

    if (!Array.isArray(favorites)) {
      return res.status(400).json({
        success: false,
        message: 'favorites должен быть массивом',
      });
    }

    const userModel = new User();
    const Model = userModel.getModel();
    const user = await Model.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Пользователь не найден',
      });
    }
    const productModel = new Product();
    const ProductModel = productModel.getModel();
    const validProducts = await ProductModel.find({
      _id: { $in: favorites },
    }).select('_id').lean();

    const validProductIds = validProducts.map(p => p._id);
    user.favorites = validProductIds;

    await user.save();
    const products = await ProductModel.find({
      _id: { $in: user.favorites },
    }).lean();

    res.json({
      success: true,
      data: products,
      message: 'Избранное успешно обновлено',
    });
  } catch (error) {
    console.error('Ошибка при обновлении избранного:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при обновлении избранного',
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/profile/favorites/{productId}:
 *   post:
 *     summary: Добавить товар в избранное
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Товар добавлен в избранное
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Товар не найден
 */
router.post('/favorites/:productId', authenticateToken, async (req, res) => {
  try {
    const { productId } = req.params;

    const userModel = new User();
    const Model = userModel.getModel();
    const user = await Model.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Пользователь не найден',
      });
    }
    const productModel = new Product();
    const ProductModel = productModel.getModel();
    const product = await ProductModel.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Товар не найден',
      });
    }
    if (!user.favorites.includes(productId)) {
      user.favorites.push(productId);
      await user.save();
    }

    res.json({
      success: true,
      message: 'Товар добавлен в избранное',
    });
  } catch (error) {
    console.error('Ошибка при добавлении в избранное:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при добавлении в избранное',
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/profile/favorites/{productId}:
 *   delete:
 *     summary: Удалить товар из избранного
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Товар удален из избранного
 *       401:
 *         description: Не авторизован
 */
router.delete('/favorites/:productId', authenticateToken, async (req, res) => {
  try {
    const { productId } = req.params;

    const userModel = new User();
    const Model = userModel.getModel();
    const user = await Model.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Пользователь не найден',
      });
    }
    user.favorites = user.favorites.filter(
      favId => favId.toString() !== productId
    );
    await user.save();

    res.json({
      success: true,
      message: 'Товар удален из избранного',
    });
  } catch (error) {
    console.error('Ошибка при удалении из избранного:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при удалении из избранного',
      error: error.message,
    });
  }
});

export default router;

