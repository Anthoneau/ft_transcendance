interface loginData{
  email: FormDataEntryValue | null;
  password: FormDataEntryValue | null;
}

export async function sendLoginData(data: loginData): Promise<{ error?: string, twoFa?: boolean }> {
  try {
    const response = await fetch('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: data.email,
        password: data.password
      })
    });

    // Si l'API renvoie une erreur HTTP
    if (!response.ok) {
      const res = await response.json(); // ← manque dans ton code
      console.log(res);
      return { error: res.error || "Unknown error" };
    }

    // Succès
    const result = await response.json();
    console.log('Server response:', result);
    if (!result.twoFa)
    {
      // Sauvegarde du token
      sessionStorage.setItem("access_token", result.access_token);
      return {twoFa: false}
    }
    return {twoFa: true};
  } catch (error) {
    console.error('Login error:', error);
    return { error: "Network or server error" };
  }
}

interface TwoFAData {
  email: string;
  code: string;
}

export async function sendTwoFACode(email: string | null, code: string | null): Promise<{ error?: string }> {
  console.log("verifying " + email + " " + code + "....")
  try {
    const response = await fetch('/auth/verify-2fa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: email,
        code: code
      })
    });

    // Vérification statut HTTP
    if (!response.ok) {
      console.log("error while verifying the 2fa code")
      const res = await response.json().catch(() => ({ error: "Invalid JSON" }));
      console.log(res);
      return { error: res.error || "Unknown error" };
    }

    // Succès
    const result = await response.json();
    console.log("2FA validation result:", result);

    // Sauvegarde du token (comme dans sendLoginData)
    if (result.access_token) {
      sessionStorage.setItem("access_token", result.access_token);
    }

    return {}; // pas d’erreur
  } catch (error) {
    console.error("2FA request error:", error);
    return { error: "Network or server error" };
  }
}

async function resendCode(email: string){
  const resendCode: HTMLButtonElement = document.getElementById("resendCode") as HTMLButtonElement;
  resendCode.addEventListener('click', async () =>{
    const res = await fetch('/auth/send-email-code', {
      method: 'POST',
      headers: {'Content-Type': 'application/json' },
      body:  JSON.stringify({
        email: email,
      })
    })
    const result = await res.json();
    console.log("resent code result:", result);

    // Sauvegarde du token (comme dans sendLoginData)
    if (!res.ok) {
     console.log("error resending the mail");
    }
  })
}
async function emailVerificationPopup (user_email: string){
  const emailVerificationPopup: HTMLDivElement = document.getElementById('emailVerificationPopup') as HTMLDivElement;
  emailVerificationPopup.classList.remove("hidden");
  emailVerificationPopup.classList.add("flex");
  console.log("user logged in")
  
  // this.navigate("login");
  resendCode(user_email);
  const verificationForm: HTMLFormElement = document.getElementById('verificationForm') as HTMLFormElement;
  verificationForm.addEventListener('submit', async (e) =>{
    e.preventDefault();
    const formData = new FormData(verificationForm);
    const verificationCode: string | null = formData.get("verification_code")?.toString() as string | null
    const resTwoFa = await sendTwoFACode(user_email, verificationCode);
    if (!resTwoFa.error){
        emailVerificationPopup.classList.remove("flex");
        emailVerificationPopup.classList.add("hidden");
        window.location.href = "/";
    }
  })
}

export function loginListener(){
  const loginForm: HTMLFormElement | null = document.getElementById('loginForm') as HTMLFormElement | null;
  if (!loginForm) return ;
  let user_email: string;

  loginForm.addEventListener("submit", async (e) =>{
    console.log("we are in login")
    e.preventDefault();
    const formData = new FormData(loginForm);
    const data = {
      email: formData.get("email"),
      password: formData.get("password"),
    };
    user_email = data.email?.toString() as string;
    const loginMessage = await sendLoginData(data);
    const message_display = document.getElementById(
      "message_display"
    ) as HTMLDivElement;
    if (loginMessage?.error) {
      console.log("error " + loginMessage?.error);
      message_display.textContent = loginMessage.error;
      message_display.classList.remove("hidden");
    } else {
      //if twofa
      if (loginMessage.twoFa){
        await emailVerificationPopup (user_email)
      }
    }
  })
}
