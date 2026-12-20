import { useAppData } from "./space";

/** The signed-in user. Set for every route inside the app layout. */
export const useUser = () => useAppData().user;
