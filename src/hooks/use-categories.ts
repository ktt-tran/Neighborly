import { useEffect, useState } from 'react';

import { DEFAULT_CATEGORIES, type Category } from '@/constants/categories';
import { getCategories } from '@/services/listings';

export function useCategories(): Category[] {
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);

  useEffect(() => {
    let active = true;
    getCategories().then((next) => active && setCategories(next));
    return () => {
      active = false;
    };
  }, []);

  return categories;
}
