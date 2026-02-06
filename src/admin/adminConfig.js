import AdminJS from 'adminjs';
import * as AdminJSMongoose from '@adminjs/mongoose';
import { User, Product, Order, Promocode } from '../models/index.js';
import { Location } from '../models/Location/index.js';
import { ProductOffer } from '../models/ProductOffer/index.js';

/**
 * Конфигурация AdminJS
 */
export class AdminConfig {
  constructor() {
    AdminJS.registerAdapter({
      Resource: AdminJSMongoose.Resource,
      Database: AdminJSMongoose.Database,
    });
  }

  /**
   * @returns {AdminJS}
   */
  createAdminJS() {
    const userModel = new User();
    const productModel = new Product();
    const orderModel = new Order();
    const promocodeModel = new Promocode();
    const locationModel = new Location();
    const productOfferModel = new ProductOffer();

    return new AdminJS({
      resources: [
        {
          resource: userModel.getModel(),
          options: {
            properties: {
              _id: {
                isVisible: { list: true, filter: true, show: true, edit: false },
              },
              createdAt: {
                isVisible: { list: true, filter: true, show: true, edit: false },
              },
              updatedAt: {
                isVisible: { list: true, filter: true, show: true, edit: false },
              },
              locationId: {
                isVisible: { list: true, filter: true, show: true, edit: true },
                props: {
                  searchable: true,
                },
              },
              favorites: {
                isVisible: { list: false, filter: false, show: true, edit: false },
              },
            },
            actions: {
              new: {
                before: async (request) => {
                  return request;
                },
              },
              edit: {
                before: async (request) => {
                  return request;
                },
              },
            },
          },
        },
        {
          resource: productModel.getModel(),
          options: {
            properties: {
              _id: {
                isVisible: { list: true, filter: true, show: true, edit: false },
              },
              sku: {
                isVisible: { list: false, filter: false, show: true, edit: false },
              },
              slug: {
                isVisible: { list: false, filter: false, show: true, edit: true },
              },
              name: {
                isVisible: { list: true, filter: true, show: true, edit: true },
                position: 1,
              },
              price: {
                isVisible: { list: true, filter: true, show: true, edit: true },
                type: 'number',
                position: 2,
              },
              locationPrices: {
                isVisible: { list: false, filter: false, show: false, edit: false },
                type: 'mixed',
              },
              offers: {
                isVisible: { list: true, filter: true, show: true, edit: true },
                position: 3,
                type: 'reference',
                reference: 'ProductOffer',
                props: {
                  searchable: true,
                  multiple: true,
                },
              },
              quantity: {
                isVisible: { list: true, filter: true, show: true, edit: true },
                type: 'number',
                position: 4,
              },
              warehouse: {
                isVisible: { list: true, filter: true, show: true, edit: true },
                position: 5,
              },
              warehouse_label: {
                isVisible: { list: true, filter: false, show: true, edit: false },
              },
              isAvailable: {
                isVisible: { list: true, filter: true, show: true, edit: true },
                position: 6,
              },
              category: {
                isVisible: { list: true, filter: true, show: true, edit: true },
                position: 7,
              },
              description: {
                isVisible: { list: false, filter: false, show: true, edit: true },
                type: 'textarea',
              },
              tags: {
                isVisible: { list: false, filter: false, show: true, edit: true },
                type: 'string',
              },
              createdAt: {
                isVisible: { list: true, filter: true, show: true, edit: false },
              },
              updatedAt: {
                isVisible: { list: true, filter: true, show: true, edit: false },
              },
            },
            listProperties: ['name', 'price', 'quantity', 'warehouse', 'isAvailable', 'category', 'offers'],
            filterProperties: ['name', 'category', 'warehouse', 'isAvailable'],
            actions: {
              edit: {
                before: async (request) => {
                  if (request.payload?.offers !== undefined) {
                    if (!Array.isArray(request.payload.offers)) {
                      request.payload.offers = request.payload.offers ? [request.payload.offers] : [];
                    }
                    request.payload.offers = request.payload.offers.filter(id => id);
                  }
                  
                  if (request.payload?.offers && request.payload.offers.length > 0) {
                    request.payload.price = undefined;
                  }
                  
                  return request;
                },
              },
              new: {
                before: async (request) => {
                  if (request.payload?.offers !== undefined) {
                    if (!Array.isArray(request.payload.offers)) {
                      request.payload.offers = request.payload.offers ? [request.payload.offers] : [];
                    }
                    request.payload.offers = request.payload.offers.filter(id => id);
                  }
                  
                  if (request.payload?.offers && request.payload.offers.length > 0) {
                    request.payload.price = undefined;
                  }
                  
                  return request;
                },
              },
            },
          },
        },
        {
          resource: orderModel.getModel(),
          options: {
            properties: {
              orderNumber: {
                isVisible: { list: true, filter: true, show: true, edit: false },
                position: 1,
              },
              'customer.name': {
                isVisible: { list: true, filter: true, show: true, edit: false },
                position: 2,
              },
              'customer.phone': {
                isVisible: { list: true, filter: false, show: true, edit: false },
              },
              'customer.email': {
                isVisible: { list: true, filter: true, show: true, edit: false },
              },
              totalAmount: {
                isVisible: { list: true, filter: true, show: true, edit: false },
                type: 'number',
              },
              status: {
                isVisible: { list: true, filter: true, show: true, edit: true },
              },
              items: {
                isVisible: { list: false, filter: false, show: true, edit: false },
              },
              createdAt: {
                isVisible: { list: true, filter: true, show: true, edit: false },
              },
            },
            listProperties: ['orderNumber', 'customer.name', 'customer.email', 'totalAmount', 'status', 'createdAt'],
          },
        },
        {
          resource: promocodeModel.getModel(),
          options: {
            properties: {
              code: {
                isVisible: { list: true, filter: true, show: true, edit: true },
                position: 1,
              },
              name: {
                isVisible: { list: true, filter: false, show: true, edit: true },
                position: 2,
              },
              discountType: {
                isVisible: { list: true, filter: true, show: true, edit: true },
              },
              discountValue: {
                isVisible: { list: true, filter: false, show: true, edit: true },
              },
              validUntil: {
                isVisible: { list: true, filter: true, show: true, edit: true },
              },
              isActive: {
                isVisible: { list: true, filter: true, show: true, edit: true },
              },
            },
            listProperties: ['code', 'name', 'discountType', 'discountValue', 'validUntil', 'isActive'],
          },
        },
        {
          resource: locationModel.getModel(),
          options: {
            properties: {
              _id: {
                isVisible: { list: true, filter: true, show: true, edit: false },
              },
              name: {
                isVisible: { list: true, filter: true, show: true, edit: true },
                position: 1,
              },
              code: {
                isVisible: { list: true, filter: true, show: true, edit: true },
                position: 2,
              },
              region: {
                isVisible: { list: true, filter: false, show: true, edit: true },
                position: 3,
              },
              country: {
                isVisible: { list: true, filter: false, show: true, edit: true },
                position: 4,
              },
              latitude: {
                isVisible: { list: false, filter: false, show: true, edit: true },
              },
              longitude: {
                isVisible: { list: false, filter: false, show: true, edit: true },
              },
              isActive: {
                isVisible: { list: true, filter: true, show: true, edit: true },
                position: 5,
              },
              createdAt: {
                isVisible: { list: false, filter: false, show: true, edit: false },
              },
              updatedAt: {
                isVisible: { list: false, filter: false, show: true, edit: false },
              },
            },
            listProperties: ['name', 'code', 'region', 'country', 'isActive'],
          },
        },
        {
          resource: productOfferModel.getModel(),
          options: {
            properties: {
              _id: {
                isVisible: { list: true, filter: true, show: true, edit: false },
              },
              productId: {
                isVisible: { list: true, filter: true, show: true, edit: true },
                position: 1,
                type: 'reference',
                reference: 'Product',
                props: {
                  searchable: true,
                },
              },
              sku: {
                isVisible: { list: true, filter: true, show: true, edit: true },
                position: 2,
              },
              name: {
                isVisible: { list: true, filter: false, show: true, edit: true },
                position: 3,
              },
              attributes: {
                isVisible: { list: false, filter: false, show: false, edit: false },
                type: 'mixed',
              },
              price: {
                isVisible: { list: true, filter: true, show: true, edit: true },
                type: 'number',
                position: 4,
              },
              locationPrices: {
                isVisible: { list: false, filter: false, show: false, edit: false },
                type: 'mixed',
              },
              quantity: {
                isVisible: { list: true, filter: true, show: true, edit: true },
                type: 'number',
                position: 5,
              },
              isAvailable: {
                isVisible: { list: true, filter: true, show: true, edit: true },
                position: 6,
              },
              image: {
                isVisible: { list: false, filter: false, show: true, edit: true },
              },
              createdAt: {
                isVisible: { list: false, filter: false, show: true, edit: false },
              },
              updatedAt: {
                isVisible: { list: false, filter: false, show: true, edit: false },
              },
            },
            listProperties: ['sku', 'name', 'productId', 'price', 'quantity', 'isAvailable'],
            actions: {
              new: {
                before: async (request) => {
                  return request;
                },
              },
              edit: {
                before: async (request) => {
                  return request;
                },
              },
            },
          },
        },
      ],
      rootPath: '/admin',
      branding: {
        companyName: 'Тестовая Админка',
        softwareBrothers: false,
        logo: false,
      },
      locale: {
        language: 'ru',
        translations: {
          labels: {
            User: 'Пользователи',
            Product: 'Товары',
            Order: 'Заказы',
            Promocode: 'Промокоды',
            Location: 'Местоположения',
            ProductOffer: 'Торговые предложения',
          },
          properties: {
            name: 'Имя',
            email: 'Email',
            role: 'Роль',
            createdAt: 'Дата создания',
            updatedAt: 'Дата обновления',
            locationId: 'Местоположение',
            sku: 'Артикул (SKU)',
            slug: 'URL Slug',
            description: 'Описание',
            price: 'Цена',
            quantity: 'Количество',
            warehouse: 'Склад',
            warehouse_label: 'Название склада',
            isAvailable: 'Доступен',
            category: 'Категория',
            tags: 'Теги',
            offers: 'Торговые предложения (SKU)',
            orderNumber: 'Номер заказа',
            totalAmount: 'Сумма заказа',
            status: 'Статус',
            items: 'Товары',
            code: 'Код промокода',
            name: 'Название',
            discountType: 'Тип скидки',
            discountValue: 'Значение скидки',
            validUntil: 'Действует до',
            isActive: 'Активен',
            code: 'Код города',
            region: 'Регион',
            country: 'Страна',
            latitude: 'Широта',
            longitude: 'Долгота',
            productId: 'ID товара',
            attributes: 'Характеристики (цвет, размер и т.п.)',
            locationPrices: 'Цены по городам',
            image: 'Изображение вариации',
          },
        },
      },
    });
  }
}

