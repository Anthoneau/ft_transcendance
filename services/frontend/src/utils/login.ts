interface loginData{
  email: FormDataEntryValue | null;
  password: FormDataEntryValue | null;
}

export async function sendLoginData(data: loginData): Promise<{ error?: string }> {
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

    // Sauvegarde du token
    sessionStorage.setItem("access_token", result.access_token);

    return {}; // pas d’erreur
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
    user_email = data.email as string;
    const loginMessage = await sendLoginData(data);
    const message_display = document.getElementById(
      "message_display"
    ) as HTMLDivElement;
    if (loginMessage?.error) {
      console.log("error " + loginMessage?.error);
      message_display.textContent = loginMessage.error;
      message_display.classList.remove("hidden");
    } else {
      //if twofa popup
      const emailVerificationPopup: HTMLDivElement = document.getElementById('emailVerificationPopup') as HTMLDivElement;
      emailVerificationPopup.classList.remove("hidden");
      emailVerificationPopup.classList.add("flex");
      console.log("user logged in")
      // this.navigate("login");
      const verificationForm: HTMLFormElement = document.getElementById('verificationForm') as HTMLFormElement;
      verificationForm.addEventListener('submit', async (e) =>{
        e.preventDefault();
        const formData = new FormData(verificationForm);
        const verificationCode: string | null = formData.get("verification_code")?.toString() as string | null
        await sendTwoFACode(user_email, verificationCode);
        emailVerificationPopup.classList.remove("flex");
        emailVerificationPopup.classList.add("hidden");
      })
    }
  })
}
