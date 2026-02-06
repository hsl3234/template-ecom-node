import { BaseResource } from './BaseResource.js';

/**
 * Resource для трансформации данных пользователя
 */
export class UserResource extends BaseResource {
  /**
   * @param {Object} user
   * @returns {Object}
   */
  toArray(user) {
    return {
      id: this.value(user._id?.toString(), user.id),
      name: this.value(user.name),
      email: this.value(user.email),
      phone: this.value(user.phone),
      address: this.value(user.address),
      role: this.value(user.role, 'user'),
      role_label: this.getRoleLabel(user.role),
      is_admin: this.value(user.isAdmin?.(), user.role === 'admin'),
      is_moderator: this.value(user.isModerator?.(), ['admin', 'moderator'].includes(user.role)),
      created_at: this.formatDate(user.createdAt),
      updated_at: this.formatDate(user.updatedAt),
      
      ...this.when(this.options.includeTimestamps, () => ({
        created_at_timestamp: user.createdAt ? new Date(user.createdAt).getTime() : null,
        updated_at_timestamp: user.updatedAt ? new Date(user.updatedAt).getTime() : null,
      })),
      
      ...this.when(this.options.includePermissions, () => ({
        permissions: this.getPermissions(user.role),
      })),
    };
  }

  /**
   * @param {string} role
   * @returns {string}
   */
  getRoleLabel(role) {
    const labels = {
      admin: 'Администратор',
      moderator: 'Модератор',
      user: 'Пользователь',
    };
    return labels[role] || 'Неизвестно';
  }

  /**
   * @param {string} role
   * @returns {Array<string>}
   */
  getPermissions(role) {
    const permissions = {
      admin: ['read', 'write', 'delete', 'manage_users', 'manage_content'],
      moderator: ['read', 'write', 'manage_content'],
      user: ['read'],
    };
    return permissions[role] || [];
  }
}

