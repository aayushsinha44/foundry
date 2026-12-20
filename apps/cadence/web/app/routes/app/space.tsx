import { useEffect } from "react";
import type { Folder } from "@cadence/shared";
import { data, Outlet, type ShouldRevalidateFunction } from "react-router";
import { load } from "../../lib/api";
import { apiOf, FileUrl, fileUrlIn, rememberSpace, useSpace } from "../../lib/space";
import type { Route } from "./+types/space";

/** The space's folders, for `useFolders`. */
export const clientLoader = ({ params }: Route.ClientLoaderArgs) => load<Folder[]>(`${apiOf(params.spaceId)}/folders`);

/** They only change through a form, or with the space. */
export const shouldRevalidate: ShouldRevalidateFunction = ({ currentParams, nextParams, formMethod }) =>
  formMethod !== undefined || currentParams.spaceId !== nextParams.spaceId;

/** Every page about one space. */
export default function SpaceLayout() {
  const space = useSpace();
  useEffect(() => void (space && rememberSpace(space.id)), [space]);
  if (!space) throw data("This space does not exist.", { status: 404 });

  return (
    <FileUrl value={fileUrlIn(space.id)}>
      <Outlet />
    </FileUrl>
  );
}
