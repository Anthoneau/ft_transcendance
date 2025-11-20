interface RegisterData{
  email: FormDataEntryValue | null;
  username: FormDataEntryValue | null;
  password: FormDataEntryValue | null;
  confirmPassword: FormDataEntryValue | null;
}

export async function sendRegisterData(data: RegisterData): Promise<{ error?: string }>  {
  try {
     if (data.password != data.confirmPassword)
          return { error: "passwords not correstponding" }
    const response = await fetch('/users/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: data.username,
        email: data.email,
        password: data.password
      })
    });

    if (!response.ok) {
      const res = await response.json();
      return { error: res.error || "Unknown error" };
    }

    const result = await response.json();
    console.log('Server response:', result);
    return {}; // pas d’erreur
  } catch (error) {
    console.error('register error:', error);
    console.error('Login error:', error);
    return { error: "Network or server error" };
  }
}