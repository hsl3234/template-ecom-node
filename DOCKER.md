# Docker инструкции

## Быстрый старт

### Production режим

1. **Сборка и запуск контейнеров:**
   ```bash
   docker-compose up -d --build
   ```

2. **Проверка статуса:**
   ```bash
   docker-compose ps
   ```

3. **Просмотр логов:**
   ```bash
   docker-compose logs -f backend
   docker-compose logs -f mongodb
   ```

4. **Запуск миграций (после первого запуска):**
   ```bash
   docker-compose exec backend npm run migrate
   ```

5. **Запуск сидов (после миграций):**
   ```bash
   docker-compose exec backend npm run seed
   ```

### Development режим

1. **Запуск в режиме разработки:**
   ```bash
   docker-compose -f docker-compose.yml -f .docker-compose.dev.yml up
   ```

## Доступ к приложению

- **Фронтенд:** http://localhost:3000
- **Админ-панель:** http://localhost:3000/admin
- **API документация:** http://localhost:3000/api-docs
- **MongoDB:** localhost:27017

## Полезные команды

### Остановка контейнеров
```bash
docker-compose down
```

### Остановка с удалением volumes (удалит все данные БД!)
```bash
docker-compose down -v
```

### Пересборка образа
```bash
docker-compose build --no-cache backend
```

### Выполнение команд в контейнере
```bash
docker-compose exec backend npm run migrate
docker-compose exec backend npm run seed
docker-compose exec backend sh  # Вход в контейнер
```

### Просмотр логов MongoDB
```bash
docker-compose exec mongodb mongosh shopstore
```

## Переменные окружения

Создайте файл `.env` в корне проекта (опционально):

```env
PORT=3000
MONGODB_URI=mongodb://mongodb:27017/shopstore
NODE_ENV=production
RUN_MIGRATIONS=true  # Автоматический запуск миграций
RUN_SEEDS=true      # Автоматический запуск сидов
```

## Автоматический запуск миграций и сидов

Чтобы автоматически запускать миграции и сиды при старте контейнера, раскомментируйте в `docker-compose.yml`:

```yaml
environment:
  - RUN_MIGRATIONS=true
  - RUN_SEEDS=true
```

## Troubleshooting

### MongoDB не запускается
```bash
docker-compose logs mongodb
```

### Backend не может подключиться к MongoDB
Проверьте, что MongoDB контейнер запущен и здоров:
```bash
docker-compose ps
```

### Очистка и перезапуск
```bash
docker-compose down -v
docker-compose up -d --build
```
