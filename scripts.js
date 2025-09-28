// Enhanced JavaScript with new features
      
      const state = {
        theme: 'light',
        menuOpen: false,
        isScrolling: false
      };

      const elements = {
        menuBtn: document.getElementById('menuBtn'),
        menu: document.getElementById('menu'),
        navbar: document.getElementById('navbar'),
        progress: document.getElementById('progress'),
        backToTop: document.getElementById('backToTop'),
        themeToggle: document.getElementById('themeToggle'),
        form: document.getElementById('contactForm'),
        formStatus: document.getElementById('formStatus'),
        year: document.getElementById('year'),
        navLinks: document.querySelectorAll('.nav-link'),
        sections: document.querySelectorAll('section, header.hero'),
        reveals: document.querySelectorAll('.reveal')
      };

      const utils = {
        debounce: (func, wait) => {
          let timeout;
          return function executedFunction(...args) {
            const later = () => {
              clearTimeout(timeout);
              func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
          };
        },
        
        throttle: (func, limit) => {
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
        },

        smoothScroll: (target) => {
          const element = document.querySelector(target);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        },

        showStatus: (message, type = 'success') => {
          const status = elements.formStatus;
          status.className = `form-status ${type}`;
          status.innerHTML = `
            <i class="bi bi-${type === 'success' ? 'check-circle' : type === 'error' ? 'x-circle' : 'hourglass-split'}"></i>
            ${type === 'loading' ? '<div class="spinner"></div>' : ''}
            ${message}
          `;
        },

        hideStatus: () => {
          elements.formStatus.className = 'form-status';
          elements.formStatus.innerHTML = '';
        }
      };

      const mobileMenu = {
        toggle: () => {
          state.menuOpen = !state.menuOpen;
          elements.menu.classList.toggle('show', state.menuOpen);
          elements.menuBtn.classList.toggle('active', state.menuOpen);
          elements.menuBtn.setAttribute('aria-expanded', String(state.menuOpen));
          
          const icon = elements.menuBtn.querySelector('i');
          icon.className = state.menuOpen ? 'bi bi-x-lg' : 'bi bi-list';
          
          document.body.style.overflow = state.menuOpen ? 'hidden' : '';
        },

        close: () => {
          if (state.menuOpen) {
            state.menuOpen = false;
            elements.menu.classList.remove('show');
            elements.menuBtn.classList.remove('active');
            elements.menuBtn.setAttribute('aria-expanded', 'false');
            elements.menuBtn.querySelector('i').className = 'bi bi-list';
            document.body.style.overflow = '';
          }
        },

        init: () => {
          elements.menuBtn.addEventListener('click', mobileMenu.toggle);
          
          elements.menu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
              mobileMenu.close();
              const target = link.getAttribute('href');
              if (target.startsWith('#')) {
                setTimeout(() => utils.smoothScroll(target), 100);
              }
            });
          });

          document.addEventListener('click', (e) => {
            if (!elements.navbar.contains(e.target) && state.menuOpen) {
              mobileMenu.close();
            }
          });
        }
      };

      const scrollProgress = {
        update: () => {
          const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
          const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
          const progress = Math.min(100, Math.max(0, (scrollTop / height) * 100));
          elements.progress.style.width = `${progress}%`;
        },

        init: () => {
          document.addEventListener('scroll', utils.throttle(scrollProgress.update, 10), { passive: true });
          scrollProgress.update();
        }
      };

      const navbar = {
        handleScroll: () => {
          const scrolled = window.scrollY > 50;
          elements.navbar.classList.toggle('scrolled', scrolled);
        },

        init: () => {
          document.addEventListener('scroll', utils.throttle(navbar.handleScroll, 100), { passive: true });
        }
      };

      const backToTop = {
        handleScroll: () => {
          const shouldShow = window.scrollY > 300;
          elements.backToTop.classList.toggle('show', shouldShow);
        },

        scrollToTop: () => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        },

        init: () => {
          document.addEventListener('scroll', utils.throttle(backToTop.handleScroll, 100), { passive: true });
          elements.backToTop.addEventListener('click', backToTop.scrollToTop);
        }
      };

      const scrollSpy = {
        observer: null,
        
        updateActiveLink: (activeId) => {
          elements.navLinks.forEach(link => {
            const href = link.getAttribute('href');
            link.classList.toggle('active', href === `#${activeId}`);
          });
        },

        init: () => {
          scrollSpy.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                const id = entry.target.id || 'home';
                scrollSpy.updateActiveLink(id);
              }
            });
          }, { 
            rootMargin: '-40% 0px -55% 0px', 
            threshold: [0, 0.2, 0.6] 
          });

          elements.sections.forEach(section => scrollSpy.observer.observe(section));
        }
      };

      const revealAnimations = {
        observer: null,

        init: () => {
          revealAnimations.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                entry.target.classList.add('show');
                revealAnimations.observer.unobserve(entry.target);
              }
            });
          }, { 
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
          });

          elements.reveals.forEach(el => revealAnimations.observer.observe(el));
        }
      };

      const contactForm = {
        isSubmitting: false,

        validate: (formData) => {
          const errors = [];
          const name = formData.get('name')?.trim();
          const email = formData.get('email')?.trim();
          const message = formData.get('message')?.trim();

          if (!name || name.length < 2) {
            errors.push('Please enter a valid name (at least 2 characters)');
          }

          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!email || !emailRegex.test(email)) {
            errors.push('Please enter a valid email address');
          }

          if (!message || message.length < 10) {
            errors.push('Please enter a message (at least 10 characters)');
          }

          return errors;
        },

        simulateSubmit: async () => {
          // Simulate API call
          return new Promise((resolve) => {
            setTimeout(() => {
              // 90% success rate for demo
              resolve(Math.random() > 0.1);
            }, 2000);
          });
        },

        handleSubmit: async (e) => {
          e.preventDefault();
          
          if (contactForm.isSubmitting) return;
          
          const formData = new FormData(elements.form);
          const errors = contactForm.validate(formData);

          if (errors.length > 0) {
            utils.showStatus(errors[0], 'error');
            return;
          }

          contactForm.isSubmitting = true;
          utils.showStatus('Sending your message...', 'loading');

          // Disable form
          const submitBtn = elements.form.querySelector('button[type="submit"]');
          const originalText = submitBtn.innerHTML;
          submitBtn.innerHTML = '<div class="spinner"></div> Sending...';
          submitBtn.disabled = true;

          try {
            const success = await contactForm.simulateSubmit();
            
            if (success) {
              utils.showStatus('Thank you! Your message has been sent successfully.', 'success');
              elements.form.reset();
            } else {
              utils.showStatus('Sorry, there was an error sending your message. Please try again.', 'error');
            }
          } catch (error) {
            utils.showStatus('Network error. Please check your connection and try again.', 'error');
          } finally {
            contactForm.isSubmitting = false;
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            
            // Hide status after 5 seconds
            setTimeout(utils.hideStatus, 5000);
          }
        },

        handleReset: () => {
          utils.hideStatus();
          // Add visual feedback
          const form = elements.form;
          form.style.opacity = '0.7';
          setTimeout(() => {
            form.style.opacity = '1';
          }, 200);
        },

        init: () => {
          elements.form.addEventListener('submit', contactForm.handleSubmit);
          elements.form.addEventListener('reset', contactForm.handleReset);
          
          // Real-time validation feedback
          ['name', 'email', 'message'].forEach(fieldName => {
            const field = elements.form.querySelector(`[name="${fieldName}"]`);
            if (field) {
              field.addEventListener('blur', () => {
                const formData = new FormData();
                formData.append(fieldName, field.value);
                // You can add individual field validation here
              });
            }
          });
        }
      };

      const typingEffect = {
        words: ['Dishan', 'a Developer', 'a Creator', 'an Innovator'],
        element: null,
        wordIndex: 0,
        charIndex: 0,
        isDeleting: false,
        typeSpeed: 100,
        deleteSpeed: 50,
        pauseTime: 2000,

        type: () => {
          if (!typingEffect.element) return;

          const currentWord = typingEffect.words[typingEffect.wordIndex];
          
          if (typingEffect.isDeleting) {
            typingEffect.element.textContent = currentWord.substring(0, typingEffect.charIndex - 1);
            typingEffect.charIndex--;
          } else {
            typingEffect.element.textContent = currentWord.substring(0, typingEffect.charIndex + 1);
            typingEffect.charIndex++;
          }

          let typeSpeed = typingEffect.isDeleting ? typingEffect.deleteSpeed : typingEffect.typeSpeed;

          if (!typingEffect.isDeleting && typingEffect.charIndex === currentWord.length) {
            typeSpeed = typingEffect.pauseTime;
            typingEffect.isDeleting = true;
          } else if (typingEffect.isDeleting && typingEffect.charIndex === 0) {
            typingEffect.isDeleting = false;
            typingEffect.wordIndex = (typingEffect.wordIndex + 1) % typingEffect.words.length;
            typeSpeed = 500;
          }

          setTimeout(typingEffect.type, typeSpeed);
        },

        init: () => {
          typingEffect.element = document.querySelector('.typing-text');
          if (typingEffect.element) {
            setTimeout(typingEffect.type, 1000);
          }
        }
      };

      const performance = {
        logTiming: () => {
          if ('performance' in window) {
            window.addEventListener('load', () => {
              const timing = window.performance.timing;
              const loadTime = timing.loadEventEnd - timing.navigationStart;
              console.log(`Page loaded in ${loadTime}ms`);
            });
          }
        },

        init: () => {
          performance.logTiming();
        }
      };

      const keyboardNav = {
        handleKeydown: (e) => {
          if (e.key === 'Escape' && state.menuOpen) {
            mobileMenu.close();
          }

          // Quick navigation with Alt + number
          if (e.altKey && e.key >= '1' && e.key <= '5') {
            e.preventDefault();
            const links = ['#home', '#about', '#projects', '#skills', '#contact'];
            const target = links[parseInt(e.key) - 1];
            utils.smoothScroll(target);
          }
        },

        init: () => {
          document.addEventListener('keydown', keyboardNav.handleKeydown);
        }
      };

      const app = {
        init: () => {
          elements.year.textContent = new Date().getFullYear();

          mobileMenu.init();
          scrollProgress.init();
          navbar.init();
          backToTop.init();
          scrollSpy.init();
          revealAnimations.init();
          contactForm.init();
          typingEffect.init();
          performance.init();
          keyboardNav.init();

          // Add smooth scrolling to all anchor links
          document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
              e.preventDefault();
              const target = this.getAttribute('href');
              utils.smoothScroll(target);
            });
          });

          console.log('🚀 Portfolio initialized successfully!');
        }
      };

      // Start the app
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', app.init);
      } else {
        app.init();
      }