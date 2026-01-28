import { addUser } from './api.js';

const form = document.getElementById('registrationForm');

if (form) {
    form.addEventListener('submit', async e => {
        e.preventDefault();

        const user = {
            name: form.name.value.trim(),
            email: form.email.value.trim()
        };

        if (!user.name || !user.email) return alert('შეავსე ყველა ველი');

        const saved = await addUser(user);
        localStorage.setItem('user', JSON.stringify(saved));
        location.href = 'profile.html';
    });
}
