document.addEventListener('DOMContentLoaded', () => {

    // 1. Navigation Scroll Effect
    const nav = document.querySelector('.premium-nav');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }
    });

    // 2. Intersection Observer for Scroll Reveal
    const observerOptions = {
        threshold: 0.15
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);

    const revealElements = document.querySelectorAll('.reveal');
    revealElements.forEach(el => revealObserver.observe(el));

    // 3. Smart Video Controller (Auto-mute on Scroll & Click-to-Play Sound)
    const allVideos = document.querySelectorAll('video');
    const allIframes = document.querySelectorAll('iframe');
    
    // Intersection Observer for videos: Pause/Mute when out of view
    const videoObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const video = entry.target;
            if (!entry.isIntersecting) {
                // 화면 밖으로 나가면 일시정지 및 음소거
                video.pause();
                video.muted = true;
            } else {
                // 화면에 들어오면 재생 시작 (음소거 상태 유지)
                video.muted = true; 
                video.play().catch(() => {}); // 브라우저 정책 대응
            }
        });
    }, { threshold: 0.1 });

    allVideos.forEach(video => {
        videoObserver.observe(video);
        video.muted = true; // 모든 영상 기본 음소거

        // 영상 클릭 시 [재생/정지] + [소리 켜기/끄기] 동시 토글
        video.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            if (this.paused) {
                // 재생 시작 시: 다른 모든 영상은 정지 및 음소거 (오디오 겹침 방지)
                allVideos.forEach(v => {
                    v.pause();
                    v.muted = true;
                });
                this.muted = false;
                this.play().catch(() => {});
            } else {
                // 이미 재생 중이면 정지 및 음소거
                this.pause();
                this.muted = true;
            }
        });
    });

    // 5. Snowflake Effect on Product Hover
    const productImg = document.querySelector('.product-image-actual');
    let snowInterval;

    const createSnowflake = () => {
        const snowflake = document.createElement('div');
        snowflake.classList.add('snowflake');
        
        const crystals = ['❄', '❅', '❆'];
        snowflake.innerText = crystals[Math.floor(Math.random() * crystals.length)];
        
        snowflake.style.left = Math.random() * 100 + 'vw';
        const size = Math.random() * 1.5 + 0.8; 
        snowflake.style.fontSize = size + 'rem';
        const duration = Math.random() * 3 + 2; 
        snowflake.style.animationDuration = duration + 's';
        
        document.body.appendChild(snowflake);
        
        setTimeout(() => {
            snowflake.remove();
        }, duration * 1000);
    };

    if (productImg) {
        productImg.addEventListener('mouseenter', () => {
            snowInterval = setInterval(createSnowflake, 50); 
            
            productImg.style.animation = 'none'; 
            setTimeout(() => {
                productImg.style.animation = 'hyperPremiumPulse 0.5s ease-in-out infinite alternate';
            }, 10);
        });

        productImg.addEventListener('mouseleave', () => {
            clearInterval(snowInterval);
            productImg.style.animation = 'hyperPremiumPulse 3s ease-in-out infinite alternate';
        });
    }
    // 6. Interactive Cooling Particle System (Story Section)
    const canvases = document.querySelectorAll('.particle-canvas');
    const particleSystems = [];

    class IceParticle {
        constructor(x, y, color) {
            this.x = x;
            this.y = y;
            this.size = Math.random() * 10 + 3; // 크기를 대폭 키움 (3px ~ 13px)
            this.speedX = Math.random() * 4 - 2; // 속도 범위 확장
            this.speedY = Math.random() * 4 - 2;
            this.color = color;
            this.life = 1.0; 
            this.decay = Math.random() * 0.01 + 0.01; // 더 천천히 사라지게 함
            this.rotation = Math.random() * Math.PI * 2;
            this.rotationSpeed = Math.random() * 0.1 - 0.05;
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            this.life -= this.decay;
            this.rotation += this.rotationSpeed;
            this.size *= 0.98; // 서서히 작아지는 효과
        }

        draw(ctx) {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);
            
            // 프리미엄 광채(Glow) 효과 추가
            ctx.shadowBlur = 15;
            ctx.shadowColor = this.color.replace('opacity', '0.8');
            
            ctx.fillStyle = this.color.replace('opacity', this.life);
            
            // 단순 원형이 아닌 다이아몬드/얼음 조각 형태로 그리기
            ctx.beginPath();
            ctx.moveTo(0, -this.size);
            ctx.lineTo(this.size, 0);
            ctx.lineTo(0, this.size);
            ctx.lineTo(-this.size, 0);
            ctx.closePath();
            ctx.fill();
            
            ctx.restore();
        }
    }

    canvases.forEach(canvas => {
        const ctx = canvas.getContext('2d');
        const parent = canvas.parentElement;
        let particles = [];
        let mouseX = 0;
        let mouseY = 0;
        let isHovering = false;

        // 6-1. Particle Sound (spray_sound.mp3)
        const spraySound = new Audio('spray_sound.mp3');
        spraySound.loop = true;
        spraySound.volume = 0.4;
        let sprayTimer; // 움직임 감지용 타이머

        // Determine theme color
        let themeColor = 'rgba(0, 242, 255, opacity)'; // Default Cyan
        if (parent.querySelector('.glow-powder')) themeColor = 'rgba(255, 255, 255, opacity)';
        if (parent.querySelector('.glow-green')) themeColor = 'rgba(0, 255, 162, opacity)';

        const resize = () => {
            canvas.width = parent.offsetWidth;
            canvas.height = parent.offsetHeight;
        };

        window.addEventListener('resize', resize);
        resize();

        // mouseenter에서 재생을 대기 상태로 준비
        parent.addEventListener('mouseenter', () => {
            // 브라우저 정책을 위해 소리 재생은 mousemove에서 처리
        });

        parent.addEventListener('mousemove', (e) => {
            const rect = parent.getBoundingClientRect();
            mouseX = e.clientX - rect.left;
            mouseY = e.clientY - rect.top;
            isHovering = true;
            
            // 입자가 나오는 순간 사운드 재생
            if (spraySound.paused) {
                spraySound.play().catch(e => {});
            }

            // 움직임이 멈추면 소리도 즉시 끊기도록 타이머 설정
            clearTimeout(sprayTimer);
            sprayTimer = setTimeout(() => {
                spraySound.pause();
                spraySound.currentTime = 0;
            }, 150); // 150ms 동안 움직임이 없으면 소리 중단
            
            // Spawn particles on move
            for (let i = 0; i < 3; i++) {
                particles.push(new IceParticle(mouseX, mouseY, themeColor));
            }
        });

        parent.addEventListener('mouseleave', () => { 
            isHovering = false; 
            // 마우스가 영역을 벗어나면 사운드 즉시 중단 및 초기화
            spraySound.pause();
            spraySound.currentTime = 0;
        });

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            for (let i = 0; i < particles.length; i++) {
                particles[i].update();
                particles[i].draw(ctx);
                
                if (particles[i].life <= 0) {
                    particles.splice(i, 1);
                    i--;
                }
            }
            requestAnimationFrame(animate);
        };
        animate();
    });

    // 6-2. Rainbow Spray Particle System for Bottom Link (Added as requested)
    const rainbowCanvas = document.querySelector('.rainbow-canvas');
    if (rainbowCanvas) {
        const ctx = rainbowCanvas.getContext('2d');
        const container = rainbowCanvas.parentElement;
        let particles = [];
        let hue = 0;
        let isHovering = false; // 호버 상태 추적
        let mouseX = 0;
        let mouseY = 0;

        const spraySound = new Audio('spray_sound.mp3');
        spraySound.loop = true;
        spraySound.volume = 0.3;

        const resize = () => {
            rainbowCanvas.width = 600; // 넉넉한 캔버스 크기
            rainbowCanvas.height = 400;
        };
        window.addEventListener('resize', resize);
        resize();

        container.addEventListener('mouseenter', () => {
            isHovering = true;
            if (spraySound.paused) {
                spraySound.play().catch(e => {});
            }
        });

        container.addEventListener('mousemove', (e) => {
            const rect = container.getBoundingClientRect();
            // 캔버스 중앙 정렬을 고려한 좌표 계산
            mouseX = e.clientX - rect.left + (600 - rect.width) / 2;
            mouseY = e.clientY - rect.top + (400 - rect.height) / 2;
        });

        container.addEventListener('mouseleave', () => {
            isHovering = false;
            spraySound.pause();
            spraySound.currentTime = 0;
        });

        const animate = () => {
            ctx.clearRect(0, 0, rainbowCanvas.width, rainbowCanvas.height);

            // 호버 중일 때 움직이지 않아도 계속 입자 생성
            if (isHovering) {
                for (let i = 0; i < 4; i++) {
                    particles.push({
                        x: mouseX,
                        y: mouseY,
                        size: Math.random() * 8 + 3,
                        speedX: (Math.random() - 0.5) * 10, // 더 퍼져나가도록 속도 상향
                        speedY: (Math.random() - 0.5) * 10,
                        color: `hsl(${hue}, 100%, 65%)`,
                        life: 1.0,
                        decay: Math.random() * 0.02 + 0.015
                    });
                    hue = (hue + 3) % 360;
                }
            }

            for (let i = 0; i < particles.length; i++) {
                let p = particles[i];
                p.x += p.speedX;
                p.y += p.speedY;
                p.life -= p.decay;
                p.size *= 0.98;

                ctx.save();
                ctx.globalAlpha = p.life;
                ctx.fillStyle = p.color;
                ctx.shadowBlur = 15;
                ctx.shadowColor = p.color;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();

                if (p.life <= 0) {
                    particles.splice(i, 1);
                    i--;
                }
            }
            requestAnimationFrame(animate);
        };
        animate();
    }

    // 7. Interactive Story Board (Right side frame)
    const storyFrame = document.getElementById('side-story-frame');
    const storyImage = document.getElementById('story-image');
    const currentPageText = document.getElementById('current-page');
    let currentStoryIndex = 1;
    const totalStories = 8;

    if (storyFrame && storyImage) {
        // 사운드 오브젝트 생성 및 볼륨 최대 설정
        const clickSound = new Audio('click.mp3');
        clickSound.volume = 1.0; // 최대 출력

        storyFrame.addEventListener('click', () => {
            // 사운드 재생 (즉각적인 반응을 위해 가장 먼저 실행)
            clickSound.currentTime = 0;
            clickSound.play().catch(e => console.log('Audio play blocked or file missing', e));

            // 다음 인덱스 계산 (1~8 순환)
            currentStoryIndex = currentStoryIndex >= totalStories ? 1 : currentStoryIndex + 1;

            // 페이드 아웃 애니메이션
            storyImage.style.opacity = '0';

            setTimeout(() => {
                // 이미지 소스 및 카운터 업데이트
                storyImage.src = `side${currentStoryIndex}.jpg`;
                currentPageText.innerText = currentStoryIndex;

                // 이미지가 로드되면 다시 페이드 인
                storyImage.onload = () => {
                    storyImage.style.opacity = '1';
                };
            }, 400); // style.css의 transition 시간과 일치

        });
    }

    // 8. Hover Sound Effect for Product Lineup (Added as requested)
    const lineupItems = document.querySelectorAll('.lineup-item');
    // 완전히 새로운 파일명 'hover_transition.mp3' 사용
    const hoverSound = new Audio('hover_transition.mp3');
    hoverSound.volume = 0.3; // 프리미엄하고 은은한 사운드를 위해 볼륨을 낮게 설정

    lineupItems.forEach(item => {
        item.addEventListener('mouseenter', () => {
            // 마우스 오버 시 즉각적인 전환음을 위해 재생 위치 초기화
            hoverSound.currentTime = 0;
            hoverSound.play().catch(e => {
                // 첫 상호작용 전까지는 브라우저 정책에 의해 차단될 수 있습니다.
                console.warn('Hover sound blocked or file missing:', e);
            });
        });
    });

    // 9. Intro Video Overlay Logic
    const introBtn = document.getElementById('intro-btn');
    const introOverlay = document.getElementById('intro-overlay');
    const introVideoIframe = document.getElementById('intro-video-iframe');
    const introCloseBtn = document.querySelector('.intro-close-btn');

    if (introBtn && introOverlay && introVideoIframe) {
        introBtn.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Show overlay and play intro with sound (resetting src to trigger autoplay)
            introOverlay.classList.add('active');
            const currentSrc = introVideoIframe.src;
            if (!currentSrc.includes('autoplay=1')) {
                introVideoIframe.src = currentSrc.replace('autoplay=0', 'autoplay=1');
            }
        });

        const closeIntro = () => {
            introOverlay.classList.remove('active');
            // Stop video by resetting src
            const currentSrc = introVideoIframe.src;
            introVideoIframe.src = currentSrc.replace('autoplay=1', 'autoplay=0');
        };

        if (introCloseBtn) {
            introCloseBtn.addEventListener('click', closeIntro);
        }

        // Close on escape key
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && introOverlay.classList.contains('active')) {
                closeIntro();
            }
        });

        // Close when clicking outside the video
        introOverlay.addEventListener('click', (e) => {
            if (e.target === introOverlay) {
                closeIntro();
            }
        });

        // Automatically close when video ends (Difficult with iframe without API, so we skip for now)
    }
});
