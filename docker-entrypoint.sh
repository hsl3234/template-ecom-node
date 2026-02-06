#!/bin/sh

echo "🔄 Ожидание подключения к MongoDB..."
MONGODB_HOST=$(echo $MONGODB_URI | sed -n 's/.*:\/\/\([^:]*\):.*/\1/p')
MONGODB_PORT=$(echo $MONGODB_URI | sed -n 's/.*:\/\/[^:]*:\([0-9]*\).*/\1/p')
MONGODB_HOST=${MONGODB_HOST:-mongodb}
MONGODB_PORT=${MONGODB_PORT:-27017}

until nc -z $MONGODB_HOST $MONGODB_PORT 2>/dev/null; do
  echo "⏳ MongoDB еще не готова, ожидание..."
  sleep 2
done

echo "✅ MongoDB готова!"

if [ "$RUN_MIGRATIONS" = "true" ]; then
  echo "🔄 Запуск миграций..."
  npm run migrate || echo "⚠️ Миграции не выполнены или уже применены"
fi

if [ "$RUN_SEEDS" = "true" ]; then
  echo "🌱 Запуск сидов..."
  npm run seed || echo "⚠️ Сиды не выполнены или уже применены"
fi

echo "🚀 Запуск приложения..."
exec "$@"
