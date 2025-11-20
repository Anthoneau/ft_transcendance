import Jwt from 'jsonwebtoken';
import 'dotenv/config'
const jwt = Jwt;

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

export async function get_two_fa(id: number){
   const response = await fetch("http://users:3000/userTwoFa", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: id }),
  });

  if (!response.ok) {
    console.error("User service error:", response.status);
    return undefined;
  }

  // 2️⃣ Parser le JSON
  const data = (await response.json());

  return data.twoFa;
}
export async function createTokens(email: string){
  //get the id of the user for the payload
    const data:{id?: number, token_version?: number, error?: string}|undefined = await get_user_idAndTokenVersion(email);
    if (!data)
      return {error: "Issue while getting user id"};

    // creating refresh and access jwt
    const userPayload = { sub: data.id , version: data.token_version}
    const accessTokenSecret = process.env.ACCESS_TOKEN_SECRET;
    const refreshTokenSecret = process.env.REFRESH_TOKEN_SECRET;

    if (!accessTokenSecret || !refreshTokenSecret) {
      console.log('ACCESS_TOKEN_SECRET || REFRESH_TOKEN_SECRET  is not set in environment variables');
      return { error: 'internal error'};
    }
    const accessToken = jwt.sign({ sub: data.id }, accessTokenSecret, {
      algorithm: 'HS256',
      expiresIn: '1m'
    })
    
    const refreshToken = jwt.sign(userPayload, refreshTokenSecret, {
      algorithm: 'HS256',
      expiresIn: '7d'
    })
    return {refreshToken, accessToken}
}