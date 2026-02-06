import express from 'express';
import { ProductService } from '../../services/ProductService.js';
import { Product } from '../../models/Product/index.js';

const router = express.Router();
const productService = new ProductService();

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Получить список товаров
 *     tags: [Products]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Фильтр по категории
 *       - in: query
 *         name: warehouse
 *         schema:
 *           type: string
 *         description: Фильтр по складу
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *         description: Минимальная цена
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *         description: Максимальная цена
 *       - in: query
 *         name: isAvailable
 *         schema:
 *           type: boolean
 *         description: Только доступные товары
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Поиск по названию, описанию или SKU
 *     responses:
 *       200:
 *         description: Список товаров
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Product'
 *                 count:
 *                   type: number
 *       500:
 *         description: Ошибка сервера
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/', async (req, res) => {
  try {
    const { category, warehouse, minPrice, maxPrice, isAvailable, search, brand, locationId } = req.query;
    const filters = {};
    
    if (category && category !== 'all') {
      filters.category = category;
    }
    
    if (warehouse && warehouse !== 'all') {
      filters.warehouse = warehouse;
    }
    
    if (brand && brand !== 'all') {
      filters.brand = brand;
    }
    
    if (minPrice || maxPrice) {
      filters.price = {};
      if (minPrice) {
        filters.price.$gte = parseFloat(minPrice);
      }
      if (maxPrice) {
        filters.price.$lte = parseFloat(maxPrice);
      }
    }
    
    if (isAvailable === 'true') {
      filters.isAvailable = true;
      filters.quantity = { $gt: 0 };
    }
    
    if (search) {
      filters.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
      ];
    }

    const collection = await productService.getAllProducts(filters, {
      includeStats: true,
      locationId: locationId || null,
    });

    const products = collection.toArray();

    res.json({
      success: true,
      data: products,
      count: products.length,
    });
  } catch (error) {
    console.error('Ошибка при получении товаров:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении товаров',
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/products/popular:
 *   get:
 *     summary: Получить популярные товары
 *     tags: [Products]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: number
 *           default: 10
 *         description: Количество товаров
 *     responses:
 *       200:
 *         description: Список популярных товаров
 */
router.get('/popular', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const productModel = new Product();
    const Model = productModel.getModel();
    const products = await Model.findPopular(limit).populate('offers');
    
    const collection = await productService.getAllProducts({}, {
      includeStats: true,
    });
    const Resource = (await import('../../resources/ProductResource.js')).ProductResource;
    const ResourceCollection = (await import('../../resources/index.js')).ResourceCollection;
    
    const resourceCollection = new ResourceCollection(products, Resource, {
      includeStats: true,
      locationId: locationId || null,
    });

    res.json({
      success: true,
      data: resourceCollection.toArray(),
      count: products.length,
    });
  } catch (error) {
    console.error('Ошибка при получении популярных товаров:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении популярных товаров',
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/products/promo:
 *   get:
 *     summary: Получить промо товары
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: Список промо товаров
 */
router.get('/promo', async (req, res) => {
  try {
    const { locationId } = req.query;
    const productModel = new Product();
    const Model = productModel.getModel();
    const products = await Model.findPromo().populate('offers');
    
    const Resource = (await import('../../resources/ProductResource.js')).ProductResource;
    const ResourceCollection = (await import('../../resources/index.js')).ResourceCollection;
    
    const resourceCollection = new ResourceCollection(products, Resource, {
      includeStats: true,
      locationId: locationId || null,
    });

    res.json({
      success: true,
      data: resourceCollection.toArray(),
      count: products.length,
    });
  } catch (error) {
    console.error('Ошибка при получении промо товаров:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении промо товаров',
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/products/brands:
 *   get:
 *     summary: Получить список брендов
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: Список брендов
 */
router.get('/brands', async (req, res) => {
  try {
    const collection = await productService.getAllProducts();
    const products = collection.toArray();
    
    const brands = [...new Set(products.map(p => p.brand).filter(Boolean))].sort();
    
    res.json({
      success: true,
      data: brands,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении брендов',
    });
  }
});

/**
 * @swagger
 * /api/products/{id}/view:
 *   post:
 *     summary: Увеличить счетчик просмотров товара
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Счетчик просмотров увеличен
 */
router.post('/:id/view', async (req, res) => {
  try {
    const productModel = new Product();
    const product = await productModel.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Товар не найден',
      });
    }

    await product.incrementViews();

    res.json({
      success: true,
      message: 'Просмотр засчитан',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Ошибка при обновлении просмотров',
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     summary: Получить товар по ID или slug
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID товара или slug
 *     responses:
 *       200:
 *         description: Данные товара
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Product'
 *       404:
 *         description: Товар не найден
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/:id', async (req, res) => {
  try {
    const { locationId } = req.query;
    const productModel = new Product();
    const Model = productModel.getModel();
    
    console.log('API: Searching for product with id/slug:', req.params.id);
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(req.params.id);
    console.log('API: Is ObjectId?', isObjectId);
    
    let product;
    if (!isObjectId) {
        console.log('API: Searching by slug:', req.params.id);
        product = await Model.findBySlug(req.params.id).populate('offers');
        console.log('API: Found by slug?', !!product);
    } else {
      console.log('API: Searching by ID:', req.params.id);
      try {
        product = await Model.findById(req.params.id).populate('offers');
        console.log('API: Found by ID?', !!product);
      } catch (e) {
        console.log('API: Error searching by ID:', e.message);
        product = null;
      }
      if (!product) {
        product = await Model.findBySlug(req.params.id).populate('offers');
        console.log('API: Found by slug after ID search?', !!product);
      }
    }
    
    if (!product) {
      console.log('API: Product not found');
      return res.status(404).json({
        success: false,
        message: 'Товар не найден',
      });
    }
    
    console.log('API: Product found:', product.name, 'slug:', product.slug);
    await product.incrementViews();
    const warehouseAvailability = await Model.aggregate([
      { $match: { sku: product.sku } },
      {
        $group: {
          _id: '$warehouse',
          totalQuantity: { $sum: '$quantity' },
          isAvailable: { $max: { $cond: [{ $and: [{ $gt: ['$quantity', 0] }, { $eq: ['$isAvailable', true] }] }, true, false] } },
        }
      }
    ]);
    const warehouseLabels = {
      main: 'Главный склад',
      secondary: 'Второй склад',
      warehouse_1: 'Склад 1',
      warehouse_2: 'Склад 2',
      store: 'Магазин',
    };

    const warehouses = {};
    Object.keys(warehouseLabels).forEach(key => {
      warehouses[key] = {
        label: warehouseLabels[key],
        quantity: 0,
        available: false,
      };
    });

    warehouseAvailability.forEach(item => {
      if (warehouses[item._id]) {
        warehouses[item._id].quantity = item.totalQuantity;
        warehouses[item._id].available = item.isAvailable;
      }
    });
    const productData = await productService.getProductById(req.params.id, {
      includeStats: true,
      locationId: locationId || null,
    });
    
    res.json({
      success: true,
      data: {
        ...productData,
        warehouse_availability: warehouses,
      },
    });
  } catch (error) {
    console.error('Ошибка при получении товара:', error);
    res.status(404).json({
      success: false,
      message: 'Товар не найден',
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/products/meta/categories:
 *   get:
 *     summary: Получить список категорий товаров
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: Список категорий
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: string
 */
router.get('/meta/categories', async (req, res) => {
  try {
    const collection = await productService.getAllProducts();
    const products = collection.toArray();
    
    const categories = [...new Set(products.map(p => p.category))].filter(Boolean);
    
    res.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении категорий',
    });
  }
});

export default router;
