document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('sendFeedbackBtn')?.addEventListener('click', () => {
    const btn = document.getElementById('sendFeedbackBtn');
    const thankYou = document.getElementById('thankYouMsg');
    
    if (btn) btn.style.display = 'none';
    if (thankYou) thankYou.style.display = 'block';

    setTimeout(() => {
      window.close();
    }, 3500);
  });

  document.getElementById('closeGoodbyeBtn')?.addEventListener('click', () => {
    window.close();
  });
});
