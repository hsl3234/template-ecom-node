# Шаблонный e-commerce проект на Node.js + React (AdminJS)

Этот проект — **шаблон произвольного e-commerce магазина**, построенный на **Node.js + React**, с базовой админкой через AdminJS.  
Он предназначен для старта любого онлайн-магазина: можно подключать товары, категории, пользователей, заказы и расширять по своему усмотрению.  
Проект в работе, многие идеи пока не доделаны — дорабатывайте как хотите

P.S. Это мой первый опыт с нодой в принципе

## Архитектура проекта

Многослойная архитектура с разделением ответственности:

- **Models** — модели данных (наследование от BaseModel)
- **Repositories** — слой доступа к данным (Repository Pattern)
- **Services** — бизнес-логика
- **Resources** — трансформация данных (аналог Laravel Resources)
- **Interfaces** — контракты для абстракций
- **Config** — конфигурация приложения
- **Admin** — конфигурация AdminJS
- **Client (React)** — frontend магазин / админка

## Структура проекта

```
.
├── server.js                    # Точка входа приложения
├── src/
│   ├── app.js                   # Основной класс приложения
│   ├── models/                  # Модели данных
│   │   ├── BaseModel.js        # Базовый класс для всех моделей
│   │   ├── User/               # Модель пользователя
│   │   │   ├── User.js
│   │   │   └── index.js
│   │   └── index.js            # Централизованный экспорт
│   ├── repositories/            # Слой доступа к данным
│   │   ├── UserRepository.js   # Репозиторий пользователей
│   │   └── index.js
│   ├── services/                # Бизнес-логика
│   │   └── UserService.js      # Сервис для работы с пользователями
│   ├── resources/               # Resources для трансформации данных (аналог Laravel)
│   │   ├── BaseResource.js     # Базовый класс Resource
│   │   ├── UserResource.js     # Resource для пользователей
│   │   ├── ResourceCollection.js # Коллекция ресурсов
│   │   └── index.js
│   ├── interfaces/              # Интерфейсы (контракты)
│   │   ├── IModel.js           # Интерфейс модели
│   │   └── IRepository.js      # Интерфейс репозитория
│   ├── config/                  # Конфигурация
│   │   └── database.js         # Конфигурация БД
│   ├── admin/                   # Конфигурация AdminJS
│   │   └── adminConfig.js
│   └── examples/                # Примеры использования
│       └── resourceExample.js
├── package.json
├── .gitignore
└── README.md
```

## Быстрый старт

### 1. Установка зависимостей

```bash
npm install
```

### 2. Настройка MongoDB

**Вариант А: OSPanel MongoDB**
- Включите MongoDB в панели OSPanel
- По умолчанию используется: `mongodb://127.127.126.28:27017/test-admin`

**Вариант Б: Локальная MongoDB**
- Установите MongoDB локально
- Запустите MongoDB сервис
- Обновите строку подключения в `src/config/database.js`

**Вариант В: MongoDB Atlas (облако)**
1. Зарегистрируйтесь на [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Создайте бесплатный кластер
3. Получите строку подключения
4. Создайте файл `.env`:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/test-admin
```

### 3. Запуск сервера

```bash
# Обычный запуск
npm start

# С автоперезагрузкой (требует nodemon)
npm run dev
```

### 4. Открыть админ-панель

Откройте в браузере: **http://localhost:3000/admin**

## Примеры использования

### Работа с моделью User

```javascript
import { User } from './src/models/index.js';

const userModel = new User();

// Создание пользователя
const newUser = await userModel.create({
  name: 'Иван Иванов',
  email: 'ivan@example.com',
  role: 'user'
});
```

### Работа через Repository

```javascript
import { UserRepository } from './src/repositories/index.js';

const userRepo = new UserRepository();

// Найти пользователя по email
const user = await userRepo.findByEmail('ivan@example.com');

// Получить всех администраторов
const admins = await userRepo.findByRole('admin');
```

### Работа через Service с Resources (рекомендуется)

```javascript
import { UserService } from './src/services/UserService.js';

const userService = new UserService();

// Получить одного пользователя (с автоматической трансформацией)
const user = await userService.getUserById('user_id', {
  includeTimestamps: true,      // включить временные метки
  includePermissions: true,      // включить разрешения
});

// Результат будет в формате:
// {
//   id: "user_id",
//   name: "Иван Иванов",
//   email: "ivan@example.com",
//   role: "user",
//   role_label: "Пользователь",
//   is_admin: false,
//   created_at: "2024-12-04 21:00:00",
//   ...
// }

// Получить коллекцию пользователей
const collection = await userService.getAllUsers({}, {
  includePermissions: true
});

// Преобразовать в массив
const usersArray = collection.toArray();

// Получить с пагинацией
const paginated = collection.paginate({
  page: 1,
  perPage: 15,
  total: 100
});

// Создать пользователя (вернет отформатированные данные)
const newUser = await userService.createUser({
  name: 'Иван Иванов',
  email: 'ivan@example.com',
  role: 'user'
});
```

### Использование Resources напрямую

```javascript
import { UserResource, ResourceCollection } from './src/resources/index.js';

// Преобразовать один объект
const userData = { _id: '123', name: 'Иван', email: 'ivan@example.com', role: 'admin' };
const resource = new UserResource(userData, {
  includePermissions: true
});
const formatted = resource.toJSON();

// Преобразовать коллекцию
const users = [userData, { _id: '456', name: 'Петр', email: 'petr@example.com', role: 'user' }];
const collection = new ResourceCollection(users, UserResource);
const formattedArray = collection.toArray();
```

## Добавление новой модели

1. Создайте класс модели в `src/models/YourModel/YourModel.js`:
```javascript
import { BaseModel } from '../BaseModel.js';
import mongoose from 'mongoose';

export class YourModel extends BaseModel {
  constructor() {
    const schema = new mongoose.Schema({
      // ваши поля
    });
    super(schema, 'YourModel');
  }
}
```

2. Создайте репозиторий в `src/repositories/YourModelRepository.js`
3. Создайте сервис в `src/services/YourModelService.js`
4. **Создайте Resource в `src/resources/YourModelResource.js`**:
```javascript
import { BaseResource } from './BaseResource.js';

export class YourModelResource extends BaseResource {
  toArray(data) {
    return {
      id: this.value(data._id?.toString(), data.id),
      // ваши поля с трансформацией
      created_at: this.formatDate(data.createdAt),
      // условные поля
      ...this.when(this.options.includeDetails, () => ({
        details: data.details
      })),
    };
  }
}
```
5. Используйте Resource в сервисе
6. Добавьте модель в AdminJS в `src/admin/adminConfig.js`

## Полезные ссылки

- [Документация AdminJS](https://docs.adminjs.co/)
- [Mongoose документация](https://mongoosejs.com/)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- [SOLID принципы](https://en.wikipedia.org/wiki/SOLID)
