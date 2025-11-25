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

export async function sendTwoFACode(data: TwoFAData): Promise<{ error?: string }> {
  try {
    const response = await fetch('/auth/verify-2fa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: data.email,
        code: data.code
      })
    });

    // Vérification statut HTTP
    if (!response.ok) {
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
  const element: HTMLElement | null = document.getElementById('formClass') as HTMLElement | null;
  if (element){
      element.addEventListener("click", () =>{
          console.log("we are in login")
      })
  }
}
