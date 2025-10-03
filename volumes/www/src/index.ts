type JsonValue = string | number | boolean | null | JsonObject | JsonArray;
interface JsonObject { [k: string]: JsonValue }
interface JsonArray extends Array<JsonValue> {}

interface ApiResponse {
  error?: string;
  message?: string;
  ok?: boolean;
  [k: string]: unknown;
}

function handleForm(formId: string, msgId: string): void {
  const form = document.getElementById(formId) as HTMLFormElement | null;
  const msg = document.getElementById(msgId) as HTMLElement | null;
  if (!form || !msg) return;

  form.addEventListener('submit', async (e: Event) => {
    e.preventDefault();
    msg.textContent = 'Loading...';
    msg.style.color = '';

    const action = form.getAttribute('action') || '';
    const method = (form.getAttribute('method') || 'POST').toUpperCase();

    const formData = new FormData(form);
    const body: Record<string, string> = {};
    formData.forEach((v, k) => { body[k] = String(v); });

    try {
      const res = await fetch(action, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      let data: ApiResponse | null = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (!res.ok) {
        msg.style.color = 'red';
        msg.textContent = data?.message || `Error ${res.status}`;
        return;
      }

      msg.style.color = 'green';
      if (data?.message) {
        msg.textContent = data.message;
      } else if (data?.ok) {
        msg.textContent = 'Success';
      } else {
        msg.textContent = 'Done';
      }
    } catch (err) {
      msg.style.color = 'red';
      msg.textContent = 'Network error';
      // Optional: console.error(err);
    }
  });
}

handleForm('register-form', 'register-msg');
handleForm('login-form', 'login-msg');

