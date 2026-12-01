// "Log in / create account" screen. Owner: Sibora. Built from the "Log in / create account" mockup.
// Talks only to AppController; errors from AuthService are shown in the orange message box.
import { AppController } from '../controller/AppController.js';

const AFTER_LOGIN = 'pages/browse.html';

const MODES = {
  login: {
    heading: 'Welcome back',
    subheading: 'Log in with your university email.',
    submit: 'Log in',
    switchText: 'New here?',
    switchLink: 'Create an account'
  },
  register: {
    heading: 'Create your account',
    subheading: 'Use your university email. You can join groups right after.',
    submit: 'Create account',
    switchText: 'Already registered?',
    switchLink: 'Log in'
  }
};

const $ = (id) => document.getElementById(id);
const form = $('account-form');
const message = $('message');
let mode = 'login';

function setMode(next) {
  mode = next;
  const text = MODES[mode];
  const isRegister = mode === 'register';

  $('tab-login').setAttribute('aria-selected', String(!isRegister));
  $('tab-register').setAttribute('aria-selected', String(isRegister));
  $('heading').textContent = text.heading;
  $('subheading').textContent = text.subheading;
  $('submit').textContent = text.submit;
  $('switch-text').textContent = text.switchText;
  $('switch-mode').textContent = text.switchLink;
  $('name-field').hidden = !isRegister;
  $('password-hint').hidden = !isRegister;
  $('password').autocomplete = isRegister ? 'new-password' : 'current-password';
  showError(null);
}

function showError(text) {
  message.textContent = text ?? '';
  message.hidden = !text;
}

$('tab-login').addEventListener('click', () => setMode('login'));
$('tab-register').addEventListener('click', () => setMode('register'));
$('switch-mode').addEventListener('click', () => setMode(mode === 'login' ? 'register' : 'login'));

let app = null;
try {
  app = await AppController.start();
  // Already logged in in this tab: go straight to the app.
  if (app.getCurrentStudent()) location.href = AFTER_LOGIN;
} catch (error) {
  console.warn('AppController is not ready yet:', error.message);
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!app) {
    showError('The app is still being built: AppController is not finished yet.');
    return;
  }

  const button = $('submit');
  button.disabled = true;
  showError(null);
  try {
    if (mode === 'register') {
      await app.register($('name').value, $('email').value, $('password').value);
    } else {
      await app.login($('email').value, $('password').value);
    }
    location.href = AFTER_LOGIN;
  } catch (error) {
    showError(error.message);
    button.disabled = false;
  }
});
