import express from 'express';
import { Promocode } from '../../models/Promocode/index.js';

const router = express.Router();

/**
 * @swagger
 * /api/promocodes:
 *   get:
 *     summary: Получить список активных промокодов
 *     tags: [Promocodes]
 *     responses:
 *       200:
 *         description: Список промокодов
 */
router.get('/', async (req, res) => {
  try {
    const promocodeModel = new Promocode();
    const Model = promocodeModel.getModel();
    const promocodes = await Model.findActive();

    res.json({
      success: true,
      data: promocodes,
    });
  } catch (error) {
    console.error('Ошибка при получении промокодов:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении промокодов',
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/promocodes/validate:
 *   post:
 *     summary: Проверить и применить промокод
 *     tags: [Promocodes]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - code
 *               - orderAmount
 *             properties:
 *               code:
 *                 type: string
 *               orderAmount:
 *                 type: number
 *     responses:
 *       200:
 *         description: Промокод валиден
 *       400:
 *         description: Промокод невалиден
 */
router.post('/validate', async (req, res) => {
  try {
    const { code, orderAmount } = req.body;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: 'Код промокода обязателен',
      });
    }

    const promocodeModel = new Promocode();
    const Model = promocodeModel.getModel();
    const promocode = await Model.findByCode(code);

    if (!promocode) {
      return res.status(400).json({
        success: false,
        message: 'Промокод не найден',
      });
    }

    if (!promocode.isValid()) {
      return res.status(400).json({
        success: false,
        message: 'Промокод недействителен или истек',
      });
    }

    const discount = promocode.calculateDiscount(orderAmount || 0);

    res.json({
      success: true,
      data: {
        promocode: promocode,
        discount: discount,
        discountType: promocode.discountType,
        discountValue: promocode.discountValue,
      },
    });
  } catch (error) {
    console.error('Ошибка при проверке промокода:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при проверке промокода',
      error: error.message,
    });
  }
});

export default router;

