/**
 * JFPS Portal Jurnal - Interactive Features
 * Handcrafted with Vanilla JS for high performance and smooth animation
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initial State
    initTheme();
    initCustomCursor();
    initTabToggle();
    initAccordions();
    initSearchFilter();
    initMagneticEffect();
    initRegistrationRecaptcha();
});

/* ==========================================================================
   THEME SWITCHING (DARK/LIGHT MODE)
   ========================================================================== */
function initTheme() {
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (!themeBtn) return;

    // Check localStorage or default to dark
    const savedTheme = localStorage.getItem('jfps-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);

    themeBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('jfps-theme', newTheme);
    });
}

/* ==========================================================================
   CUSTOM CURSOR (LAG / TRAIL EFFECT & HOVER)
   ========================================================================== */
function initCustomCursor() {
    const cursorDot = document.getElementById('custom-cursor');
    const cursorTrail = document.getElementById('custom-cursor-trail');
    
    if (!cursorDot || !cursorTrail) return;

    // Mouse Coordinates
    let mouseX = 0;
    let mouseY = 0;
    
    // Trail Coordinates (interpolated)
    let trailX = 0;
    let trailY = 0;
    
    // Speed factor for trail (lower = more lag, higher = faster)
    const speed = 0.12;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        // Immediate position for the small dot
        cursorDot.style.left = `${mouseX}px`;
        cursorDot.style.top = `${mouseY}px`;
    });

    // Animation Loop for Smooth Trail
    function animateTrail() {
        // Linear Interpolation (lerp): trailPosition += (targetPosition - trailPosition) * speed
        trailX += (mouseX - trailX) * speed;
        trailY += (mouseY - trailY) * speed;
        
        cursorTrail.style.left = `${trailX}px`;
        cursorTrail.style.top = `${trailY}px`;
        
        requestAnimationFrame(animateTrail);
    }
    
    // Start animation loop
    requestAnimationFrame(animateTrail);

    // Hover Interaction States
    const interactiveElements = document.querySelectorAll('a, button, .toggle-tab-btn, .accordion-header, input, .index-logo-card, .popular-link, .magnetic');
    
    interactiveElements.forEach(elem => {
        // Regular Hover (Expand cursor)
        elem.addEventListener('mouseenter', () => {
            cursorDot.classList.add('cursor-hover');
            cursorTrail.classList.add('cursor-hover');
        });
        
        elem.addEventListener('mouseleave', () => {
            cursorDot.classList.remove('cursor-hover');
            cursorTrail.classList.remove('cursor-hover');
            cursorTrail.classList.remove('cursor-magnetic');
        });
        
        // Check if element is magnetic
        if (elem.classList.contains('magnetic')) {
            elem.addEventListener('mouseenter', () => {
                cursorTrail.classList.add('cursor-magnetic');
            });
        }
    });

    // Hide cursor when leaving window
    document.addEventListener('mouseleave', () => {
        cursorDot.style.opacity = '0';
        cursorTrail.style.opacity = '0';
    });

    document.addEventListener('mouseenter', () => {
        cursorDot.style.opacity = '1';
        cursorTrail.style.opacity = '1';
    });
}

/* ==========================================================================
   TAB TOGGLE LOGIC (SIDEBAR NAV)
   ========================================================================== */
function initTabToggle() {
    const tabs = document.querySelectorAll('.toggle-tab-btn');
    const sections = document.querySelectorAll('.content-section');
    const viewport = document.querySelector('.content-viewport');

    // Make switch function globally accessible for nested links
    window.switchToTab = function(targetId) {
        const targetSection = document.getElementById(targetId);
        if (!targetSection) return;

        // 1. Deactivate all sidebar tab buttons
        tabs.forEach(t => {
            t.classList.remove('active');
            t.setAttribute('aria-selected', 'false');
        });

        // 2. Hide other active sections
        sections.forEach(sec => {
            sec.classList.remove('active');
        });

        // 3. Show target section with a tiny delayed entry
        setTimeout(() => {
            targetSection.classList.add('active');
            
            // Smooth scroll view back to content area if viewport is scrolled
            if (viewport) {
                const rect = viewport.getBoundingClientRect();
                if (rect.top < 0) {
                    window.scrollTo({
                        top: window.scrollY + rect.top - 80,
                        behavior: 'smooth'
                    });
                }
            }
        }, 50);

        // 4. Update sidebar button if it exists
        const targetBtn = Array.from(tabs).find(btn => btn.getAttribute('data-target') === targetId);
        if (targetBtn) {
            targetBtn.classList.add('active');
            targetBtn.setAttribute('aria-selected', 'true');
        }
    };

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetId = tab.getAttribute('data-target');
            if (tab.classList.contains('active')) return;
            window.switchToTab(targetId);
        });
    });
}

/* ==========================================================================
   ACCORDIONS (PUBLICATION ETHICS SECTIONS)
   ========================================================================== */
function initAccordions() {
    const accordions = document.querySelectorAll('.accordion-item');

    accordions.forEach(item => {
        const header = item.querySelector('.accordion-header');
        const content = item.querySelector('.accordion-content');
        
        if (!header || !content) return;

        header.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            
            // Close other accordions
            accordions.forEach(otherItem => {
                if (otherItem !== item && otherItem.classList.contains('active')) {
                    otherItem.classList.remove('active');
                    otherItem.querySelector('.accordion-content').style.maxHeight = '0px';
                }
            });

            // Toggle current
            if (isActive) {
                item.classList.remove('active');
                content.style.maxHeight = '0px';
            } else {
                item.classList.add('active');
                content.style.maxHeight = `${content.scrollHeight}px`;
            }
        });
    });
}

