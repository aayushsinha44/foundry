import { allows, mediaUrl, type Role, type Space } from "@cadence/shared";
import { createContext } from "react";
import { useLocation, useParams, useRouteLoaderData } from "react-router";
import type { User } from "./auth";

/** Where a space's data is in the API. */
export const apiOf = (spaceId: string) => `/api/spaces/${spaceId}`;

/** A page inside a space, such as `/board`. */
export const pathIn = (spaceId: string | undefined, page: string) => (spaceId ? `/s/${spaceId}${page}` : page);

/** A page inside the space shown. The landing page's examples are in none. */
export function useSpacePath() {
  const { spaceId } = useParams();
  return (page: string) => pathIn(spaceId, page);
}

const LAST_SPACE = "last-space";

/** For the next visit, and for pages outside a space. */
export const rememberSpace = (id: string) => localStorage.setItem(LAST_SPACE, id);

/** The space last open on this device, or the person's first one. */
export const lastSpace = (spaces: Space[]) => spaces.find(({ id }) => id === localStorage.getItem(LAST_SPACE)) ?? spaces[0]!;

/** What the app layout loads: the signed-in person, and their spaces. */
export type AppData = { user: User; spaces: Space[] };
export const useAppData = () => useRouteLoaderData("app") as AppData;

/** The space in the address. Undefined outside one, on the landing page, or if the person is not in it. */
export function useSpace() {
  const id = useLocation().pathname.match(/^\/s\/([^/]+)/)?.[1];
  return useAppData()?.spaces.find((space) => space.id === id);
}

/** Whether the person can do here what a role can. The landing page's examples show everything. */
export function useCan() {
  const role = useSpace()?.role ?? "owner";
  return (least: Role) => allows(role, least);
}

/** Where a file of the space shown is. The landing page's examples have their own. */
export const FileUrl = createContext((id: string) => id);
export const fileUrlIn = (spaceId: string) => (id: string) => mediaUrl(spaceId, id);
