import { useTranslation } from "react-i18next";
import type { i18n as I18nType, TFunction } from "i18next";

interface MenuItemLike {
  id: number;
  name: string;
  description?: string | null;
}

/**
 * Pure utility — usable inside .map() after pulling t/i18n from useTranslation once.
 */
export function getMenuItemText(
  item: MenuItemLike,
  t: TFunction,
  i18n: I18nType,
) {
  const nameKey = `menuItems.item${item.id}name`;
  const descKey = `menuItems.item${item.id}desc`;
  return {
    name: i18n.exists(nameKey) ? t(nameKey) : item.name,
    description: i18n.exists(descKey) ? t(descKey) : (item.description ?? ""),
  };
}

/**
 * Hook variant for single-item pages.
 */
export function useMenuItemText(item: MenuItemLike) {
  const { t, i18n } = useTranslation();
  return getMenuItemText(item, t, i18n);
}
