
import { AppController } from '../controller/AppController.js';
import { renderSidebar } from './sidebar.js';
import { el } from './dom.js';

renderSidebar('create');

const container = document.getElementById('create-form');

let app = null;
let courses = [];

try {
  app = await AppController.start();
  courses = app.getCourses();
} catch (error) {
  console.warn('AppController is not ready yet:', error.message);

  // Temporary course options until the app data is connected.
  courses = [
    { code: 'NSSA-383', title: 'SW Design Principles and Patterns' },
    { code: 'MATH-241', title: '' },
    { code: 'ISTE-240', title: '' }
  ];
}

function showMessage(message, type = 'error') {
  const notice = el('p', {
    class: `message ${type === 'success' ? 'message-success' : ''}`,
    role: type === 'error' ? 'alert' : 'status'
  }, message);

  const oldMessage = container.querySelector('.message');
  if (oldMessage) oldMessage.remove();

  container.prepend(notice);
}

function renderForm() {
  const courseSelect = el('select', {
    id: 'course',
    name: 'course',
    required: true
  });

  courseSelect.append(
    el('option', { value: '' }, 'Choose a course')
  );

  for (const course of courses) {
    courseSelect.append(
      el('option', { value: course.code },
        course.title
          ? `${course.code} – ${course.title}`
          : course.code
      )
    );
  }

  const nameInput = el('input', {
    id: 'group-name',
    name: 'groupName',
    type: 'text',
    placeholder: 'e.g. Patterns Exam Prep',
    maxlength: '60',
    required: true
  });

  const sizeSelect = el('select', {
    id: 'max-members',
    name: 'maxMembers',
    required: true
  });

  for (let size = 2; size <= 12; size++) {
    sizeSelect.append(
      el('option', {
        value: size,
        selected: size === 6
      }, `${size} students`)
    );
  }

  const form = el('form', {
    class: 'form-fields',
    onSubmit: createGroup
  },
    el('div', { class: 'field' },
      el('label', { for: 'group-name' }, 'Group name'),
      nameInput,
      el('p', { class: 'placeholder' }, 'Choose a clear name for your study group.')
    ),

    el('div', { class: 'field' },
      el('label', { for: 'course' }, 'Course'),
      courseSelect
    ),

    el('div', { class: 'field' },
      el('label', { for: 'max-members' }, 'Maximum number of members'),
      sizeSelect,
      el('p', { class: 'placeholder' }, 'Choose between 2 and 12 students, including yourself.')
    ),

    el('div', { class: 'form-actions' },
      el('button', {
        type: 'submit',
        class: 'button'
      }, 'Create group'),

      el('a', {
        href: 'browse.html',
        class: 'button button-secondary'
      }, 'Cancel')
    )
  );

  const card = el('section', { class: 'form-card' },
    el('p', { class: 'form-description' },
      'Add the basic details for your new study group.'
    ),
    form
  );

  container.replaceChildren(card);
}

function createGroup(event) {
  event.preventDefault();

  if (!app) {
    showMessage('Creating groups will work once the application is connected.');
    return;
  }

  const courseCode = document.getElementById('course').value;
  const name = document.getElementById('group-name').value.trim();
  const maxMembers = Number(document.getElementById('max-members').value);

  try {
    const group = app.createGroup(courseCode, name, maxMembers);

    showMessage('Your study group was created successfully.', 'success');

    window.location.href = `group.html?id=${group.id}`;
  } catch (error) {
    showMessage(error.message);
  }
}

renderForm();
