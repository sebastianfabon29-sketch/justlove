document.addEventListener('DOMContentLoaded', () => {

    const triggerOverlay = document.getElementById('triggerOverlay');
    const startButton = document.getElementById('startButton');
    const loadingBar = document.getElementById('loadingBar');
    const statusText = document.getElementById('statusText');
    const ambientLight = document.getElementById('ambientLight');
    const bouquetContainer = document.getElementById('bouquetContainer');
    const roseWrappers = document.querySelectorAll('.rose-wrapper');

    if (triggerOverlay) {
        triggerOverlay.classList.remove('fade-out');
    }
    const endText = document.getElementById('endText');
    const fallingPetalsEl = document.getElementById('fallingPetals');
    const floatingTextContainer = document.getElementById('floatingTextContainer');
    const scene = document.querySelector('.scene');

    const FLOATING_PHRASES = [
        'Sorry kaayo Ga',
        'I Love You Always Jasmine Rose Jotojot'
    ];

    const PETAL_LAYERS = [
        { count: 4, w: 24, h: 46, curl: 78, delayBase: 0, tz: 2, cls: 'petal-bud' },
        { count: 5, w: 34, h: 58, curl: 65, delayBase: 0.25, tz: 9, cls: 'petal-core' },
        { count: 6, w: 46, h: 72, curl: 48, delayBase: 0.55, tz: 18, cls: 'petal-inner' },
        { count: 7, w: 58, h: 88, curl: 22, delayBase: 0.90, tz: 30, cls: 'petal-mid-inner' },
        { count: 8, w: 72, h: 104, curl: -5, delayBase: 1.30, tz: 44, cls: 'petal-mid' },
        { count: 9, w: 86, h: 118, curl: -25, delayBase: 1.75, tz: 60, cls: 'petal-outer' },
        { count: 10, w: 98, h: 130, curl: -48, delayBase: 2.25, tz: 76, cls: 'petal-blush' },
    ];

    const SEPALS_COUNT = 5;

    const FALLING_PETAL_COLORS = [
        ['#9a001d', '#3d0008'],
        ['#850018', '#2b0005'],
        ['#ad0022', '#480008'],
        ['#bf0028', '#52000c'],
    ];

    let fallingPetalInterval = null;


    function startCardLoader() {
        const duration = 3200;
        const steps = [
            { threshold: 20, text: 'Sorry kaayo Ga...' },
            { threshold: 45, text: 'Padulong na ko nimo...' },
            { threshold: 70, text: 'Can we fix this?' },
            { threshold: 90, text: 'Dawat paba ko nimo?' },
            { threshold: 100, text: 'Jasmine, I offer you my heart 🌹' }
        ];

        const proposalStage = document.getElementById('proposalStage');
        const boyChar = document.getElementById('boyChar');
        const trackProgress = document.getElementById('trackProgress');
        const heartsBurst = document.getElementById('heartsBurst');

        if (boyChar) {
            boyChar.classList.add('is-running');
        }

        let startTimestamp = null;
        let lastHeartTime = 0;

        function animateLoader(timestamp) {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const percent = Math.floor(progress * 100);

            if (loadingBar) loadingBar.style.width = `${percent}%`;
            if (trackProgress) trackProgress.style.width = `${percent}%`;

            // Boy moves smoothly from 0% to 40% left (where girl is standing)
            const boyLeftPos = progress * 40;
            if (boyChar && proposalStage && !proposalStage.classList.contains('proposal-mode')) {
                boyChar.style.left = `${boyLeftPos}%`;
            }

            // Spawn occasional heart particles trailing behind the boy while running
            if (progress < 1 && timestamp - lastHeartTime > 200 && heartsBurst) {
                lastHeartTime = timestamp;
                spawnTrailHeart(boyLeftPos);
            }

            const activeStep = steps.find(s => percent <= s.threshold) || steps[steps.length - 1];
            if (statusText) statusText.textContent = activeStep.text;

            if (progress < 1) {
                requestAnimationFrame(animateLoader);
            } else {
                // Reached girl: proposal transition!
                if (boyChar) boyChar.classList.remove('is-running');
                if (proposalStage) proposalStage.classList.add('proposal-mode');

                // Spawn a big burst of celebratory 3D hearts around couple
                for (let i = 0; i < 12; i++) {
                    setTimeout(() => spawnTrailHeart(45 + Math.random() * 25), i * 100);
                }

                if (startButton) startButton.removeAttribute('disabled');
            }
        }

        function spawnTrailHeart(posX) {
            if (!heartsBurst) return;
            const p = document.createElement('span');
            p.className = 'run-heart-particle';
            p.textContent = Math.random() > 0.4 ? '💖' : '🌸';
            p.style.left = `${posX + (Math.random() * 4 - 2)}%`;
            p.style.bottom = `${15 + Math.random() * 25}px`;
            heartsBurst.appendChild(p);

            setTimeout(() => {
                if (p.parentNode) p.remove();
            }, 1200);
        }

        requestAnimationFrame(animateLoader);
    }


    function createSepalsForRose(calyxEl) {
        const step = 360 / SEPALS_COUNT;
        for (let i = 0; i < SEPALS_COUNT; i++) {
            const sepal = document.createElement('div');
            sepal.className = 'sepal';
            const angle = i * step + (Math.random() - 0.5) * 5;
            const delay = 0.3 + i * 0.06;
            const curl = 18 + Math.random() * 8;

            sepal.style.setProperty('--sepal-angle', `${angle}deg`);
            sepal.style.setProperty('--sepal-curl', `${curl}deg`);
            sepal.style.setProperty('--sepal-delay', `${delay}s`);
            calyxEl.appendChild(sepal);
        }
    }

    function createPetalsForRose(roseHeadEl) {
        PETAL_LAYERS.forEach((layer, li) => {
            const angleStep = 360 / layer.count;
            const layerOffset = li * 24 + (Math.random() - 0.5) * 8;

            for (let i = 0; i < layer.count; i++) {
                const petal = document.createElement('div');
                petal.className = `petal ${layer.cls}`;

                const angle = layerOffset + i * angleStep + (Math.random() - 0.5) * 5;
                const delay = layer.delayBase + i * 0.05;
                const curlJitter = (Math.random() - 0.5) * 6;
                const scaleJitter = 0.94 + Math.random() * 0.12;
                const bloomDur = 2.1 + Math.random() * 0.4;

                petal.style.width = `${layer.w}px`;
                petal.style.height = `${layer.h}px`;
                petal.style.setProperty('--angle', `${angle}deg`);
                petal.style.setProperty('--curl', `${layer.curl + curlJitter}deg`);
                petal.style.setProperty('--scale', scaleJitter);
                petal.style.setProperty('--delay', `${delay}s`);
                petal.style.setProperty('--tz', `${layer.tz}px`);
                petal.style.setProperty('--bloom-dur', `${bloomDur}s`);

                roseHeadEl.appendChild(petal);
            }
        });
    }

    function initializeAllRoses() {
        roseWrappers.forEach(wrapper => {
            const calyxEl = wrapper.querySelector('.calyx');
            const roseHeadEl = wrapper.querySelector('.rose-head');
            if (calyxEl) createSepalsForRose(calyxEl);
            if (roseHeadEl) createPetalsForRose(roseHeadEl);
        });
    }

    function growStem() {
        return new Promise(resolve => {
            const stems = document.querySelectorAll('.stem');
            const leavesLeft = document.querySelectorAll('.leaf-left');
            const leavesRight = document.querySelectorAll('.leaf-right');

            stems.forEach(s => s.classList.add('grow'));

            setTimeout(() => {
                leavesLeft.forEach(l => l.classList.add('visible'));
            }, 800);

            setTimeout(() => {
                leavesRight.forEach(r => r.classList.add('visible'));
            }, 1100);

            setTimeout(resolve, 2200);
        });
    }

    function bloom() {
        const calyxes = document.querySelectorAll('.calyx');
        const roseHeads = document.querySelectorAll('.rose-head');

        calyxes.forEach(c => c.classList.add('visible'));
        roseHeads.forEach(h => h.classList.add('blooming'));
        if (ambientLight) ambientLight.classList.add('visible');
    }

    function spawnFallingPetal() {
        if (fallingPetalsEl.childElementCount > 10) return;

        const petal = document.createElement('div');
        petal.className = 'falling-petal';

        const w = 10 + Math.random() * 12;
        const h = w * (1.25 + Math.random() * 0.15);
        const x = 20 + Math.random() * 60;
        const y = 3 + Math.random() * 10;
        const dur = 5.5 + Math.random() * 3.5;
        const delay = Math.random() * 0.6;

        const colors = FALLING_PETAL_COLORS[Math.floor(Math.random() * FALLING_PETAL_COLORS.length)];

        const sign = () => (Math.random() > 0.5 ? 1 : -1);
        const s1 = sign() * (15 + Math.random() * 25);
        const s2 = sign() * (10 + Math.random() * 20);
        const s3 = sign() * (20 + Math.random() * 30);
        const s4 = sign() * (10 + Math.random() * 15);

        petal.style.left = `${x}vw`;
        petal.style.top = `${y}vh`;
        petal.style.setProperty('--fp-w', `${w}px`);
        petal.style.setProperty('--fp-h', `${h}px`);
        petal.style.setProperty('--fp-c1', colors[0]);
        petal.style.setProperty('--fp-c2', colors[1]);
        petal.style.setProperty('--f-dur', `${dur}s`);
        petal.style.setProperty('--f-delay', `${delay}s`);
        petal.style.setProperty('--s1', `${s1}px`);
        petal.style.setProperty('--s2', `${s2}px`);
        petal.style.setProperty('--s3', `${s3}px`);
        petal.style.setProperty('--s4', `${s4}px`);

        fallingPetalsEl.appendChild(petal);

        setTimeout(() => {
            if (petal.parentNode) petal.remove();
        }, (dur + delay) * 1000 + 300);
    }

    function startFallingPetals() {
        for (let i = 0; i < 3; i++) {
            setTimeout(() => spawnFallingPetal(), i * 300);
        }

        fallingPetalInterval = setInterval(() => {
            spawnFallingPetal();
        }, 2200);
    }


    const ASSET_IMAGES = [
        'asset/23ffb28d-891a-47bc-bd04-c0e4a3d1a56f.jpg',
        'asset/4000a9b7-39fe-4ee8-b79b-ed7e2fa392f1.jpg',
        'asset/7f4a5acb-e9bd-44b3-a13a-cd2007014068.jpg',
        'asset/838ef70b-11c0-4bd4-ae17-384db4229fda.jpg',
        'asset/c0db4805-2a9c-4138-8c14-be06e4595106.jpg',
        'asset/e4056aeb-4a53-4692-9369-c8c54e1db209.jpg'
    ];

    let floatingHeartPhotoInterval = null;
    let heartClipIdCounter = 0;

    function spawnFloatingHeartPhoto() {
        const container = document.getElementById('floatingHeartPhotosContainer');
        if (!container) return;
        if (container.childElementCount > 10) return;

        heartClipIdCounter++;
        const clipId = `hClip_${heartClipIdCounter}`;

        const el = document.createElement('div');
        el.className = 'floating-heart-photo';

        const imgSrc = ASSET_IMAGES[Math.floor(Math.random() * ASSET_IMAGES.length)];
        const leftX = 5 + Math.random() * 80;
        const size = 95 + Math.random() * 45;
        const dur = 7.5 + Math.random() * 4.0;
        const driftX = (Math.random() - 0.5) * 110;
        const travelY = -(85 + Math.random() * 20);
        const rot = (Math.random() - 0.5) * 20;
        const rotEnd = rot + (Math.random() - 0.5) * 25;

        // SVG Heart Frame with Image inside
        el.innerHTML = `
            <svg class="heart-photo-svg" viewBox="0 0 100 100" width="100%" height="100%">
                <defs>
                    <clipPath id="${clipId}">
                        <path d="M 50 88 C 20 68 5 46 5 28 C 5 14 16 5 30 5 C 40 5 46 11 50 16 C 54 11 60 5 70 5 C 84 5 95 14 95 28 C 95 46 80 68 50 88 Z" />
                    </clipPath>
                    <linearGradient id="hBorder_${clipId}" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stop-color="#ff6699" />
                        <stop offset="50%" stop-color="#ff1a53" />
                        <stop offset="100%" stop-color="#ffd700" />
                    </linearGradient>
                </defs>
                <!-- Glowing Outer Heart Border -->
                <path d="M 50 92 C 17 71 2 48 2 28 C 2 12 15 2 30 2 C 41 2 47 9 50 14 C 53 9 59 2 70 2 C 85 2 98 12 98 28 C 98 48 83 71 50 92 Z" fill="url(#hBorder_${clipId})" filter="drop-shadow(0 0 6px #ff1a53)" />
                <!-- Image Clipped inside Heart Frame -->
                <image href="${imgSrc}" x="5" y="5" width="90" height="90" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clipId})" />
            </svg>
        `;

        el.style.left = `${leftX}vw`;
        el.style.bottom = `-130px`;
        el.style.width = `${size}px`;
        el.style.height = `${size}px`;
        el.style.setProperty('--dur', `${dur}s`);
        el.style.setProperty('--drift-x', `${driftX}px`);
        el.style.setProperty('--travel-y', `${travelY}vh`);
        el.style.setProperty('--rot', `${rot}deg`);
        el.style.setProperty('--rot-end', `${rotEnd}deg`);

        container.appendChild(el);

        setTimeout(() => {
            if (el.parentNode) el.remove();
        }, dur * 1000 + 400);
    }

    function startFloatingHeartPhotos() {
        for (let i = 0; i < 3; i++) {
            setTimeout(() => spawnFloatingHeartPhoto(), i * 450);
        }

        floatingHeartPhotoInterval = setInterval(() => {
            spawnFloatingHeartPhoto();
        }, 1600);
    }

    let photoCarouselInterval = null;

    function startPhotoCarousel() {
        const photoCarouselContainer = document.getElementById('photoCarouselContainer');
        if (photoCarouselContainer) {
            photoCarouselContainer.classList.add('visible');
        }

        const slides = document.querySelectorAll('.photo-slide');
        if (!slides || slides.length === 0) return;

        let currentIndex = 0;

        photoCarouselInterval = setInterval(() => {
            const currentSlide = slides[currentIndex];
            currentSlide.classList.remove('active');
            currentSlide.classList.add('exit-top');

            setTimeout(() => {
                currentSlide.classList.remove('exit-top');
            }, 850);

            currentIndex = (currentIndex + 1) % slides.length;
            const nextSlide = slides[currentIndex];
            nextSlide.classList.add('active');
        }, 3600);
    }

    async function startAnimationSequence() {
        startPhotoCarousel();
        await growStem();
        await delay(100);
        bloom();
        startFloatingHeartPhotos();

        setTimeout(() => startFallingPetals(), 3400);

        setTimeout(() => {
            endText.classList.add('visible');
        }, 4600);
    }

    function delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    startButton.addEventListener('click', () => {
        triggerOverlay.classList.add('fade-out');

        setTimeout(() => {
            startAnimationSequence();
        }, 800);
    });
    initializeAllRoses();

    setTimeout(() => {
        startCardLoader();
    }, 400);

});