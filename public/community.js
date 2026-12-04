const joinDialog = document.querySelector('#join');
const joinTriggers = document.querySelectorAll('[data-open-join]');
let joinTrigger;
const joinTitle = document.querySelector('#join-title');

// The signup itself is the Youform form, shown inside this pop-up.
const YOUFORM = 'https://app.youform.com/forms/l8swd8k3';
document.querySelector('.join-progress').hidden = true;
document.querySelector('#join-form').hidden = true;
const joinEmbed = document.createElement('div');
joinEmbed.className = 'join-embed';
document.querySelector('.join-inner').append(joinEmbed);

function openJoin(event) {
  joinTrigger = event.currentTarget;
  // A fresh frame each time, so the form starts from its first question.
  const frame = document.createElement('iframe');
  frame.src = YOUFORM;
  frame.title = 'Join the OFF DUTY community';
  frame.allow = 'fullscreen';
  joinEmbed.replaceChildren(frame);
  joinDialog.showModal();
  joinDialog.scrollTop = 0;
  joinTitle.focus({ preventScroll: true });
}
for (const trigger of joinTriggers) trigger.addEventListener('click', openJoin);
document.querySelector('#close-join').addEventListener('click', () => joinDialog.close());
joinDialog.addEventListener('close', () => {
  joinEmbed.replaceChildren();
  joinTrigger.focus({ preventScroll: true });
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
