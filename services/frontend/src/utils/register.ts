interface RegisterData {
  email: FormDataEntryValue | null;
  username: FormDataEntryValue | null;
  password: FormDataEntryValue | null;
  confirmPassword: FormDataEntryValue | null;
}

async function sendRegisterData(
  data: RegisterData
): Promise<{ error?: string }> {
  try {
    if (data.password != data.confirmPassword)
      return { error: "passwords not correstponding" };
    const response = await fetch("/users/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: data.username,
        email: data.email,
        password: data.password,
      }),
    });

    if (!response.ok) {
      const res = await response.json();
      return { error: res.error || "Unknown error" };
    }

    const result = await response.json();
    console.log("Server response:", result);
    return {}; // pas d’erreur
  } catch (error) {
    console.error("register error:", error);
    console.error("Login error:", error);
    return { error: "Network or server error" };
  }
}

async function sendEmail(email?: string){
  const response = await fetch("/auth/send-email-code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: email
      })
    });
    if (!response.ok) {
      const res = await response.json();
      return { error: res.error || "Unknown error" };
    }
    return {message: "success"}
}
export async function registerListener() {
  const registerForm: HTMLFormElement = document.getElementById(
    "registerForm"
  ) as HTMLFormElement;
  if (!registerForm) return;
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const formData = new FormData(registerForm);
    const data = {
      username: formData.get("username"),
      email: formData.get("email"),
      password: formData.get("password"),
      confirmPassword: formData.get("password_confirm"),
    };

    console.log("Subscribe data", data);
    await sendEmail((data.email)?.toString()) // send the verification email

    
    const subscribeMessage = await sendRegisterData(data);
    const message_display = document.getElementById(
      "message_display"
    ) as HTMLDivElement;
    if (subscribeMessage?.error) {
      console.log("error " + subscribeMessage?.error);
      message_display.textContent = subscribeMessage.error;
      message_display.classList.remove("hidden");
    } else {
      console.log("user registery done")
      // this.navigate("login");
    }
  });
}
