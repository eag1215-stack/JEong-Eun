// Simple script for Dunkin clone interactions

document.addEventListener('DOMContentLoaded', () => {
    // 1. Slider functionality (Dummy)
    const dots = document.querySelectorAll('.dot');
    
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            // Remove active class from all
            dots.forEach(d => d.classList.remove('active'));
            // Add active class to clicked
            dot.classList.add('active');
            
            // In a real project, this would slide the banners.
            // For now, we just simulate the UI change.
            console.log(`Changed to slide ${index + 1}`);
        });
    });

    // 2. Add subtle hover pop on logo
    const logo = document.querySelector('.logo a');
    if(logo) {
        logo.addEventListener('mouseenter', () => {
            logo.style.transform = 'translateY(-3px)';
        });
        logo.addEventListener('mouseleave', () => {
            logo.style.transform = 'translateY(0)';
        });
    }

    // 3. Optional: Add intersection observer for fade-in animations
    const sections = document.querySelectorAll('.section');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1
    });

    // Pre-style sections for animation
    sections.forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(30px)';
        section.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
        observer.observe(section);
    });
});