/* ==========================================================================
   MAGNETIC INTERACTION EFFECT
   ========================================================================== */
function initMagneticEffect() {
    const magnetics = document.querySelectorAll('.magnetic');
    
    // Check screen width (don't run on small touch screens)
    if (window.innerWidth <= 900) return;

    magnetics.forEach(elem => {
        const distLimit = parseFloat(elem.getAttribute('data-dist')) || 15;
        
        elem.addEventListener('mousemove', (e) => {
            const rect = elem.getBoundingClientRect();
            // Target center of element
            const elemCenterX = rect.left + rect.width / 2;
            const elemCenterY = rect.top + rect.height / 2;
            
            // Calculate distance between mouse and center
            const deltaX = e.clientX - elemCenterX;
            const deltaY = e.clientY - elemCenterY;
            
            // Pull factor (dampened movement)
            const pullX = deltaX * 0.35;
            const pullY = deltaY * 0.35;
            
            // Limit absolute pull to distLimit pixels
            const currentPullX = Math.max(Math.min(pullX, distLimit), -distLimit);
            const currentPullY = Math.max(Math.min(pullY, distLimit), -distLimit);
            
            // Shift element position
            elem.style.transform = `translate(${currentPullX}px, ${currentPullY}px)`;
        });
        
        elem.addEventListener('mouseleave', () => {
            // Restore original position smoothly
            elem.style.transform = 'translate(0px, 0px)';
        });
    });
}

/* ==========================================================================
   SEARCH BAR FILTER (POPULAR ARTICLES & SECTIONS)
   ========================================================================== */
function initSearchFilter() {
    const searchInput = document.getElementById('header-search-input');
    const popularItems = document.querySelectorAll('.popular-item');
    const tabs = document.querySelectorAll('.toggle-tab-btn');
    
    if (!searchInput) return;

    // ESC key clears search
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            searchInput.value = '';
            searchInput.blur();
            resetFilter();
        }
    });

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        
        if (query === '') {
            resetFilter();
            return;
        }

        // 1. Filter Popular Articles
        popularItems.forEach(item => {
            const searchData = item.getAttribute('data-search') || '';
            const match = searchData.toLowerCase().includes(query);
            
            if (match) {
                item.classList.remove('dimmed');
                item.classList.add('highlighted');
            } else {
                item.classList.remove('highlighted');
                item.classList.add('dimmed');
            }
        });

        // 2. Visual highlight in Sidebar Tabs based on title content matches
        tabs.forEach(tab => {
            const text = tab.textContent.toLowerCase();
            if (text.includes(query)) {
                tab.style.borderColor = 'var(--color-primary)';
            } else {
                tab.style.borderColor = 'transparent';
            }
        });
    });

    function resetFilter() {
        popularItems.forEach(item => {
            item.classList.remove('dimmed');
            item.classList.remove('highlighted');
        });
        tabs.forEach(tab => {
            tab.style.borderColor = 'transparent';
        });
    }
}

/* ==========================================================================
   REGISTRATION & LOGIN FORM LOGIC
   ========================================================================== */
function initRegistrationRecaptcha() {
    const recaptchaTrigger = document.getElementById('recaptcha-box-trigger');
    const checkboxBox = recaptchaTrigger ? recaptchaTrigger.querySelector('.recaptcha-checkbox-box') : null;
    const submitBtn = document.getElementById('reg-submit-btn');

    if (!recaptchaTrigger || !checkboxBox || !submitBtn) return;

    recaptchaTrigger.addEventListener('click', () => {
        // Prevent action if already loaded or checked
        if (checkboxBox.classList.contains('loading') || checkboxBox.classList.contains('checked')) return;

        // 1. Trigger Loading Spinner
        checkboxBox.classList.add('loading');

        // 2. Mock loading process (1.2s delay)
        setTimeout(() => {
            checkboxBox.classList.remove('loading');
            checkboxBox.classList.add('checked');
            
            // Unlock submit button
            submitBtn.disabled = false;
        }, 1200);
    });
}

// Handle Registration Submission
window.handleRegistrationSubmit = function(event) {
    event.preventDefault();

    const password = document.getElementById('reg-password').value;
    const repeatPassword = document.getElementById('reg-repeat-password').value;
    const isReviewerChecked = document.getElementById('consent-reviewer').checked;
    
    const form = document.getElementById('jgz-registration-form');
    const successCard = document.getElementById('registration-success-card');
    const reviewerNote = document.getElementById('reviewer-signup-note');

    // 1. Password mismatch validation
    if (password !== repeatPassword) {
        alert("Passwords do not match! Please check again.");
        return;
    }

    // 2. Hide form, display success
    if (form && successCard) {
        form.classList.add('hidden');
        successCard.classList.remove('hidden');
        
        // Show reviewer message if signed up
        if (isReviewerChecked && reviewerNote) {
            reviewerNote.classList.remove('hidden');
        }
    }
};

// Handle Login Submission
window.handleLoginSubmit = function(event) {
    event.preventDefault();

    const form = document.getElementById('jgz-login-form');
    const successCard = document.getElementById('login-success-card');

    if (form && successCard) {
        form.classList.add('hidden');
        successCard.classList.remove('hidden');
    }
};
