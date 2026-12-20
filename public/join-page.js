// The form on its own page: it is always open. After a sign-up, "Back to OFF DUTY" goes to the main site.
joinTrigger = joinTitle;
joinDone.textContent = 'Visit OFF DUTY';
joinDialog.addEventListener('cancel', event => event.preventDefault());
joinDialog.addEventListener('close', () => {
  if (joinDialog.dataset.step === 'done') { location.href = 'https://gooffduty.in/'; return; }
  joinDialog.showModal();
});
showPicks();
joinDialog.showModal();
showJoinStep(1);
