import { authClient, signIn, sessionUser } from "./auth-client";

export { signIn };

export async function publicFetchAuth() {
  try {
    const res = await authClient.getSession();
    return sessionUser(res.data);
  } catch {
    return null;
  }
}

export const signUp = authClient.signUp;
