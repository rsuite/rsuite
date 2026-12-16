import { isSearching } from './isSearching';

/**
 * Search expands uncontrolled trees, while controlled trees follow their expand flag.
 */
export function isExpand(searchKeyword: string, expand: boolean, expandControlled = false) {
  return expandControlled ? expand : isSearching(searchKeyword) || expand;
}
