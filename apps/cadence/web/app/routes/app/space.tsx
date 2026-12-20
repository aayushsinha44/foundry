import { useEffect } from "react";
import { data, Outlet } from "react-router";
import { FileUrl, fileUrlIn, rememberSpace, useSpace } from "../../lib/space";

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
