const form = document.querySelector("#contact-form");
const formError = document.querySelector("#form-error");
const formSuccess = document.querySelector("#form-success");
const requiredFields = ["name", "email", "subject", "message"];

function clearFieldError(field) {
  const error = document.querySelector(`#${field.id}-error`);
  field.removeAttribute("aria-invalid");
  if (error) {
    error.textContent = "";
    error.hidden = true;
  }
}

function showFieldError(field, message) {
  const error = document.querySelector(`#${field.id}-error`);
  field.setAttribute("aria-invalid", "true");
  if (error) {
    error.textContent = message;
    error.hidden = false;
  }
}

for (const id of requiredFields) {
  const field = document.getElementById(id);
  field.addEventListener("input", () => {
    // Remove the visible error as soon as the user starts correcting this field.
    clearFieldError(field);
    formError.hidden = true;
    formSuccess.hidden = true;
  });
  field.addEventListener("change", () => clearFieldError(field));
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  formError.hidden = true;
  formSuccess.hidden = true;

  const invalidFields = [];
  for (const id of requiredFields) {
    const field = document.getElementById(id);
    clearFieldError(field);

    if (!field.value.trim()) {
      showFieldError(field, "This field is required.");
      invalidFields.push(field);
    } else if (id === "email" && (!field.value.includes("@") || !field.validity.valid)) {
      showFieldError(field, "Enter a valid email address, such as name@example.com.");
      invalidFields.push(field);
    }
  }

  if (invalidFields.length > 0) {
    formError.textContent = `Please correct ${invalidFields.length === 1 ? "the highlighted field" : "the highlighted fields"} and try again.`;
    formError.hidden = false;
    invalidFields[0].focus();
    return;
  }

  form.reset();
  formSuccess.hidden = false;
});

const adviceButton = document.querySelector("#advice-button");
const adviceOutput = document.querySelector("#advice");

adviceButton.addEventListener("click", async () => {
  adviceButton.disabled = true;
  adviceOutput.textContent = "Loading advice…";

  try {
    const response = await fetch("https://api.adviceslip.com/advice", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`The advice service returned ${response.status}.`);
    }
    const data = await response.json();
    if (!data.slip?.advice) {
      throw new Error("The advice service returned an unexpected response.");
    }
    adviceOutput.textContent = `“${data.slip.advice}”`;
  } catch (error) {
    adviceOutput.textContent = "Sorry, advice couldn't be loaded right now. Please try again later.";
    console.error("Could not load advice:", error);
  } finally {
    adviceButton.disabled = false;
  }
});
