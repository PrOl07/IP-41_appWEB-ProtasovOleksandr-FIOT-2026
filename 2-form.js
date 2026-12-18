"use strict";

const STORAGE_KEY = "feedback-form-state";

// Об'єкт поза функціями
const formData = { email: "", message: "" };

const form = document.querySelector(".feedback-form");

// Відновлення даних при завантаженні сторінки
try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved) {
        formData.email = saved.email ?? "";
        formData.message = saved.message ?? "";
        form.elements.email.value = formData.email;
        form.elements.message.value = formData.message;
    }
} catch {
    localStorage.removeItem(STORAGE_KEY);
}

// Делегування події input на формі
form.addEventListener("input", ({ target }) => {
    const { name, value } = target;
    if (!(name in formData)) return;

    formData[name] = value.trim(); // без пробілів по краях
    localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
});

form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!formData.email || !formData.message) {
        alert("Fill please all fields");
        return;
    }

    console.log(formData);
    localStorage.removeItem(STORAGE_KEY);
    formData.email = "";
    formData.message = "";
    form.reset();
});