interface UserProfile {
  id: number;
  username: string;
  email: string;
}

export async function loadProfile(): Promise<void> {
    console.log("loading profile")
    const token = sessionStorage.access_token;
    console.log(token);
  const res = await fetch("/users/me", { // /users/me
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    console.error("Failed to load profile");
    return;
  }
  console.log("ok");

  const user: UserProfile = await res.json();

  const usernameInput = document.querySelector<HTMLInputElement>(
    "input[name=username]"
  );
  const emailInput =
    document.querySelector<HTMLInputElement>("input[name=email]");

  if (usernameInput) usernameInput.value = user.username;
  if (emailInput) emailInput.value = user.email;
}

export function profileListener(): void {
  const form = document.getElementById(
    "profile-form"
  ) as HTMLFormElement | null;

  if (!form) return;
  console.log("we are in the profile page")
  loadProfile();

  form.onsubmit = async (e: SubmitEvent) => {
    e.preventDefault();

    const target = e.target as HTMLFormElement;

    const username = (target.elements.namedItem("username") as HTMLInputElement)
      ?.value;
    const email = (target.elements.namedItem("email") as HTMLInputElement)
      ?.value;

    const body = { username, email };

    const res = await fetch("/users/me", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${sessionStorage.access_token}`,
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      console.error("Failed to update user");
    }
  };
}
