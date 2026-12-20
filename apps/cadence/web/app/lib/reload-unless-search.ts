import type { ShouldRevalidateFunction } from "react-router";

/** For a page whose `?` only chooses which part of its data shows: changing that loads nothing. Saving something still does. */
export const reloadUnlessSearch: ShouldRevalidateFunction = ({ currentUrl, nextUrl, formMethod }) =>
  formMethod !== undefined || currentUrl.pathname !== nextUrl.pathname || currentUrl.search === nextUrl.search;
