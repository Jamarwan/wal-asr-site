import { fr, type Dict } from './fr';
import { en } from './en';
import { ar } from './ar';
import type { Locale } from './config';

const DICTS: Record<Locale, Dict> = { fr, en, ar };
export const getDict = (l: Locale): Dict => DICTS[l];
export type { Dict };
