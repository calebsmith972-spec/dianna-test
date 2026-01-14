gsap.registerPlugin(ScrollTrigger);

// Custom Cursor Logic
const cursorDot = document.querySelector('.cursor-dot');
const cursorOutline = document.querySelector('.cursor-outline');

if (cursorDot && cursorOutline) {
    window.addEventListener('mousemove', (e) => {
        const posX = e.clientX;
        const posY = e.clientY;

        // Cursor dot follows instantly
        cursorDot.style.left = `${posX}px`;
        cursorDot.style.top = `${posY}px`;

        // Outline follows with slight delay (animation)
        cursorOutline.animate({
            left: `${posX}px`,
            top: `${posY}px`
        }, {
            duration: 500,
            fill: "forwards"
        });
    });
}

// Hover Effect for interactive elements
const interactables = document.querySelectorAll('a, button, .interactable');
interactables.forEach(el => {
    el.addEventListener('mouseenter', () => {
        document.body.classList.add('hovering');
    });
    el.addEventListener('mouseleave', () => {
        document.body.classList.remove('hovering');
    });
});

// Parallax Effect
if (document.querySelector(".parallax-bg")) {
    gsap.to(".parallax-bg", {
        yPercent: 10,
        ease: "none",
        scrollTrigger: {
            trigger: ".parallax-bg",
            start: "top top",
            end: "bottom top",
            scrub: true
        }
    });
}

// Staggered Text Reveal
const textReveals = document.querySelectorAll('.text-reveal');
textReveals.forEach(text => {
    ScrollTrigger.create({
        trigger: text,
        start: "top 85%",
        onEnter: () => text.parentElement.classList.add('is-visible'),
        once: true
    });
});

// Image Reveal
const images = document.querySelectorAll('.reveal-image');
images.forEach(img => {
    ScrollTrigger.create({
        trigger: img,
        start: "top 75%",
        onEnter: () => img.classList.add('is-visible'),
        once: true
    });
});

// Counter Animation
const counters = document.querySelectorAll('.counter');
counters.forEach(counter => {
    const target = +counter.getAttribute('data-target');
    ScrollTrigger.create({
        trigger: counter,
        start: "top 80%",
        once: true,
        onEnter: () => {
            gsap.to(counter, {
                innerHTML: target,
                duration: 2,
                snap: {
                    innerHTML: 1
                },
                ease: "power2.out"
            });
        }
    });
});

// Navbar Scroll Effect
window.addEventListener('scroll', () => {
    const nav = document.getElementById('navbar');
    if (nav) {
        if (window.scrollY > 50) {
            nav.classList.add('shadow-lg');
            nav.classList.replace('h-24', 'h-20');
        } else {
            nav.classList.remove('shadow-lg');
            nav.classList.replace('h-20', 'h-24');
        }
    }
});