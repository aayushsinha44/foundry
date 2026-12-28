import { redirect } from "react-router";
import { authenticate } from "@foundry/ui/auth";

export const clientAction = () => authenticate("sign-out", {}, "/");

export const clientLoader = () => redirect("/");
