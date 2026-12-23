const joinDialog = document.querySelector('#join');
const joinForm = document.querySelector('#join-signup');
const joinSteps = ['#join-about', '#join-yourself', '#join-preferences'].map(id => joinForm.querySelector(id));
const phone = document.querySelector('#guest-phone');
const countryCode = document.querySelector('#guest-code');
const age = document.querySelector('#guest-age');
const instagram = document.querySelector('#guest-instagram');
const otherDestination = document.querySelector('#other-destination');
const joinBack = document.querySelector('#join-back');
const joinSubmit = document.querySelector('#join-submit');
const joinDone = document.querySelector('#join-done');
const joinStatus = document.querySelector('#join-status');
const joinTitle = document.querySelector('#join-title');
const joinSubtitle = document.querySelector('#join-subtitle');
const joinProgress = document.querySelector('#join-progress');
const joinCount = document.querySelector('#join-count');
// fixed markup only (no user input)
const joinTitles = ['Join the <i>OFF DUTY</i> <em>Community</em>', 'Tell us about <em>yourself</em>', 'Your <em>preferences</em>'];
const joinButtons = ['Begin the journey', 'Onward', 'Join the community'];
let joinTrigger;
let joinStep = 1;

const ticked = name => [...joinForm.querySelectorAll(`[name="${name}"]:checked`)];

function showJoinStep(step) {
  joinStep = step;
  joinSteps.forEach((fieldset, index) => { fieldset.hidden = fieldset.disabled = index !== step - 1; });
  joinDialog.dataset.step = String(step);
  joinProgress.hidden = joinSubmit.hidden = false;
  joinDone.hidden = joinSubtitle.hidden = true;
  joinBack.hidden = step === 1;
  joinCount.textContent = `Stage ${step} of 3`;
  joinTitle.innerHTML = joinTitles[step - 1];
  joinSubmit.textContent = joinButtons[step - 1];
  joinSubmit.setAttribute('aria-label', step === 1 ? 'Next' : joinButtons[step - 1]);
  joinStatus.textContent = '';
  joinDialog.scrollTop = 0;
  joinTitle.focus({ preventScroll: true });
}

// The three preference rows show what has been picked so far.
function showPicks() {
  const other = ticked('destination').some(input => input.value === 'Other');
  otherDestination.hidden = otherDestination.disabled = !other;
  for (const row of joinForm.querySelectorAll('[data-sheet]')) {
    const picks = ticked(row.dataset.sheet).map(input => {
      if (input.name === 'destination' && input.value === 'Other') return otherDestination.value.trim() || 'Somewhere Else';
      if (input.name === 'budget' && input.value.startsWith('₹')) return `${input.value} per person`;
      return input.value === 'Under ₹10,000' ? `${input.value} per person` : input.value;
    });
    row.classList.toggle('is-set', picks.length > 0);
    row.querySelector('small').textContent = picks.join(', ') || row.dataset.hint;
  }
}

function openSheet(key) {
  joinStatus.textContent = '';
  document.querySelector(`#sheet-${key}`).showModal();
}
function closeSheet(sheet) {
  // "Somewhere Else" needs a place name before the sheet can be finished
  if (sheet.contains(otherDestination) && !otherDestination.hidden && !otherDestination.value.trim()) {
    otherDestination.value = '';
    otherDestination.reportValidity();
    return;
  }
  sheet.close();
}
for (const row of joinForm.querySelectorAll('[data-sheet]')) row.addEventListener('click', () => openSheet(row.dataset.sheet));
for (const sheet of joinForm.querySelectorAll('.jn-sheet')) {
  sheet.querySelector('[data-sheet-close]').addEventListener('click', () => sheet.close());
  sheet.querySelector('[data-sheet-done]').addEventListener('click', () => closeSheet(sheet));
  // Enter finishes the sheet instead of sending the whole form
  sheet.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.target.tagName !== 'INPUT') return;
    event.preventDefault();
    closeSheet(sheet);
  });
}
joinSteps[2].addEventListener('change', showPicks);
otherDestination.addEventListener('input', showPicks);

// The form lives on its own address. Join buttons on the main site go there, carrying the destination the button was about.
const joinAddress = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? '/join' : 'https://join.gooffduty.in/';
function openJoin(event) {
  joinTrigger = event.currentTarget;
  if (!document.body.classList.contains('join-page')) {
    const wanted = joinTrigger.dataset.destination;
    location.href = joinAddress + (wanted ? '?destination=' + encodeURIComponent(wanted) : '');
    return;
  }
  // answers are kept if the pop-up was closed by accident; they are cleared after a successful sign-up
  if (joinTrigger.dataset.destination) {
    joinForm.querySelector('[name="destination"][value="Other"]').checked = true;
    otherDestination.value = joinTrigger.dataset.destination;
  }
  showPicks();
  joinDialog.showModal();
  showJoinStep(1);
}
for (const trigger of document.querySelectorAll('[data-open-join]')) trigger.addEventListener('click', openJoin);
document.querySelector('#close-join').addEventListener('click', () => joinDialog.close());
joinDone.addEventListener('click', () => joinDialog.close());
joinDialog.addEventListener('close', () => joinTrigger.focus({ preventScroll: true }));
joinBack.addEventListener('click', () => showJoinStep(joinStep - 1));

