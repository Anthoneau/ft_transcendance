interface loginData{
  email: FormDataEntryValue | null;
  password: FormDataEntryValue | null;
}

export async function sendLoginData(data: loginData) {
  try {
    const response = await fetch('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: data.email,
        password: data.password
      })
    });

    if (!response.ok) {
      const res = response.json()
      console.log(res);
      throw new Error(`Erreur serveur: ${response.status} ${response.body}`);
    }

    const result = await response.json();
    console.log('Server response:', result);
    sessionStorage.setItem("access_token", result.access_token);// adding the accesstoken in the session storage
  } catch (error) {
    console.error('Login error:', error);
  }
}

