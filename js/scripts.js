
// Biglands Bakery Website JavaScript
// Comprehensive functionality for all interactive features

(function() {
    'use strict';

    // DOM Elements
    const header = document.getElementById('header');
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const heroSlider = document.querySelector('.hero-slider');
    const heroIndicators = document.querySelectorAll('.indicator');
    const contactForm = document.getElementById('contact-form');
    const faqItems = document.querySelectorAll('.faq-item');

    // State Management
    let currentSlide = 0;
    let slideInterval;
    let isScrolling = false;

    // Initialize all functionality when DOM is loaded
    document.addEventListener('DOMContentLoaded', function() {
        initializeNavigation();
        initializeHeroSlider();
        initializeScrollAnimations();
        initializeCounterAnimations();
        initializeContactForm();
        initializeFAQ();
        initializeSmoothScrolling();
        
        // Set up performance monitoring
        monitorPerformance();
    });

    // Navigation Functions
    function initializeNavigation() {
        // Mobile menu toggle
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', toggleMobileMenu);
        }

        // Close mobile menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!navToggle?.contains(e.target) && !navMenu?.contains(e.target)) {
                closeMobileMenu();
            }
        });

        // Close mobile menu when clicking on a nav link
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', closeMobileMenu);
        });

        // Sticky header on scroll
        window.addEventListener('scroll', handleHeaderScroll, { passive: true });

        // Update active nav link based on scroll position
        window.addEventListener('scroll', updateActiveNavLink, { passive: true });
    }

    function toggleMobileMenu() {
        if (!navToggle || !navMenu) return;
        
        navMenu.classList.toggle('active');
        navToggle.classList.toggle('active');
    }

    function closeMobileMenu() {
        if (!navToggle || !navMenu) return;
        
        navMenu.classList.remove('active');
        navToggle.classList.remove('active');
    }

    function handleHeaderScroll() {
        if (!header) return;
        
        const scrollY = window.scrollY;
        
        if (scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }

    function updateActiveNavLink() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-link');
        
        let currentSection = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 100;
            const sectionHeight = section.clientHeight;
            
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSection = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSection}`) {
                link.classList.add('active');
            }
        });
    }

    // Hero Slider Functions
    function initializeHeroSlider() {
        const slides = document.querySelectorAll('.hero-slide');
        
        if (slides.length <= 1) return;

        // Start auto-play
        startSlideshow();

        // Add click handlers to indicators
        heroIndicators.forEach((indicator, index) => {
            indicator.addEventListener('click', () => goToSlide(index));
        });

        // Pause on hover
        if (heroSlider) {
            heroSlider.addEventListener('mouseenter', pauseSlideshow);
            heroSlider.addEventListener('mouseleave', startSlideshow);
        }

        // Touch/swipe support for mobile
        addSwipeSupport();
    }

    function goToSlide(slideIndex) {
        const slides = document.querySelectorAll('.hero-slide');
        
        if (slideIndex >= slides.length) slideIndex = 0;
        if (slideIndex < 0) slideIndex = slides.length - 1;

        // Remove active class from current slide and indicator
        slides[currentSlide]?.classList.remove('active');
        heroIndicators[currentSlide]?.classList.remove('active');

        // Add active class to new slide and indicator
        currentSlide = slideIndex;
        slides[currentSlide]?.classList.add('active');
        heroIndicators[currentSlide]?.classList.add('active');
    }

    function nextSlide() {
        goToSlide(currentSlide + 1);
    }

    function startSlideshow() {
        clearInterval(slideInterval);
        slideInterval = setInterval(nextSlide, 5000); // Change slide every 5 seconds
    }

    function pauseSlideshow() {
        clearInterval(slideInterval);
    }

    function addSwipeSupport() {
        if (!heroSlider) return;

        let startX = 0;
        let startY = 0;
        let endX = 0;
        let endY = 0;

        heroSlider.addEventListener('touchstart', function(e) {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        }, { passive: true });

        heroSlider.addEventListener('touchend', function(e) {
            endX = e.changedTouches[0].clientX;
            endY = e.changedTouches[0].clientY;
            handleSwipe();
        }, { passive: true });

        function handleSwipe() {
            const deltaX = endX - startX;
            const deltaY = endY - startY;
            const minSwipeDistance = 50;

            // Only process horizontal swipes
            if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > minSwipeDistance) {
                if (deltaX > 0) {
                    // Swipe right - go to previous slide
                    goToSlide(currentSlide - 1);
                } else {
                    // Swipe left - go to next slide
                    goToSlide(currentSlide + 1);
                }
                
                // Restart slideshow after manual interaction
                startSlideshow();
            }
        }
    }

    // Scroll Animations
    function initializeScrollAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver(function(entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    
                    // Trigger counter animation if this is a stats section
                    if (entry.target.classList.contains('animate-counter')) {
                        animateCounters();
                    }
                }
            });
        }, observerOptions);

        // Observe all elements with reveal animation
        const revealElements = document.querySelectorAll('.reveal-animation');
        revealElements.forEach(el => observer.observe(el));

        // Observe counter elements
        const counterElements = document.querySelectorAll('.animate-counter');
        counterElements.forEach(el => observer.observe(el));
    }

    // Counter Animations
    function initializeCounterAnimations() {
        // Initialize counters but don't start them yet
        // They will be triggered by scroll observer
    }

    function animateCounters() {
        const counters = document.querySelectorAll('[data-target]');
        
        counters.forEach(counter => {
            // Skip if already animated
            if (counter.classList.contains('animated')) return;
            
            const target = parseInt(counter.getAttribute('data-target'));
            const duration = 2000; // 2 seconds
            const start = 0;
            const increment = target / (duration / 16); // 60 FPS
            
            counter.classList.add('animated');
            
            animateCounter(counter, start, target, increment);
        });
    }

    function animateCounter(element, current, target, increment) {
        if (current < target) {
            element.textContent = Math.ceil(current);
            requestAnimationFrame(() => {
                animateCounter(element, current + increment, target, increment);
            });
        } else {
            element.textContent = target;
        }
    }

    // Contact Form Functions
    function initializeContactForm() {
        if (!contactForm) return;

        contactForm.addEventListener('submit', handleFormSubmit);
        
        // Add real-time validation
        const formInputs = contactForm.querySelectorAll('input, select, textarea');
        formInputs.forEach(input => {
            input.addEventListener('blur', validateField);
            input.addEventListener('input', clearFieldError);
        });
    }

    async function handleFormSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(contactForm);
        const submitButton = contactForm.querySelector('button[type="submit"]');
        const successMessage = document.getElementById('form-success');
        const errorMessage = document.getElementById('form-error');

        // Show loading state
        const originalButtonText = submitButton.textContent;
        submitButton.textContent = 'Sending...';
        submitButton.disabled = true;

        // Validate form
        if (!validateForm()) {
            submitButton.textContent = originalButtonText;
            submitButton.disabled = false;
            return;
        }

        try {
            // Simulate form submission (replace with actual endpoint)
            const response = await submitForm(formData);
            
            if (response.success) {
                showFormSuccess();
                contactForm.reset();
            } else {
                throw new Error('Submission failed');
            }
        } catch (error) {
            console.error('Form submission error:', error);
            showFormError();
        } finally {
            submitButton.textContent = originalButtonText;
            submitButton.disabled = false;
        }
    }

    async function submitForm(formData) {
        // Create mailto link as fallback
        const subject = formData.get('subject') || 'Website Contact Form';
        const name = `${formData.get('firstName')} ${formData.get('lastName')}`;
        const email = formData.get('email');
        const phone = formData.get('phone');
        const eventDate = formData.get('eventDate');
        const message = formData.get('message');
        const newsletter = formData.get('newsletter') ? 'Yes' : 'No';

        const emailBody = `
