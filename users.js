import { addUser } from './api.js';

const form = document.getElementById('registrationForm');

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = form.name.value.trim();
    const email = form.email.value.trim();

    if (!name || !email) {
      alert('Заполните все поля');
      return;
    }

    // Простая валидация email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      alert('Введите корректный email');
      return;
    }

    try {
      // Показываем процесс загрузки
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Регистрация...';

      const user = {
        name,
        email,
        createdAt: new Date().toISOString()
      };

      let savedUser;
      try {
        savedUser = await addUser(user);
        console.log('User saved via API:', savedUser);
      } catch (error) {
        // Если API не работает, создаем локального пользователя
        console.warn('API failed, creating local user:', error);
        savedUser = {
          ...user,
          id: 'local-' + Date.now().toString()
        };
      }

      // КРИТИЧНО: Сохраняем пользователя в localStorage
      localStorage.setItem('user', JSON.stringify(savedUser));
      console.log('User saved to localStorage:', savedUser);

      // Проверяем что сохранилось
      const checkUser = localStorage.getItem('user');
      console.log('Verification - user in localStorage:', checkUser);

      if (!checkUser) {
        throw new Error('Failed to save user to localStorage');
      }

      alert('Регистрация успешна!');

      // Небольшая задержка перед редиректом
      setTimeout(() => {
        window.location.href = 'profile.html';
      }, 500);

    } catch (error) {
      console.error('Registration error:', error);
      alert('Ошибка регистрации. Попробуйте снова.');

      // Восстанавливаем кнопку
      const submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  });
}