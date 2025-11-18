interface RegisterData{
  email: FormDataEntryValue | null;
  username: FormDataEntryValue | null;
  password: FormDataEntryValue | null;
}

export async function sendRegisterData(data: RegisterData) {
  try {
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
      throw new Error(`Erreur serveur: ${response.status} ${response.body}`);
    }

    const result = await response.json();
    console.log('Server response:', result);
  } catch (error) {
    console.error('register error:', error);
  }
}