// Native disclosure elements keep the practice areas usable without JS.
// On desktop the six selectors share one full-width panel.
const explorer = document.querySelector('.explorer');
const practiceEntries = [...explorer.querySelectorAll('.practice')];
const wide = matchMedia('(min-width: 900px)');
function selectPractice(selected) {
  practiceEntries.forEach(entry => { entry.open = entry === selected; });
}
function revealPractice(entry) {
  selectPractice(entry);
  requestAnimationFrame(() => {
    (wide.matches ? explorer : entry).scrollIntoView({block: 'start'});
    entry.querySelector('summary').focus({ preventScroll:true });
  });
}
practiceEntries.forEach(entry => {
  entry.querySelector('summary').addEventListener('click', event => {
    if (!wide.matches && entry.open) return;
    event.preventDefault();
    selectPractice(entry);
    if (!wide.matches && entry.getBoundingClientRect().top < 0) revealPractice(entry);
  });
});
function adjustExplorer() {
  if (wide.matches) selectPractice(practiceEntries.find(entry => entry.open) || practiceEntries[0]);
}
adjustExplorer();
wide.addEventListener('change', adjustExplorer);
explorer.classList.add('enhanced');

for (const menu of document.querySelectorAll('.mobile-nav,.area-nav')) {
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false;
  });
  document.addEventListener('focusin', event => {
    if (!menu.contains(event.target)) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
}
document.querySelectorAll('.dropdown a').forEach(link => {
  link.addEventListener('click', () => {
    const entry = document.querySelector(link.hash);
    if (entry.classList.contains('practice')) revealPractice(entry);
  });
});

// Editing guide: the practice list above also supplies the form choices.
// The public email and telephone links are in the consultation section.
const form = document.getElementById('consultation-form');
const fields = form.elements;
const topic = fields.namedItem('topic');
const emailLink = document.getElementById('public-email');
const emailAddress = emailLink.textContent.trim();
const button = document.getElementById('request-button');
const statusText = document.getElementById('request-status');
const officeField = document.getElementById('office-field');
const hosted = Boolean(form.querySelector('input[name="form-name"][value="consultation"]')) &&
  !form.hasAttribute('data-netlify') && location.protocol === 'https:';
let pending = false;

function updateOptions() {
  const inPerson = fields.namedItem('meeting').value === 'In person';
  officeField.hidden = !inPerson;
  fields.namedItem('office').disabled = !inPerson;
  fields.namedItem('office').required = inPerson;
  const replyByPhone = fields.namedItem('reply').value === 'Phone';
  for (const [name, active] of [['email', !replyByPhone], ['phone', replyByPhone]]) {
    const input = fields.namedItem(name);
    input.closest('label').hidden = !active;
    input.disabled = !active;
    input.required = active;
  }
}
function resetFeedback() {
  statusText.textContent = '';
}
document.querySelectorAll('.practice').forEach(practice => {
  const name = practice.querySelector('.practice-name').textContent.trim();
  const option = document.createElement('option');
  option.value = name;
  option.textContent = name;
  topic.append(option);
  practice.querySelector('.choose-practice').addEventListener('click', () => {
    topic.value = name;
    resetFeedback();
    
  });
});
topic.append(new Option('I’m not sure yet', 'Unsure'));
function openLinkedPractice() {
  const linked = document.getElementById(location.hash.slice(1));
  if (linked?.classList.contains('practice')) revealPractice(linked);
}
openLinkedPractice();
window.addEventListener('hashchange', openLinkedPractice);
form.addEventListener('change', () => { updateOptions(); resetFeedback(); });
form.addEventListener('input', resetFeedback);

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (pending || !form.reportValidity()) return;
  resetFeedback();
  const data = new FormData(form);
  if (String(data.get('name') || '').trim() === '') {
    fields.namedItem('name').focus();
    statusText.textContent = 'Enter your name so the office knows whom to contact.';
    return;
  }
  if (data.get('reply') === 'Phone' && String(data.get('phone') || '').replace(/\D/g, '').length < 7) {
    fields.namedItem('phone').focus();
    statusText.textContent = 'Enter a phone number where the office can reach you.';
    return;
  }
  if (!hosted) {
    statusText.textContent = 'Online requests are unavailable. Call (480) 782-9700 to arrange a consultation.';
    statusText.focus();
    return;
  }
  const id = fields.namedItem('request_id');
  if (!id.value) id.value = crypto.randomUUID();
  data.set('request_id', id.value);
  pending = true;
  button.disabled = true;
  button.textContent = 'Sending…';
  statusText.textContent = '';
  try {
    const response = await fetch('/', {
      method: 'POST',
      headers: {'Content-Type': 'application/x-www-form-urlencoded'},
      body: new URLSearchParams(data).toString()
    });
    if (!response.ok) throw new Error('Request unsuccessful');
    form.reset();
    form.hidden = true;
    updateOptions();
    statusText.textContent = 'Your request was submitted. The office will follow up to arrange a time.';
    statusText.focus();
  } catch {
    statusText.focus();
    statusText.textContent = 'We couldn’t confirm your submission. Please call (480) 782-9700 to check before resubmitting.';
  } finally {
    pending = false;
    button.disabled = false;
    button.textContent = 'Request my free consultation';
  }
});
updateOptions();
document.getElementById('interactive-intake').hidden = false;

// Keep room for the open description when zoom, wrapping or editing changes its height.
const measurePanel = () => {
  const panel = explorer.querySelector('.practice[open] .practice-copy');
  if (wide.matches && panel) explorer.style.setProperty('--panel-height', panel.offsetHeight + 'px');
};
const resize = new ResizeObserver(measurePanel);
explorer.querySelectorAll('.practice-copy').forEach(panel => resize.observe(panel));
measurePanel();
