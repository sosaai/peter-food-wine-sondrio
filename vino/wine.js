// PETER FOOD & WINE — Enoteca · schede vino · interazioni shop (demo)

// Qty stepper
document.querySelectorAll('.qty-stepper').forEach(stepper => {
  const val = stepper.querySelector('.qv');
  stepper.querySelector('[data-act="dec"]').addEventListener('click', () => {
    let n = parseInt(val.textContent, 10);
    if (n > 1) val.textContent = n - 1;
  });
  stepper.querySelector('[data-act="inc"]').addEventListener('click', () => {
    let n = parseInt(val.textContent, 10);
    if (n < 24) val.textContent = n + 1;
  });
});

// Buy options (bottiglia / cartone / magnum)
document.querySelectorAll('.buy-options').forEach(group => {
  group.querySelectorAll('.buy-opt').forEach(opt => {
    opt.addEventListener('click', () => {
      group.querySelectorAll('.buy-opt').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
    });
  });
});

// Cart toast (demo — nessun backend)
let toastTimer;
function showToast(msg) {
  let toast = document.querySelector('.cart-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'cart-toast';
    toast.innerHTML = '<span class="ct-dot"></span><span class="ct-msg"></span>';
    document.body.appendChild(toast);
  }
  toast.querySelector('.ct-msg').textContent = msg;
  requestAnimationFrame(() => toast.classList.add('show'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}

// Add to cart (demo)
document.querySelectorAll('.btn-cart').forEach(btn => {
  btn.addEventListener('click', () => {
    const name = btn.dataset.wine || 'Vino';
    const stepper = btn.closest('.buy-box')?.querySelector('.qv');
    const qty = stepper ? parseInt(stepper.textContent, 10) : 1;
    const original = btn.dataset.label || btn.textContent.trim();
    btn.dataset.label = original;
    btn.classList.add('added');
    btn.textContent = 'Aggiunto al carrello ✓';
    showToast(`${qty} × ${name} aggiunto al carrello`);
    setTimeout(() => { btn.classList.remove('added'); btn.textContent = original; }, 2600);
  });
});
