import express from 'express';
import { ProductOffer } from '../../models/ProductOffer/index.js';

const router = express.Router();

/**
 * @swagger
 * /api/product-offers/product/{productId}:
 *   get:
 *     summary: Получить все вариации товара
 *     tags: [ProductOffers]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: locationId
 *         schema:
 *           type: string
 *         description: ID города для расчета цены
 *     responses:
 *       200:
 *         description: Список вариаций товара
 */
router.get('/product/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    const { locationId } = req.query;
    
    const productOfferModel = new ProductOffer();
    const Model = productOfferModel.getModel();
    const offers = await Model.findByProduct(productId);

    const offersData = offers.map(offer => {
      const offerObj = offer.toObject();
      const price = locationId ? offer.getPriceForLocation(locationId) : offer.price;
      
      return {
        id: offerObj._id.toString(),
        productId: offerObj.productId?.toString() || null,
        sku: offerObj.sku,
        name: offerObj.name,
        attributes: offerObj.attributes ? Object.fromEntries(offerObj.attributes) : {},
        price: offerObj.price,
        current_price: price,
        price_formatted: new Intl.NumberFormat('ru-RU', {
          style: 'currency',
          currency: 'RUB',
          minimumFractionDigits: 2,
        }).format(price),
        quantity: offerObj.quantity,
        is_available: offerObj.isAvailable,
        image: offerObj.image || null,
      };
    });

    res.json({
      success: true,
      data: offersData,
    });
  } catch (error) {
    console.error('Ошибка при получении вариаций товара:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении вариаций товара',
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/product-offers/{id}:
 *   get:
 *     summary: Получить вариацию по ID
 *     tags: [ProductOffers]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: locationId
 *         schema:
 *           type: string
 *         description: ID города для расчета цены
 *     responses:
 *       200:
 *         description: Данные вариации
 *       404:
 *         description: Вариация не найдена
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { locationId } = req.query;
    
    const productOfferModel = new ProductOffer();
    const Model = productOfferModel.getModel();
    const offer = await Model.findById(id);

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: 'Вариация не найдена',
      });
    }

    const offerObj = offer.toObject();
    const price = locationId ? offer.getPriceForLocation(locationId) : offer.price;

    res.json({
      success: true,
      data: {
        id: offerObj._id.toString(),
        productId: offerObj.productId?.toString() || null,
        sku: offerObj.sku,
        name: offerObj.name,
        attributes: offerObj.attributes ? Object.fromEntries(offerObj.attributes) : {},
        price: offerObj.price,
        current_price: price,
        price_formatted: new Intl.NumberFormat('ru-RU', {
          style: 'currency',
          currency: 'RUB',
          minimumFractionDigits: 2,
        }).format(price),
        quantity: offerObj.quantity,
        is_available: offerObj.isAvailable,
        image: offerObj.image || null,
      },
    });
  } catch (error) {
    console.error('Ошибка при получении вариации:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении вариации',
      error: error.message,
    });
  }
});

export default router;


