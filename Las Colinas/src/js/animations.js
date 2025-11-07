// Animations module - moved from app.js

const AnimationConfig = {
    durations: {
        fast: 150,
        normal: 300,
        slow: 500,
        verySlow: 800
    },
    easings: {
        bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
        sharp: 'cubic-bezier(0.4, 0, 0.6, 1)',
        elastic: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)'
    },
    stagger: {
        delay: 50
    }
};

function animateButtonClick(button) {
    try {
        if (window.AppState && !AppState.animationsEnabled) return;
    } catch (e) {}

    button.style.transform = 'scale(0.95)';
    
    setTimeout(() => {
        button.style.transition = 'transform 0.2s ease';
        button.style.transform = 'scale(1)';
    }, 150);
}

function animateButtonHover(button, isHover) {
    try {
        if (window.AppState && !AppState.animationsEnabled) return;
    } catch (e) {}

    if (isHover) {
        button.style.transform = 'translateY(-2px)';
    } else {
        button.style.transform = 'translateY(0)';
    }
}

function createRippleEffect(button, event) {
    try {
        if (window.AppState && !AppState.animationsEnabled) return;
    } catch (e) {}

    const ripple = document.createElement('span');
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;

    ripple.style.cssText = `
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.6);
        transform: scale(0);
        animation: ripple-animation 0.6s linear;
        width: ${size}px;
        height: ${size}px;
        left: ${x}px;
        top: ${y}px;
        pointer-events: none;
    `;

    button.style.position = 'relative';
    button.style.overflow = 'hidden';
    button.appendChild(ripple);

    setTimeout(() => {
        ripple.remove();
    }, 600);
}

function animateCalendarNavigation(callback) {
    try {
        if (window.AppState && !AppState.animationsEnabled) {
            callback();
            return;
        }
    } catch (e) {}

    const calendar = document.querySelector('.calendar-container');
    if (!calendar) return;

    calendar.style.opacity = '0';
    calendar.style.transform = 'scale(0.95)';
    
    setTimeout(() => {
        callback();
        
        requestAnimationFrame(() => {
            calendar.style.transition = `all 0.3s ${AnimationConfig.easings.smooth}`;
            calendar.style.opacity = '1';
            calendar.style.transform = 'scale(1)';
        });
    }, 150);
}

function animateOnScroll(element) {
    try {
        if (window.AppState && !AppState.animationsEnabled) return;
    } catch (e) {}

    const animationType = element.dataset.animation || 'fadeUp';
    element.style.opacity = '0';
    
    switch(animationType) {
        case 'fadeUp':
            element.style.transform = 'translateY(40px)';
            break;
        case 'fadeLeft':
            element.style.transform = 'translateX(-40px)';
            break;
        case 'fadeRight':
            element.style.transform = 'translateX(40px)';
            break;
        case 'scale':
            element.style.transform = 'scale(0.9)';
            break;
    }
    
    requestAnimationFrame(() => {
        element.style.transition = `all 0.6s ${AnimationConfig.easings.smooth}`;
        element.style.opacity = '1';
        element.style.transform = 'translate(0) scale(1)';
    });
}

function setupIntersectionObserver() {
    const observerOptions = {
        threshold: 0.05,
        rootMargin: '20px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    animateOnScroll(entry.target);
                }, index * AnimationConfig.stagger.delay);
            }
        });
    }, observerOptions);

    // Observar elementos para animaciones
    const animatedElements = document.querySelectorAll(
        '.dashboard-card, .stat-item, .table-container, .calendar-cell, .sidebar, .content-area'
    );
    
    animatedElements.forEach(el => {
        observer.observe(el);
    });
}

// Exponer a nivel global (opcional)
window.AnimationConfig = AnimationConfig;
window.animateButtonClick = animateButtonClick;
window.animateButtonHover = animateButtonHover;
window.createRippleEffect = createRippleEffect;
window.animateCalendarNavigation = animateCalendarNavigation;
window.animateOnScroll = animateOnScroll;
window.setupIntersectionObserver = setupIntersectionObserver;
