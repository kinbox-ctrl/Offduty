const joinDialog = document.querySelector('#join');
const joinTriggers = document.querySelectorAll('[data-open-join]');
let joinTrigger;
const joinForm = document.querySelector('#join-form');
const aboutStep = document.querySelector('#join-about');
const destinationStep = document.querySelector('#join-destination');
const phone = document.querySelector('#guest-phone');
const otherDestination = document.querySelector('#other-destination');
const otherLabel = document.querySelector('#other-label');
const joinSubmit = document.querySelector('#join-submit');
const joinStatus = document.querySelector('#join-status');
const joinTitle = document.querySelector('#join-title');
const joinSubtitle = document.querySelector('#join-subtitle');
const joinCount = document.querySelector('#join-count');
const done = document.querySelector('#join-done');

function showJoinStep(destination) {
  aboutStep.hidden = aboutStep.disabled = destination;
  destinationStep.hidden = destinationStep.disabled = !destination;
  joinDialog.dataset.step = destination ? '2' : '1';
  joinCount.textContent = destination ? '2 / 2' : '1 / 2';
  // fixed markup only (no user input), so the orange italic accent matches the rest of the site
  joinTitle.innerHTML = destination ? 'Choose your favourite <em>destination</em>' : 'Be a Part of the<br>OFF DUTY <em>Community</em>';
  joinSubtitle.textContent = destination
    ? 'Where would you most like to go on your next getaway? Pick as many as you like.'
    : 'Choose your community and get exclusive updates on upcoming trips & experiences.';
  joinStatus.textContent = '';
  joinDialog.scrollTop = 0;
  joinTitle.focus({ preventScroll: true });
}

function openJoin(event) {
  joinTrigger = event.currentTarget;
  joinForm.reset();
  joinCount.parentElement.hidden = false;
  done.hidden = true;
  phone.setCustomValidity('');
  const otherOption = destinationStep.querySelector('[value="Other"]');
  otherOption.checked = Boolean(joinTrigger.dataset.destination);
  otherDestination.value = joinTrigger.dataset.destination || '';
  destinationStep.dispatchEvent(new Event('change'));
  joinDialog.showModal();
  showJoinStep(false);
}
for (const trigger of joinTriggers) trigger.addEventListener('click', openJoin);
document.querySelector('#close-join').addEventListener('click', () => joinDialog.close());
done.addEventListener('click', () => joinDialog.close());
joinDialog.addEventListener('close', () => {
  joinTrigger.focus({ preventScroll: true });
});

phone.addEventListener('input', () => phone.setCustomValidity(''));
document.querySelector('#join-back').addEventListener('click', () => showJoinStep(false));
destinationStep.addEventListener('change', () => {
  const selected = Boolean(joinForm.querySelector('[name="destination"][value="Other"]:checked'));
  joinStatus.textContent = '';
  otherLabel.hidden = otherDestination.hidden = otherDestination.disabled = !selected;
  otherDestination.required = selected;
});

joinForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (destinationStep.hidden) {
    const digits = phone.value.replace(/\D/g, '');
    if (!/^\+?[\d ().-]+$/.test(phone.value.trim()) || digits.length < 10 || digits.length > 15) {
      phone.setCustomValidity('Enter a valid phone number, including the country code if needed.');
      phone.reportValidity();
      return;
    }
    showJoinStep(true);
    return;
  }

  const picked = [...joinForm.querySelectorAll('[name="destination"]:checked')].map(input => input.value);
  if (!picked.length) {
    joinStatus.textContent = 'Please choose at least one destination.';
    return;
  }
  const fields = new FormData(joinForm);
  fields.set('name', document.querySelector('#guest-name').value);
  fields.set('phone', phone.value);
  fields.set('community', aboutStep.querySelector('[name="community"]:checked').value);
  joinSubmit.disabled = true;
  document.querySelector('#join-back').disabled = true;
  joinStatus.textContent = 'Submitting…';
  try {
    const response = await fetch('/api/community', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...Object.fromEntries(fields), destination: picked }),
    });
    if (!response.ok) {
      const result = await response.json();
      joinStatus.textContent = result.error || 'Unable to save your signup. Please try again.';
      return;
    }
    destinationStep.hidden = destinationStep.disabled = true;
    joinForm.reset();
    joinCount.parentElement.hidden = true;
    joinTitle.textContent = 'You’re on the list';
    joinSubtitle.textContent = 'Thanks for joining the OFF DUTY community.';
    joinStatus.textContent = '';
    done.hidden = false;
    joinDialog.scrollTop = 0;
    if (joinDialog.open) joinTitle.focus({ preventScroll: true });
  } catch {
    joinStatus.textContent = 'Unable to save your signup. Please try again.';
  } finally {
    joinSubmit.disabled = false;
    document.querySelector('#join-back').disabled = false;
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
