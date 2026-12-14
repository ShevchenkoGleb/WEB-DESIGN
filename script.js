document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('subscribeForm');
  const input = document.getElementById('subscribeEmail');
  const errorMsg = document.getElementById('emailError');
  const button = document.getElementById('subscribeBtn');
  const toast = document.getElementById('subscribeToast');

  if (!form || !input || !errorMsg || !button || !toast) return;

  let toastTimeout = null;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function resetInputStates() {
    input.classList.remove('is-filled', 'is-error');
    errorMsg.classList.remove('is-visible');
    errorMsg.textContent = '';
    input.setAttribute('aria-invalid', 'false');
  }

  /**
   * Установка состояния ошибки (UI Kit: State 4)
   * Красная рамка, красный текст, поясняющий текст 12px Medium Italic
   */
  function setErrorState(message) {
    input.classList.remove('is-filled');
    input.classList.add('is-error');
    errorMsg.textContent = message;
    errorMsg.classList.add('is-visible');
    input.setAttribute('aria-invalid', 'true');
    hideToast();
  }

  /**
   * Установка состояния заполненности (UI Kit: State 3)
   * Текст оранжевый (#FF5A1F), рамка стандартная серая (#8C8C8C)
   */
  function setFilledState() {
    input.classList.remove('is-error');
    errorMsg.classList.remove('is-visible');
    errorMsg.textContent = '';
    input.setAttribute('aria-invalid', 'false');
    if (input.value.trim().length > 0) {
      input.classList.add('is-filled');
    } else {
      input.classList.remove('is-filled');
    }
  }

  /**
   * Показ зелёного Toast-уведомления "Вы подписаны" (UI Kit node 228:863)
   */
  function showToast() {
    if (toastTimeout) {
      clearTimeout(toastTimeout);
    }

    button.classList.add('is-hidden');
    toast.classList.add('is-visible');

    toastTimeout = setTimeout(() => {
      hideToast();
    }, 4500);
  }

  /**
   * Скрытие Toast-уведомления и возврат кнопки "Подписаться"
   */
  function hideToast() {
    if (toastTimeout) {
      clearTimeout(toastTimeout);
      toastTimeout = null;
    }
    toast.classList.remove('is-visible');
    button.classList.remove('is-hidden');
  }


  function handleSubscription() {
    const value = input.value.trim();

    // Сценарий № 3 — Пустое поле
    if (value === '') {
      setErrorState('Заполните обязательные поля');
      return;
    }

    // Сценарий № 2 — Некорректный email
    if (!emailRegex.test(value)) {
      setErrorState('Неверный формат email');
      return;
    }

    // Сценарий № 1 — Корректный email
    setFilledState();
    showToast();
  }

  // Динамическая обработка ввода пользователя
  input.addEventListener('input', () => {
    const value = input.value.trim();

    // Сбрасываем ошибку при начале редактирования пользователем
    if (input.classList.contains('is-error')) {
      input.classList.remove('is-error');
      errorMsg.classList.remove('is-visible');
      errorMsg.textContent = '';
      input.setAttribute('aria-invalid', 'false');
    }

    // Если введен валидный email, переключаем в состояние Filled (оранжевый текст)
    if (value.length > 0 && emailRegex.test(value)) {
      input.classList.add('is-filled');
    } else {
      input.classList.remove('is-filled');
    }

    // Если отображалось уведомление об успехе, скрываем его при новом вводе
    if (toast.classList.contains('is-visible')) {
      hideToast();
    }
  });

  // Обработка клика непосредственно по кнопке "Подписаться"
  button.addEventListener('click', (e) => {
    e.preventDefault();
    handleSubscription();
  });

  // Обработка отправки формы (например, по нажатию клавиши Enter)
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    handleSubscription();
  });
});