Name: ${name}
Email: ${email}
Phone: ${phone}
Event Date: ${eventDate}
Newsletter: ${newsletter}

Message:
${message}
        `;

        const mailtoLink = `mailto:futuretechfocus@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(emailBody)}`;
        
        // Open default email client
        window.location.href = mailtoLink;
        
        // Return success after a short delay
        return new Promise(resolve => {
            setTimeout(() => resolve({ success: true }), 1000);
        });
    }

    function validateForm() {
        const requiredFields = contactForm.querySelectorAll('[required]');
        let isValid = true;

        requiredFields.forEach(field => {
            if (!validateField({ target: field })) {
                isValid = false;
            }
        });

        return isValid;
    }

    function validateField(e) {
        const field = e.target;
        const value = field.value.trim();
        let isValid = true;

        // Remove existing error styling
        field.classList.remove('error');
        const existingError = field.parentNode.querySelector('.field-error');
        if (existingError) {
            existingError.remove();
        }

        // Required field validation
        if (field.hasAttribute('required') && !value) {
            showFieldError(field, 'This field is required');
            isValid = false;
        }

        // Email validation
        if (field.type === 'email' && value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                showFieldError(field, 'Please enter a valid email address');
                isValid = false;
            }
        }

        // Phone validation
        if (field.type === 'tel' && value) {
            const phoneRegex = /^[\+]?[\d\s\-\(\)]{10,}$/;
            if (!phoneRegex.test(value)) {
                showFieldError(field, 'Please enter a valid phone number');
                isValid = false;
            }
        }

        return isValid;
    }

    function showFieldError(field, message) {
        field.classList.add('error');
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error';
        errorDiv.textContent = message;
        errorDiv.style.color = '#e53e3e';
        errorDiv.style.fontSize = '0.875rem';
        errorDiv.style.marginTop = '0.25rem';
        
        field.parentNode.appendChild(errorDiv);
    }

    function clearFieldError(e) {
        const field = e.target;
        field.classList.remove('error');
        
        const existingError = field.parentNode.querySelector('.field-error');
        if (existingError) {
            existingError.remove();
        }
    }

    function showFormSuccess() {
        const successMessage = document.getElementById('form-success');
        const errorMessage = document.getElementById('form-error');
        
        if (successMessage) {
            successMessage.style.display = 'block';
            successMessage.scrollIntoView({ behavior: 'smooth' });
        }
        
        if (errorMessage) {
            errorMessage.style.display = 'none';
        }
    }

    function showFormError() {
        const successMessage = document.getElementById('form-success');
        const errorMessage = document.getElementById('form-error');
        
        if (errorMessage) {
            errorMessage.style.display = 'block';
            errorMessage.scrollIntoView({ behavior: 'smooth' });
        }
        
        if (successMessage) {
            successMessage.style.display = 'none';
        }
    }

    // FAQ Functions
    function initializeFAQ() {
        faqItems.forEach(item => {
            const question = item.querySelector('.faq-question');
            if (question) {
                question.addEventListener('click', () => toggleFAQ(item));
            }
        });
    }

    function toggleFAQ(item) {
        const isActive = item.classList.contains('active');
        
        // Close all FAQ items
        faqItems.forEach(faqItem => {
            faqItem.classList.remove('active');
        });
        
        // Open clicked item if it wasn't active
        if (!isActive) {
            item.classList.add('active');
        }
    }

    // Smooth Scrolling
    function initializeSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                const href = this.getAttribute('href');
                
                // Skip if it's just a hash
                if (href === '#') return;
                
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    
                    const offsetTop = target.offsetTop - 80; // Account for fixed header
                    
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                    
                    // Close mobile menu if open
                    closeMobileMenu();
                }
            });
        });
    }

    // Image Lazy Loading Enhancement
    function enhanceLazyLoading() {
        if ('loading' in HTMLImageElement.prototype) {
            // Native lazy loading is supported
            return;
        }

        // Fallback for browsers without native lazy loading
        const images = document.querySelectorAll('img[loading="lazy"]');
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src || img.src;
                    img.classList.remove('lazy');
                    observer.unobserve(img);
                }
            });
        });

        images.forEach(img => imageObserver.observe(img));
    }

    // Performance Monitoring
    function monitorPerformance() {
        // Log performance metrics
        window.addEventListener('load', function() {
            setTimeout(() => {
                const navigation = performance.getEntriesByType('navigation')[0];
                if (navigation) {
                    console.log('Page Load Time:', navigation.loadEventEnd - navigation.loadEventStart + 'ms');
                    console.log('DOM Content Loaded:', navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart + 'ms');
                }
            }, 0);
        });
    }

    // Utility Functions
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    function throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // Error Handling
    window.addEventListener('error', function(e) {
        console.error('JavaScript Error:', e.error);
        // You could send this to an error reporting service
    });

    // Handle unhandled promise rejections
    window.addEventListener('unhandledrejection', function(e) {
        console.error('Unhandled Promise Rejection:', e.reason);
        // You could send this to an error reporting service
    });

    // Expose public API if needed
    window.BiglandsBakery = {
        goToSlide: goToSlide,
        toggleFAQ: toggleFAQ,
        validateForm: validateForm
    };

    // Additional enhancements
    document.addEventListener('DOMContentLoaded', function() {
        enhanceLazyLoading();
        
        // Add loading class to body for CSS transitions
        document.body.classList.add('loaded');
    });

    // Web Share API for sharing functionality
    function initializeWebShare() {
        const shareButtons = document.querySelectorAll('.share-button');
        
        shareButtons.forEach(button => {
            button.addEventListener('click', async function() {
                if (navigator.share) {
                    try {
                        await navigator.share({
                            title: 'Biglands Bakery - Southampton\'s Oldest Bakery',
                            text: 'Check out this amazing bakery in Southampton!',
                            url: window.location.href
                        });
                    } catch (error) {
                        console.log('Error sharing:', error);
                    }
                } else {
                    // Fallback to copying URL to clipboard
                    try {
                        await navigator.clipboard.writeText(window.location.href);
                        showNotification('URL copied to clipboard!');
                    } catch (error) {
                        console.log('Clipboard not available');
                    }
                }
            });
        });
    }

    function showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--primary-blue);
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 5px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.3);
            z-index: 10000;
            animation: slideInRight 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    // Initialize additional features
    document.addEventListener('DOMContentLoaded', function() {
        initializeWebShare();
    });

})();

// Add CSS for error styling and animations
const additionalStyles = `
    .field-error {
        color: #e53e3e;
        font-size: 0.875rem;
        margin-top: 0.25rem;
    }
    
    .form-group input.error,
    .form-group select.error,
    .form-group textarea.error {
        border-color: #e53e3e;
        box-shadow: 0 0 0 3px rgba(229, 62, 62, 0.1);
    }
    
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    body.loaded {
        opacity: 1;
    }
    
    body {
        opacity: 0;
        transition: opacity 0.3s ease;
    }
`;

// Inject additional styles
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);
