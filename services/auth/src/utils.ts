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
export async function get_user_id(email: string): Promise<number|undefined>{
  interface UserIdResponse {
    id?: number;
    error?: string;
  }
  const response = await fetch("http://users:3000/userId", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
  if (!response.ok) {
    console.error("User service error:", response.status);
    return undefined;
  }

  // 2️⃣ Parser le JSON
  const data = (await response.json()) as UserIdResponse;

  // 3️⃣ Vérifier la présence de "id"
  return data.id;
}
