const showInputError = (input, settings) => {
  const error = input.parentElement.querySelector(settings.errorSelector);
  error.textContent = input.validationMessage;
  error.classList.add(settings.errorClass);
  input.classList.add(settings.inputErrorClass);
};

const hideInputError = (input, settings) => {
  const error = input.parentElement.querySelector(settings.errorSelector);
  error.classList.remove(settings.errorClass);
  error.textContent = "";
  input.classList.remove(settings.inputErrorClass);
};

const checkInputValidity = (input, settings) => {
  input.setCustomValidity("");
  if (input.validity.patternMismatch) {
    input.setCustomValidity("Используйте только русские и латинские буквы, пробелы и дефисы.");
  }

  if (input.validity.valid) {
    hideInputError(input, settings);
  } else {
    showInputError(input, settings);
  }
};

const hasInvalidInput = (form, settings) => {
  const inputs = Array.from(form.querySelectorAll(settings.inputSelector));
  return inputs.some((input) => !input.validity.valid);
};

const disableSubmitButton = (form, settings) => {
  const button = form.querySelector(settings.submitButtonSelector);
  button.disabled = true;
  button.classList.add(settings.inactiveButtonClass);
};

const enableSubmitButton = (form, settings) => {
  const button = form.querySelector(settings.submitButtonSelector);
  button.disabled = false;
  button.classList.remove(settings.inactiveButtonClass);
};

const toggleButtonState = (form, settings) => {
  const inputs = Array.from(form.querySelectorAll(settings.inputSelector));
  const hasChanges = inputs.some((input) => input.value !== input.dataset.initialValue);

  if (hasChanges && !hasInvalidInput(form, settings)) {
    enableSubmitButton(form, settings);
  } else {
    disableSubmitButton(form, settings);
  }
};

export const clearValidation = (form, settings) => {
  const inputs = form.querySelectorAll(settings.inputSelector);
  inputs.forEach((input) => {
    // Запоминаем значения при открытии формы, чтобы заметить отмену правок.
    input.dataset.initialValue = input.value;
    input.setCustomValidity("");
    hideInputError(input, settings);
  });
  disableSubmitButton(form, settings);
};

const setEventListeners = (form, settings) => {
  const inputs = form.querySelectorAll(settings.inputSelector);
  inputs.forEach((input) => {
    input.addEventListener("input", () => {
      checkInputValidity(input, settings);
      toggleButtonState(form, settings);
    });
  });
};

export const enableValidation = (settings) => {
  const forms = document.querySelectorAll(settings.formSelector);
  forms.forEach((form) => {
    clearValidation(form, settings);
    setEventListeners(form, settings);
  });
};