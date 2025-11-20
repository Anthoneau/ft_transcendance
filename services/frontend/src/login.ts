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


