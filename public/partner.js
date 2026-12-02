const form = document.querySelector('.partner-form');
const status = form.querySelector('.partner-status');
const submit = form.querySelector('button[type="submit"]');
const categories = document.querySelectorAll('[data-category]');
for (const link of categories) {
  link.addEventListener('click', () => { form.elements.category.value = link.dataset.category; });
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('partner-revealed');
      observer.unobserve(entry.target);
    }
  });
  categories.forEach(link => observer.observe(link));
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  submit.disabled = true;
  status.textContent = 'Sending your enquiry…';
  try {
    const response = await fetch(form.action, {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Unable to send your enquiry. Try again.');
    form.reset();
    status.textContent = 'Thanks. Your partnership enquiry has been received.';
  } catch (error) {
    status.textContent = error instanceof TypeError ? 'Unable to send your enquiry. Try again.' : error.message;
  } finally {
    submit.disabled = false;
  }
});
