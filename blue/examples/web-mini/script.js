const form = document.querySelector('#greeting-form');
const nameInput = document.querySelector('#name');
const greeting = document.querySelector('#greeting');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = nameInput.value.trim();
  greeting.textContent = name ? `Hello, ${name}! Welcome to Blue.` : 'Please enter your name first.';
  if (!name) nameInput.focus();
});
