/* ==========================================================================
   Digivolve Script
   Handles Navbar interactions, Mobile Menu, and Animations
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // --- Navigation Bar Reference ---
    const navbar = document.getElementById('navbar');

    // --- Mobile Menu Toggle ---
    const menuToggle = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link, .nav-link-cta');

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
            menuToggle.setAttribute('aria-expanded', !isExpanded);
            menuToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
            if (navbar) {
                navbar.classList.toggle('mobile-menu-open');
            }
            
            // Prevent body scroll when menu is active on mobile
            document.body.style.overflow = !isExpanded ? 'hidden' : '';
        });

        // Close menu when a navigation link is clicked
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.setAttribute('aria-expanded', 'false');
                menuToggle.classList.remove('active');
                navMenu.classList.remove('active');
                if (navbar) {
                    navbar.classList.remove('mobile-menu-open');
                }
                document.body.style.overflow = '';
            });
        });
    }

    // --- Header Scroll State ---
    const handleScroll = () => {
        if (!navbar) return;
        
        // Check if we are within the Hero section bounds
        const heroSection = document.getElementById('hero');
        const heroHeight = heroSection ? heroSection.offsetHeight : 0;
        
        if (heroSection && window.scrollY < (heroHeight - 80)) {
            navbar.classList.add('hero-transparent');
        } else {
            navbar.classList.remove('hero-transparent');
        }

        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', handleScroll);
    handleScroll(); // Initial check on load

    // --- Light/Dark Theme Toggle ---
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const isDarkMode = document.documentElement.classList.toggle('dark-mode');
            localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
        });
    }

    // --- Intersection Observer for Reveal-on-Scroll Animations with Dynamic Staggering ---
    const revealElements = document.querySelectorAll('.service-card, .section-header, .hero-content, .hero-visual, .why-card, .process-step, .portfolio-card, .testimonial-card, .contact-card-box');

    const revealOnScrollOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    let revealQueue = [];

    const processRevealQueue = () => {
        if (revealQueue.length === 0) return;
        revealQueue.forEach((el, index) => {
            setTimeout(() => {
                el.classList.add('revealed');
            }, index * 80); // Stagger reveal by 80ms
        });
        revealQueue = [];
    };

    const revealOnScrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                revealQueue.push(entry.target);
                observer.unobserve(entry.target);
            }
        });
        if (revealQueue.length > 0) {
            processRevealQueue();
        }
    }, revealOnScrollOptions);

    revealElements.forEach(element => {
        element.classList.add('reveal-init');
        revealOnScrollObserver.observe(element);
    });

    // --- Feature Detection Helper ---
    const isMobileOrReducedMotion = () => {
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const isMobile = window.innerWidth < 768 || ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
        return prefersReducedMotion || isMobile;
    };

    // --- Custom Cursor (instant dot + easing outer ring) ---
    const cursorDot = document.getElementById('cursor-dot');
    const cursorRing = document.getElementById('cursor-ring');

    let mouseX = 0;
    let mouseY = 0;
    let ringX = 0;
    let ringY = 0;
    let isMoving = false;

    if (cursorDot && cursorRing) {
        document.addEventListener('mousemove', e => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            isMoving = true;
            
            // Dot moves instantly
            cursorDot.style.left = `${mouseX}px`;
            cursorDot.style.top = `${mouseY}px`;
        });

        // Easing interpolation loop for the outer ring
        const updateCursorPosition = () => {
            if (!isMobileOrReducedMotion()) {
                if (isMoving) {
                    cursorDot.style.display = 'block';
                    cursorRing.style.display = 'block';
                    document.documentElement.classList.add('has-custom-cursor');
                }
                
                const ease = 0.15; // Ring follow easing factor
                ringX += (mouseX - ringX) * ease;
                ringY += (mouseY - ringY) * ease;
                
                cursorRing.style.left = `${ringX}px`;
                cursorRing.style.top = `${ringY}px`;
            } else {
                cursorDot.style.display = 'none';
                cursorRing.style.display = 'none';
                document.documentElement.classList.remove('has-custom-cursor');
            }
            requestAnimationFrame(updateCursorPosition);
        };
        requestAnimationFrame(updateCursorPosition);

        // Expand cursor on hovering interactive elements
        document.addEventListener('mouseover', e => {
            if (isMobileOrReducedMotion()) return;
            const target = e.target;
            if (
                target.tagName === 'A' || 
                target.tagName === 'BUTTON' || 
                target.closest('a') || 
                target.closest('button') || 
                target.closest('.portfolio-card') || 
                target.closest('.carousel-dot') ||
                target.closest('.carousel-arrow') ||
                target.tagName === 'INPUT' || 
                target.tagName === 'TEXTAREA' || 
                target.tagName === 'SELECT'
            ) {
                cursorRing.classList.add('expand');
            }
        });

        document.addEventListener('mouseout', () => {
            cursorRing.classList.remove('expand');
        });
    }

    // --- 3D Portfolio Card Tilt ---
    const portfolioCards = document.querySelectorAll('.portfolio-card');
    portfolioCards.forEach(card => {
        card.addEventListener('mousemove', e => {
            if (isMobileOrReducedMotion()) return;
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const normX = (x / rect.width) - 0.5;
            const normY = (y / rect.height) - 0.5;
            
            const tiltX = -normY * 16; // Max 8 degrees Y-rotation translation
            const tiltY = normX * 16;  // Max 8 degrees X-rotation translation
            
            card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.02, 1.02, 1.02)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
        });
    });

    // --- Magnetic Buttons ---
    const magneticElements = document.querySelectorAll('.btn, .nav-link-cta');
    magneticElements.forEach(el => {
        el.addEventListener('mousemove', e => {
            if (isMobileOrReducedMotion()) return;
            const rect = el.getBoundingClientRect();
            const x = e.clientX - rect.left - (rect.width / 2);
            const y = e.clientY - rect.top - (rect.height / 2);
            
            const shiftX = x * 0.3; // Translate shift intensity
            const shiftY = y * 0.3;
            
            el.style.transform = `translate(${shiftX}px, ${shiftY}px)`;
        });
        
        el.addEventListener('mouseleave', () => {
            el.style.transform = '';
        });
    });

    // --- Hero Mouse Parallax ---
    const heroSection = document.querySelector('.hero-section');
    const mainCardWrapper = document.querySelector('.main-card-wrapper');
    const floatCard1Wrapper = document.querySelector('.floating-card-1-wrapper');
    const floatCard2Wrapper = document.querySelector('.floating-card-2-wrapper');

    if (heroSection) {
        heroSection.addEventListener('mousemove', e => {
            if (isMobileOrReducedMotion()) return;
            
            const rect = heroSection.getBoundingClientRect();
            const x = e.clientX - rect.left - (rect.width / 2);
            const y = e.clientY - rect.top - (rect.height / 2);
            
            const normX = x / (rect.width / 2);
            const normY = y / (rect.height / 2);
            
            // Apply coordinates shift to wrapper nodes to preserve CSS animations inside
            if (mainCardWrapper) {
                mainCardWrapper.style.transform = `translate(${normX * 8}px, ${normY * 8}px)`;
            }
            if (floatCard1Wrapper) {
                floatCard1Wrapper.style.transform = `translate(${normX * -15}px, ${normY * -15}px)`;
            }
            if (floatCard2Wrapper) {
                floatCard2Wrapper.style.transform = `translate(${normX * 20}px, ${normY * 20}px)`;
            }
        });
        
        heroSection.addEventListener('mouseleave', () => {
            if (mainCardWrapper) mainCardWrapper.style.transform = '';
            if (floatCard1Wrapper) floatCard1Wrapper.style.transform = '';
            if (floatCard2Wrapper) floatCard2Wrapper.style.transform = '';
        });
    }

    // --- Testimonials Carousel ---
    const track = document.getElementById('carousel-track');
    const slides = Array.from(track ? track.children : []);
    const nextButton = document.getElementById('carousel-next');
    const prevButton = document.getElementById('carousel-prev');
    const dotsContainer = document.getElementById('carousel-dots');
    const dots = Array.from(dotsContainer ? dotsContainer.children : []);

    let currentSlideIndex = 0;
    let autoScrollTimer = null;

    if (track && slides.length > 0) {
        const updateCarousel = (index) => {
            if (index < 0) {
                currentSlideIndex = slides.length - 1;
            } else if (index >= slides.length) {
                currentSlideIndex = 0;
            } else {
                currentSlideIndex = index;
            }
            
            track.style.transform = `translateX(-${currentSlideIndex * 100}%)`;
            
            dots.forEach((dot, idx) => {
                if (idx === currentSlideIndex) {
                    dot.classList.add('active');
                } else {
                    dot.classList.remove('active');
                }
            });
        };
        
        const startAutoScroll = () => {
            stopAutoScroll();
            autoScrollTimer = setInterval(() => {
                updateCarousel(currentSlideIndex + 1);
            }, 5000); // 5s auto scroll
        };
        
        const stopAutoScroll = () => {
            if (autoScrollTimer) {
                clearInterval(autoScrollTimer);
            }
        };
        
        if (nextButton) {
            nextButton.addEventListener('click', () => {
                updateCarousel(currentSlideIndex + 1);
                startAutoScroll();
            });
        }
        
        if (prevButton) {
            prevButton.addEventListener('click', () => {
                updateCarousel(currentSlideIndex - 1);
                startAutoScroll();
            });
        }
        
        dots.forEach((dot, idx) => {
            dot.addEventListener('click', () => {
                updateCarousel(idx);
                startAutoScroll();
            });
        });
        
        // Touch swipes for mobile/tablet carousel
        let startX = 0;
        let endX = 0;
        
        track.addEventListener('touchstart', e => {
            startX = e.touches[0].clientX;
            stopAutoScroll();
        }, { passive: true });
        
        track.addEventListener('touchend', e => {
            endX = e.changedTouches[0].clientX;
            const diff = startX - endX;
            
            if (Math.abs(diff) > 50) {
                if (diff > 0) {
                    updateCarousel(currentSlideIndex + 1);
                } else {
                    updateCarousel(currentSlideIndex - 1);
                }
            }
            startAutoScroll();
        }, { passive: true });
        
        updateCarousel(0);
        startAutoScroll();
    }

    // --- Phase 3: Animated 5-Step Process Timeline ---
    const processFlow = document.querySelector('.process-flow-v2');
    const processSteps = document.querySelectorAll('.process-step-v2');
    
    const animateValue = (obj, start, end, duration) => {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.textContent = `0${Math.floor(progress * (end - start) + start)}`;
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                obj.textContent = `0${end}`;
            }
        };
        window.requestAnimationFrame(step);
    };

    if (processFlow) {
        const processObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    processFlow.classList.add('revealed');
                    
                    processSteps.forEach((step, idx) => {
                        setTimeout(() => {
                            step.classList.add('revealed');
                            const numEl = step.querySelector('.step-num-large');
                            if (numEl) {
                                const targetVal = parseInt(numEl.getAttribute('data-val') || '0', 10);
                                animateValue(numEl, 0, targetVal, 600);
                            }
                        }, idx * 150); // Stagger step reveals by 150ms
                    });
                    
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });
        
        processObserver.observe(processFlow);
    }

    // --- Phase 3: Horizontal Scroll portfolio ("Our Work") Experience ---
    const workSection = document.getElementById('work-section');
    const workTrack = document.getElementById('work-track');
    const workProgressBar = document.getElementById('work-progress-bar');
    const workCounter = document.getElementById('work-counter');

    let currentTranslateX = 0;
    let targetTranslateX = 0;
    const lerpFactor = 0.08;

    const isTouchOrMobile = () => {
        return window.innerWidth < 768;
    };

    const animateWorkScroll = () => {
        if (!workSection || !workTrack) {
            return;
        }

        if (isTouchOrMobile()) {
            workTrack.style.transform = '';
            if (workProgressBar) workProgressBar.style.transform = 'scaleX(0)';
            workSection.classList.remove('active');
            requestAnimationFrame(animateWorkScroll);
            return;
        }

        const rect = workSection.getBoundingClientRect();
        const sectionHeight = rect.height;
        const viewportHeight = window.innerHeight;

        // Calculate progress based on how much of the section has scrolled past the viewport
        const scrollDistance = sectionHeight - viewportHeight;
        const scrolledAmt = -rect.top;

        let progress = 0;
        if (scrolledAmt > 0) {
            progress = scrolledAmt / scrollDistance;
        }
        progress = Math.max(0, Math.min(1, progress));

        // Horizontal translation width: 7 panels -> 600vw translation
        const totalTranslateW = 6 * window.innerWidth;
        targetTranslateX = -progress * totalTranslateW;

        // Apply lerp easing
        currentTranslateX += (targetTranslateX - currentTranslateX) * lerpFactor;
        
        // Avoid infinitesimal updates
        if (Math.abs(targetTranslateX - currentTranslateX) < 0.1) {
            currentTranslateX = targetTranslateX;
        }

        workTrack.style.transform = `translateX(${currentTranslateX}px)`;

        // Update progress bar
        if (workProgressBar) {
            // Apply scaleX transform matching scroll progress
            workProgressBar.style.transform = `scaleX(${progress})`;
        }

        // Update counter based on active panel center alignment
        // The panel width is 100vw. Panel 1 is at 0px, Panel 2 at -100vw, etc.
        const activeIndex = Math.min(7, Math.max(1, Math.round(-currentTranslateX / window.innerWidth) + 1));
        if (workCounter) {
            workCounter.textContent = `0${activeIndex} / 07`;
        }

        // Toggle active class to show/hide fixed labels
        if (rect.top <= 0 && rect.bottom > 0) {
            workSection.classList.add('active');
        } else {
            workSection.classList.remove('active');
        }

        requestAnimationFrame(animateWorkScroll);
    };

    // Start work section scroll loop
    requestAnimationFrame(animateWorkScroll);
});
