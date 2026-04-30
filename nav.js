(() => {
  'use strict';

  function initNav() {
    // 1. Create Navigation Elements
    const navOverlay = document.createElement('div');
    navOverlay.id = 'nav-overlay';
    navOverlay.className = 'nav-overlay';

    const sideDrawer = document.createElement('nav');
    sideDrawer.id = 'side-drawer';
    sideDrawer.className = 'side-drawer glass-panel';

    // Determine current page to highlight the active link
    const path = window.location.pathname;
    const isProgress = path.endsWith('progress.html');
    
    sideDrawer.innerHTML = `
      <div class="drawer-header">
        <h2>Menu</h2>
        <button id="close-drawer" class="icon-btn" aria-label="Close Menu">✕</button>
      </div>
      <ul class="drawer-links">
        <li>
          <a href="index.html" class="${!isProgress ? 'active' : ''}">
            <span class="icon">📝</span> Log Weight
          </a>
        </li>
        <li>
          <a href="progress.html" class="${isProgress ? 'active' : ''}">
            <span class="icon">📈</span> Progress
          </a>
        </li>
      </ul>
    `;

    document.body.appendChild(navOverlay);
    document.body.appendChild(sideDrawer);

    // 2. Add Hamburger Menu to Header
    const header = document.querySelector('header');
    if (header) {
      // Create a wrapper if header content needs to be aligned with the button
      const hamburgerBtn = document.createElement('button');
      hamburgerBtn.id = 'hamburger-btn';
      hamburgerBtn.className = 'icon-btn hamburger-btn';
      hamburgerBtn.innerHTML = '☰';
      hamburgerBtn.setAttribute('aria-label', 'Open Menu');
      
      // We will prepend it to the app container or absolute position it in the header
      header.style.position = 'relative';
      header.appendChild(hamburgerBtn);

      // Event Listeners
      const closeBtn = document.getElementById('close-drawer');

      function toggleDrawer() {
        const isOpen = sideDrawer.classList.contains('open');
        if (isOpen) {
          sideDrawer.classList.remove('open');
          navOverlay.classList.remove('open');
          document.body.style.overflow = '';
        } else {
          sideDrawer.classList.add('open');
          navOverlay.classList.add('open');
          document.body.style.overflow = 'hidden';
        }
      }

      hamburgerBtn.addEventListener('click', toggleDrawer);
      closeBtn.addEventListener('click', toggleDrawer);
      navOverlay.addEventListener('click', toggleDrawer);
    }
  }

  // Run on DOM loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNav);
  } else {
    initNav();
  }
})();
