import express from 'express';
import { Order } from '../../models/Order/index.js';
import { User } from '../../models/User/index.js';
import { authenticateToken } from '../../middleware/auth.js';

const router = express.Router();

/**
 * @swagger
 * /api/orders:
 *   post:
 *     summary: Создать новый заказ
 *     tags: [Orders]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateOrderRequest'
 *           example:
 *             items:
 *               - productId: "507f1f77bcf86cd799439011"
 *                 name: "Смартфон Samsung Galaxy S23"
 *                 sku: "PHONE-SAM-S23-256"
 *                 price: 69999
 *                 quantity: 1
 *             customer:
 *               name: "Иван Иванов"
 *               phone: "+7 (999) 123-45-67"
 *               email: "ivan@example.com"
 *               address: "г. Москва, ул. Примерная, д. 1"
 *               comment: "Позвоните перед доставкой"
 *     responses:
 *       200:
 *         description: Заказ успешно создан
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Order'
 *                 message:
 *                   type: string
 *       400:
 *         description: Ошибка валидации
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Ошибка сервера
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { items, customer, locationId } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Товары в заказе обязательны',
      });
    }
    const userModel = new User();
    const UserModel = userModel.getModel();
    const user = await UserModel.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Пользователь не найден',
      });
    }
    const customerData = customer || {
      name: user.name,
      phone: user.phone || '',
      email: user.email,
      address: user.address || '',
    };

    if (!customerData.name || !customerData.phone || !customerData.email) {
      return res.status(400).json({
        success: false,
        message: 'Необходимо заполнить имя, телефон и email в профиле',
      });
    }
    const totalAmount = items.reduce((sum, item) => {
      return sum + (item.price * item.quantity);
    }, 0);
    const orderModel = new Order();
    const order = await orderModel.create({
      userId: req.user.id,
      items: items.map(item => ({
        productId: item.productId,
        offerId: item.offerId || null,
        name: item.name,
        sku: item.sku,
        attributes: item.attributes || {},
        price: item.price,
        quantity: item.quantity,
      })),
      totalAmount,
      customer: customerData,
      locationId: locationId || user.locationId || null,
      status: 'pending',
    });

    res.json({
      success: true,
      data: order,
      message: 'Заказ успешно создан',
    });
  } catch (error) {
    console.error('Ошибка при создании заказа:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при создании заказа',
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/orders/{orderNumber}:
 *   get:
 *     summary: Получить заказ по номеру
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: orderNumber
 *         required: true
 *         schema:
 *           type: string
 *         description: Номер заказа
 *     responses:
 *       200:
 *         description: Данные заказа
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Order'
 *       404:
 *         description: Заказ не найден
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Ошибка сервера
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/:orderNumber', async (req, res) => {
  try {
    const orderModel = new Order();
    const Model = orderModel.getModel();
    const order = await Model.findByOrderNumber(req.params.orderNumber);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Заказ не найден',
      });
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error('Ошибка при получении заказа:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении заказа',
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/orders/reorder/{orderNumber}:
 *   post:
 *     summary: Создать повторный заказ по номеру существующего заказа
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: orderNumber
 *         required: true
 *         schema:
 *           type: string
 *         description: Номер заказа для повторения
 *     responses:
 *       200:
 *         description: Повторный заказ успешно создан
 *       404:
 *         description: Исходный заказ не найден
 */
router.post('/reorder/:orderNumber', async (req, res) => {
  try {
    const orderModel = new Order();
    const Model = orderModel.getModel();
    const originalOrder = await Model.findByOrderNumber(req.params.orderNumber);

    if (!originalOrder) {
      return res.status(404).json({
        success: false,
        message: 'Заказ не найден',
      });
    }
    const newOrder = await orderModel.create({
      items: originalOrder.items.map(item => ({
        productId: item.productId,
        name: item.name,
        sku: item.sku,
        price: item.price,
        quantity: item.quantity,
      })),
      totalAmount: originalOrder.totalAmount,
      customer: {
        name: originalOrder.customer.name,
        phone: originalOrder.customer.phone,
        email: originalOrder.customer.email,
        address: originalOrder.customer.address,
        comment: `Повторный заказ от ${originalOrder.orderNumber}`,
      },
      status: 'pending',
    });

    res.json({
      success: true,
      data: newOrder,
      message: 'Повторный заказ успешно создан',
    });
  } catch (error) {
    console.error('Ошибка при создании повторного заказа:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при создании повторного заказа',
      error: error.message,
    });
  }
});

export default router;
