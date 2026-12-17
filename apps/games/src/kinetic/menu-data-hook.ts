import { useEffect, useState } from 'preact/hooks';
import { loadMenuData, type MenuData } from './menu-data.ts';

export function useMenuData() {
  const [data, setData] = useState<MenuData>();
  useEffect(() => {
    let active = true;
    void loadMenuData().then((value) => {
      if (active) setData(value);
    });
    return () => {
      active = false;
    };
  }, []);
  return data;
}
