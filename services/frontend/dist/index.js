"use strict";
function handleForm(formId, msgId) {
    const form = document.getElementById(formId);
    const msg = document.getElementById(msgId);
    if (!form || !msg)
        return;
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        msg.textContent = 'Loading...';
        msg.style.color = '';
        const action = form.getAttribute('action') || '';
        const method = (form.getAttribute('method') || 'POST').toUpperCase();
        const formData = new FormData(form);
        const body = {};
        formData.forEach((v, k) => { body[k] = String(v); });
        try {
            const res = await fetch(action, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
            let data = null;
            try {
                data = await res.json();
            }
            catch {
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
            }
            else if (data?.ok) {
                msg.textContent = 'Success';
            }
            else {
                msg.textContent = 'Done';
            }
        }
        catch (err) {
            msg.style.color = 'red';
            msg.textContent = 'Network error';
            // Optional: console.error(err);
        }
    });
}
handleForm('register-form', 'register-msg');
handleForm('login-form', 'login-msg');
