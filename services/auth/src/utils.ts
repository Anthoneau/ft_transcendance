export async function verify_password(email: string, password: string) {
  interface VerifyContent { valid?: string; error?: string }

  const response = await fetch("http://users:3000/verify_password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  if (!response.ok) {
    return { valid: false, error: "Wrong password or email" };
  }

  const data = await response.json() as VerifyContent;

  return {
    valid: !!data.valid, // convert any value in bool value
    error: data.error
  };
}
interface UserIdTokenResponse {
    id?: number;
    token_version?: number,
    error?: string;
    message?: string;
}

export async function get_user_idAndTokenVersion(email: string): Promise<UserIdTokenResponse|undefined>{
  console.log("ry to fetch userid and token version")
  const response = await fetch("http://users:3000/userIdAndTokenVersion", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });

  if (!response.ok) {
    console.error("User service error:", response.status);
    return undefined;
  }

  // 2️⃣ Parser le JSON
  const data = (await response.json()) as UserIdTokenResponse;

  return data;
}
export async function get_token_version(id: number){
   const response = await fetch("http://users:3000/userTokenVersion", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: id }),
  });

  if (!response.ok) {
    console.error("User service error:", response.status);
    return undefined;
  }

  // 2️⃣ Parser le JSON
  const data = (await response.json()) as UserIdTokenResponse;
  console.log(data?.message + " " + data.token_version);

  return data.token_version;
}