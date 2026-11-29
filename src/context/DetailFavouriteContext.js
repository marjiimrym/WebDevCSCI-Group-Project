// AI-assisted - see AI-USAGE.md #8
import { createContext } from 'react';

// Shares the open object's favourite state with its detail page,
// so the 26 profile pages don't have to pass props down.
// Value: { title, isFavourite, toggle } or null outside a detail page.
export const DetailFavouriteContext = createContext(null);