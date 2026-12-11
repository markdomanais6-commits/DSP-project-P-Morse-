/* P-MORSE offline support: registers the service worker and handles the offline badge + voice input */
(function () {
  'use strict';

  // --- Service worker registration ---
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('service-worker.js').catch(function (e) {
        console.warn('Service worker failed:', e);
      });
    });
  }

  // --- Offline badge ---
  var chips = document.querySelector('.chips');
  var badge = null;
  if (chips) {
    badge = document.createElement('span');
    badge.className = 'chip';
    badge.style.display = 'none';
    badge.style.color = '#f59e0b';
    badge.innerHTML = '<i></i><b style="font-weight:500">Offline mode</b>';
    chips.insertBefore(badge, chips.firstChild);
  }

  // --- Voice input (needs internet) ---
  var voiceBtn = document.getElementById('voice');
  var vstatus = document.getElementById('vstatus');
  var weDisabled = false;
  var originalMsg = vstatus ? vstatus.textContent : '';

  function update() {
    var online = navigator.onLine;
    if (badge) badge.style.display = online ? 'none' : '';
    if (!voiceBtn) return;
    if (!online) {
      if (!voiceBtn.disabled) { voiceBtn.disabled = true; weDisabled = true; }
      voiceBtn.title = 'Voice input needs an internet connection';
      voiceBtn.style.opacity = '.5';
      if (vstatus) vstatus.textContent = 'Voice input needs an internet connection. Typing still works offline.';
    } else {
      if (weDisabled) { voiceBtn.disabled = false; weDisabled = false; }
      voiceBtn.title = '';
      voiceBtn.style.opacity = '';
      if (vstatus && vstatus.textContent.indexOf('needs an internet') !== -1) vstatus.textContent = originalMsg;
    }
  }

  window.addEventListener('online', update);
  window.addEventListener('offline', update);
  update();
})();
