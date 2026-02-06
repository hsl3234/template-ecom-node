import { databaseConfig } from '../config/database.js';
import { MigrationRunner } from './migrations/MigrationRunner.js';
import { migration as createProductsMigration } from './migrations/2024_12_04_create_products_collection.js';
import { migration as createOrdersMigration } from './migrations/2024_12_04_create_orders_collection.js';
import { migration as addProductFieldsMigration } from './migrations/2024_12_04_add_product_fields.js';
import { migration as createPromocodesMigration } from './migrations/2024_12_04_create_promocodes_collection.js';
import { migration as addSlugMigration } from './migrations/2024_12_04_add_slug_to_products.js';
import { migration as addUserContactFieldsMigration } from './migrations/2024_12_04_add_user_contact_fields.js';
import { migration as addPasswordToUsersMigration } from './migrations/2024_12_04_add_password_to_users.js';
import { migration as addUserIdToOrdersMigration } from './migrations/2024_12_04_add_userId_to_orders.js';
import { migration as addFavoritesToUsersMigration } from './migrations/2024_12_04_add_favorites_to_users.js';
import { migration as createLocationsMigration } from './migrations/2024_12_05_create_locations_collection.js';
import { migration as createProductOffersMigration } from './migrations/2024_12_05_create_product_offers_collection.js';
import { migration as addLocationFieldsMigration } from './migrations/2024_12_05_add_location_fields.js';
import { migration as updateProductOfferProductIdMigration } from './migrations/2024_12_05_update_product_offer_productId_to_array.js';
import { migration as updateProductOffersRelationshipMigration } from './migrations/2024_12_05_update_product_offers_relationship.js';

/**
 * Скрипт для выполнения миграций
 * Аналог: php artisan migrate
 */
async function migrate() {
  try {
    console.log('🔄 Запуск миграций...');
    await databaseConfig.connect();
    const migrationRunner = new MigrationRunner();
    const migrations = [
      createProductsMigration,
      createOrdersMigration,
      addProductFieldsMigration,
      createPromocodesMigration,
      addSlugMigration,
      addUserContactFieldsMigration,
      addPasswordToUsersMigration,
      addUserIdToOrdersMigration,
      addFavoritesToUsersMigration,
      createLocationsMigration,
      createProductOffersMigration,
      addLocationFieldsMigration,
      updateProductOfferProductIdMigration,
      updateProductOffersRelationshipMigration,
    ];
    await migrationRunner.run(migrations);

    console.log('✅ Все миграции выполнены успешно');
    process.exit(0);
  } catch (error) {
    console.error('❌ Ошибка при выполнении миграций:', error);
    process.exit(1);
  }
}

migrate();

