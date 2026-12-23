const nav = document.getElementById('mainNav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 60);
});

// Hidden 7-click trigger on the "Devs" footer button
(function () {
  const devsLink = document.getElementById('devsLink');
  if (!devsLink) return;

  const REQUIRED_CLICKS = 7;
  const RESET_DELAY_MS = 4000;
  let clickCount = 0;
  let resetTimer = null;

  devsLink.addEventListener('click', (event) => {
    event.preventDefault();
    clickCount += 1;

    if (resetTimer) {
      clearTimeout(resetTimer);
    }

    if (clickCount >= REQUIRED_CLICKS) {
      clickCount = 0;
      window.location.href = 'Pages/Login.html';
      return;
    }

    resetTimer = setTimeout(() => {
      clickCount = 0;
    }, RESET_DELAY_MS);
  });
})();
