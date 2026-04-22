import { cookies } from "next/headers";
import { getIronSession } from "iron-session";
import type { UnosendSessionData } from "@/lib/session/types";
import { getIronSessionOptions } from "@/lib/session/options";

export async function getUnosendSession() {
  const cookieStore = await cookies();
  return getIronSession<UnosendSessionData>(cookieStore, getIronSessionOptions());
}
