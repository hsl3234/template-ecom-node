import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'ShopStore API',
      version: '1.0.0',
      description: 'API для интернет-магазина ShopStore',
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server',
      },
    ],
    components: {
      schemas: {
        Product: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'ID товара',
            },
            name: {
              type: 'string',
              description: 'Название товара',
            },
            sku: {
              type: 'string',
              description: 'Артикул (SKU)',
            },
            description: {
              type: 'string',
              description: 'Описание товара',
            },
            price: {
              type: 'number',
              description: 'Цена товара',
            },
            quantity: {
              type: 'number',
              description: 'Количество на складе',
            },
            warehouse: {
              type: 'string',
              description: 'Склад',
            },
            isAvailable: {
              type: 'boolean',
              description: 'Доступен ли товар',
            },
            category: {
              type: 'string',
              description: 'Категория товара',
            },
          },
        },
        OrderItem: {
          type: 'object',
          required: ['productId', 'name', 'sku', 'price', 'quantity'],
          properties: {
            productId: {
              type: 'string',
              description: 'ID товара',
            },
            name: {
              type: 'string',
              description: 'Название товара',
            },
            sku: {
              type: 'string',
              description: 'Артикул товара',
            },
            price: {
              type: 'number',
              description: 'Цена товара',
            },
            quantity: {
              type: 'number',
              description: 'Количество',
            },
          },
        },
        Customer: {
          type: 'object',
          required: ['name', 'phone', 'email'],
          properties: {
            name: {
              type: 'string',
              description: 'Имя клиента',
            },
            phone: {
              type: 'string',
              description: 'Телефон клиента',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Email клиента',
            },
            address: {
              type: 'string',
              description: 'Адрес доставки',
            },
            comment: {
              type: 'string',
              description: 'Комментарий к заказу',
              maxLength: 500,
            },
          },
        },
        CreateOrderRequest: {
          type: 'object',
          required: ['items', 'customer'],
          properties: {
            items: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/OrderItem',
              },
              description: 'Список товаров в заказе',
            },
            customer: {
              $ref: '#/components/schemas/Customer',
            },
          },
        },
        Order: {
          type: 'object',
          properties: {
            orderNumber: {
              type: 'string',
              description: 'Номер заказа',
            },
            items: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/OrderItem',
              },
            },
            totalAmount: {
              type: 'number',
              description: 'Общая сумма заказа',
            },
            customer: {
              $ref: '#/components/schemas/Customer',
            },
            status: {
              type: 'string',
              enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
              description: 'Статус заказа',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            message: {
              type: 'string',
              description: 'Сообщение об ошибке',
            },
            error: {
              type: 'string',
              description: 'Детали ошибки',
            },
          },
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            data: {
              type: 'object',
            },
            message: {
              type: 'string',
            },
          },
        },
      },
    },
  },
  apis: ['./src/routes/api/*.js'], // пути к файлам с API
};

export const swaggerSpec = swaggerJsdoc(options);