// +91 is assumed; typing or autofilling another "+" code replaces it.
function fullPhone() {
  const typed = phone.value.trim();
  if (typed.startsWith('+')) return typed;
  let digits = typed.replace(/\D/g, '').replace(/^0+/, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  return `+91 ${digits}`;
}
phone.addEventListener('input', () => {
  phone.setCustomValidity('');
  if (/^\+91/.test(phone.value)) phone.value = phone.value.replace(/^\+91[\s-]*/, '');
  countryCode.hidden = phone.value.trim().startsWith('+');
});
const socials = [instagram, document.querySelector('#guest-linkedin'), document.querySelector('#guest-facebook')];
for (const input of [age, ...socials]) input.addEventListener('input', () => { input.setCustomValidity(''); instagram.setCustomValidity(''); });

function checkStep() {
  if (joinStep === 1) {
    const digits = fullPhone().replace(/\D/g, '').length;
    const valid = /^\+?[\d ().-]+$/.test(phone.value.trim()) && (countryCode.hidden ? digits >= 10 && digits <= 15 : digits === 12);
    phone.setCustomValidity(!phone.value.trim() || valid ? '' : 'Enter a valid mobile number, with the country code if it is not an Indian number.');
    const years = Number(age.value);
    age.setCustomValidity(!age.value.trim() || (Number.isInteger(years) && years >= 10 && years <= 100) ? '' : 'Enter your age in years.');
  }
  if (joinStep === 2) {
    const name = instagram.value.trim().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '').replace(/^@/, '').replace(/[/?#].*$/, '');
    instagram.setCustomValidity(!socials.some(input => input.value.trim()) ? 'Add at least one: Instagram, LinkedIn or Facebook.'
      : !instagram.value.trim() || /^[\w.]{1,30}$/.test(name) ? '' : 'Enter your Instagram username, for example offduty.trips');
  }
  if (joinStep < 3) {
    const wrong = [...joinSteps[joinStep - 1].elements].find(field => field.willValidate && !field.validity.valid);
    if (wrong) wrong.reportValidity();
    return !wrong;
  }
  const missing = [['community', 'Please choose at least one community.'], ['destination', 'Please choose at least one destination.'], ['budget', 'Please choose your budget.']]
    .find(([name]) => !ticked(name).length);
  if (missing) {
    joinStatus.textContent = missing[1];
    return false;
  }
  if (!otherDestination.hidden && !otherDestination.value.trim()) {
    openSheet('destination');
    otherDestination.reportValidity();
    return false;
  }
  return true;
}

joinForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (joinSubmit.disabled || !checkStep()) return;
  if (joinStep < 3) {
    showJoinStep(joinStep + 1);
    return;
  }
  const value = id => document.querySelector(id).value.trim();
  const signup = {
    name: value('#guest-name'),
    phone: fullPhone(),
    age: Number(age.value),
    travelling: ticked('travelling')[0].value,
    gender: value('#guest-gender'),
    occupation: value('#guest-occupation'),
    company: value('#guest-company'),
    instagram: value('#guest-instagram'),
    linkedin: value('#guest-linkedin'),
    facebook: value('#guest-facebook'),
    community: ticked('community').map(input => input.value),
    destination: ticked('destination').map(input => input.value),
    otherDestination: otherDestination.hidden ? '' : otherDestination.value.trim(),
    budget: ticked('budget')[0].value,
  };
  joinSubmit.disabled = joinBack.disabled = true;
  joinStatus.textContent = 'Submitting…';
  try {
    const response = await fetch('/api/community', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(signup),
    });
    if (!response.ok) {
      const result = await response.json();
      joinStatus.textContent = result.error || 'Unable to save your signup. Please try again.';
      return;
    }
    joinForm.reset();
    countryCode.hidden = false;
    showPicks();
    joinSteps[2].hidden = joinSteps[2].disabled = true;
    joinProgress.hidden = joinSubmit.hidden = joinBack.hidden = true;
    joinDialog.dataset.step = 'done';
    joinTitle.innerHTML = 'You’re on <em>the list</em>';
    joinSubtitle.textContent = 'Thanks for joining the OFF DUTY community.';
    joinSubtitle.hidden = joinDone.hidden = false;
    joinStatus.textContent = '';
    joinDialog.scrollTop = 0;
    if (joinDialog.open) joinTitle.focus({ preventScroll: true });
  } catch {
    joinStatus.textContent = 'Unable to save your signup. Please try again.';
  } finally {
    joinSubmit.disabled = joinBack.disabled = false;
  }
});


// Any pop-up closes when you click the dimmed page around it.
document.addEventListener('mousedown', (event) => {
  const dialog = event.target;
  if (!(dialog instanceof HTMLDialogElement) || !dialog.open) return;
  const box = dialog.getBoundingClientRect();
  const inside = event.clientX >= box.left && event.clientX <= box.right &&
    event.clientY >= box.top && event.clientY <= box.bottom;
  if (!inside) dialog.close();
});
