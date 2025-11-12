"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
function handleForm(formId, msgId) {
    const form = document.getElementById(formId);
    const msg = document.getElementById(msgId);
    if (!form || !msg)
        return;
    form.addEventListener('submit', (e) => __awaiter(this, void 0, void 0, function* () {
        e.preventDefault();
        msg.textContent = 'Loading...';
        msg.style.color = '';
        const action = form.getAttribute('action') || '';
        const method = (form.getAttribute('method') || 'POST').toUpperCase();
        const formData = new FormData(form);
        const body = {};
        formData.forEach((v, k) => { body[k] = String(v); });
        try {
            const res = yield fetch(action, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
            let data = null;
            try {
                data = yield res.json();
            }
            catch (_a) {
                data = null;
            }
            if (!res.ok) {
                msg.style.color = 'red';
                msg.textContent = (data === null || data === void 0 ? void 0 : data.message) || `Error ${res.status}`;
                return;
            }
            msg.style.color = 'green';
            if (data === null || data === void 0 ? void 0 : data.message) {
                msg.textContent = data.message;
            }
            else if (data === null || data === void 0 ? void 0 : data.ok) {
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
    }));
}
handleForm('register-form', 'register-msg');
handleForm('login-form', 'login-msg');
