/**
 * Утилита для транслитерации русского текста в латиницу
 * Используется для создания slug из названия товара
 */

const transliterationMap = {
  'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo',
  'ж': 'zh', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm',
  'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u',
  'ф': 'f', 'х': 'h', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sch',
  'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya',
  'А': 'A', 'Б': 'B', 'В': 'V', 'Г': 'G', 'Д': 'D', 'Е': 'E', 'Ё': 'Yo',
  'Ж': 'Zh', 'З': 'Z', 'И': 'I', 'Й': 'Y', 'К': 'K', 'Л': 'L', 'М': 'M',
  'Н': 'N', 'О': 'O', 'П': 'P', 'Р': 'R', 'С': 'S', 'Т': 'T', 'У': 'U',
  'Ф': 'F', 'Х': 'H', 'Ц': 'Ts', 'Ч': 'Ch', 'Ш': 'Sh', 'Щ': 'Sch',
  'Ъ': '', 'Ы': 'Y', 'Ь': '', 'Э': 'E', 'Ю': 'Yu', 'Я': 'Ya',
};

/**
 * Транслитерировать строку
 * @param {string} text - Текст для транслитерации
 * @returns {string}
 */
export function transliterate(text) {
  if (!text) return '';
  
  return text
    .split('')
    .map(char => transliterationMap[char] || char)
    .join('')
    .toLowerCase();
}

/**
 * Создать slug из текста
 * @param {string} text - Текст для создания slug
 * @returns {string}
 */
export function createSlug(text) {
  if (!text) return '';
  
  return transliterate(text)
    .replace(/[^a-z0-9]+/g, '-') // Заменить все не-буквы и не-цифры на дефис
    .replace(/^-+|-+$/g, '') // Убрать дефисы в начале и конце
    .substring(0, 200); // Ограничить длину
}

