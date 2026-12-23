// The form on its own page: it is always open, as a card beside the page's heading (not a pop-up).
// After a sign-up, "Visit OFF DUTY" goes to the main site.
joinTrigger = joinTitle;
joinDone.textContent = 'Visit OFF DUTY';
joinDialog.addEventListener('close', () => {
  if (joinDialog.dataset.step === 'done') { location.href = 'https://gooffduty.in/'; return; }
  joinDialog.show();
});
const wanted = new URLSearchParams(location.search).get('destination');
if (wanted) {
  joinForm.querySelector('[name="destination"][value="Other"]').checked = true;
  otherDestination.value = wanted.slice(0, 60);
}
showPicks();
joinDialog.show();
showJoinStep(1);
document.activeElement?.blur();
