
document.addEventListener('DOMContentLoaded', async () => {

    // --- 1. Load published content from Firebase ---
    let remotePortfolioConfig = null;

    try {
        remotePortfolioConfig = await FB.loadConfig();
    } catch (error) {
        console.info('Using bundled portfolio data (Firebase unavailable).', error);
    }

    // --- Portfolio State ---
    let activeProjects = [];

    const defaultProjects =
        remotePortfolioConfig && Array.isArray(remotePortfolioConfig.projects)
            ? remotePortfolioConfig.projects
            : (typeof projectData !== 'undefined' ? projectData : []);

    // --- Load customizer variables ---
    let profileName =
        remotePortfolioConfig?.profileName ||
        FB.memStore.getItem('muneeb_profile_name') ||
        'Muhammad Muneeb';

    let profileBio =
        remotePortfolioConfig?.profileBio ||
        FB.memStore.getItem('muneeb_profile_bio') ||
        "A professional developer specializing in delivering high-performance Apps, interactive Web Experiences, and algorithmic Trading Bots. Let's turn your vision into reality.";

    let profileTitles =
        Array.isArray(remotePortfolioConfig?.profileTitles)
            ? remotePortfolioConfig.profileTitles
            : (
                FB.memStore.getItem('muneeb_profile_titles')
                    ? JSON.parse(FB.memStore.getItem('muneeb_profile_titles'))
                    : ['Web Applications', 'Mobile Apps', 'Trading Bots', 'Console Based']
            );

    // Firebase images have priority over local storage
    let profilePic =
        remotePortfolioConfig?.profilePic ||
        FB.memStore.getItem('muneeb_profile_pic') ||
        '';

    let aboutPic =
        remotePortfolioConfig?.aboutPic ||
        FB.memStore.getItem('muneeb_about_pic') ||
        '';

    // Support both new uniPics array and older uniPic field
    let uniPics = [
        remotePortfolioConfig?.uniPics?.[0] ||
        remotePortfolioConfig?.uniPic ||
        FB.memStore.getItem('muneeb_uni_pic') ||
        '',

        remotePortfolioConfig?.uniPics?.[1] || ''
    ];

    // Keep old variable for compatibility with existing customizer
    let uniPic = uniPics[0];

    // --- Apply Firebase theme ---
    function applyPortfolioTheme(theme = {}) {
        const root = document.documentElement;

        if (theme.accent) {
            root.style.setProperty('--accent', theme.accent);
            root.style.setProperty('--accent-hover', theme.accent);

            root.style.setProperty(
                '--accent-gradient',
                `linear-gradient(135deg, ${theme.accent} 0%, #00d9f5 100%)`
            );

            root.style.setProperty(
                '--card-glow',
                `${theme.accent}1a`
            );
        }

        if (theme.background) {
            root.style.setProperty('--bg-main', theme.background);
            root.style.setProperty('--bg', theme.background);
        }
    }

    // --- Merge projects ---
    try {
        const storedProjects = JSON.parse(
            FB.memStore.getItem('muneeb_projects') || '[]'
        );

        activeProjects = Array.isArray(defaultProjects)
            ? [...defaultProjects]
            : [];

        if (!remotePortfolioConfig && Array.isArray(storedProjects)) {
            storedProjects.forEach(saved => {
                if (!saved || !saved.title) return;

                const sameTitle = activeProjects.findIndex(p =>
                    (p.title || '').trim().toLowerCase() ===
                    saved.title.trim().toLowerCase()
                );

                if (sameTitle >= 0) {
                    activeProjects[sameTitle] = {
                        ...activeProjects[sameTitle],
                        ...saved
                    };
                } else {
                    const idTaken = activeProjects.some(
                        p => String(p.id) === String(saved.id)
                    );

                    if (
                        idTaken ||
                        saved.id === undefined ||
                        saved.id === null
                    ) {
                        const nextId =
                            activeProjects.reduce(
                                (max, p) => Math.max(max, Number(p.id) || 0),
                                0
                            ) + 1;

                        activeProjects.push({
                            ...saved,
                            id: nextId
                        });
                    } else {
                        activeProjects.push(saved);
                    }
                }
            });
        }

        FB.memStore.setItem(
            'muneeb_projects',
            JSON.stringify(activeProjects)
        );

    } catch (error) {
        console.error(
            'Project storage could not be read; loading bundled projects.',
            error
        );

        activeProjects = Array.isArray(defaultProjects)
            ? [...defaultProjects]
            : [];
    }

    // --- Sync static DOM elements ---
    const domName = document.querySelector('.name-title');
    const domBio = document.querySelector('.hero-desc');

    const domProfileImg =
        document.getElementById('profile-img') ||
        document.querySelector('.profile-img-container img');

    const universityImages =
        document.querySelectorAll('.uni-image-grid img');

    const domUniImg =
        document.getElementById('university-img') ||
        universityImages[0];

    const domUniImg2 =
        document.getElementById('university-img-2') ||
        universityImages[1];

    const domAboutImg =
        document.getElementById('about-img') ||
        document.querySelector('.about-image img') ||
        document.querySelector('.about-img');

    if (domName) domName.textContent = profileName;
    if (domBio) domBio.textContent = profileBio;

    // --- Apply Firebase images to homepage ---
    if (domProfileImg && profilePic) {
        domProfileImg.src = profilePic;
    }

    if (domAboutImg && aboutPic) {
        domAboutImg.src = aboutPic;
    }

    if (domUniImg && uniPics[0]) {
        domUniImg.src = uniPics[0];
    }

    if (domUniImg2 && uniPics[1]) {
        domUniImg2.src = uniPics[1];
    }

    // --- Education and Theme from Firebase ---
    if (remotePortfolioConfig) {
        const edu = remotePortfolioConfig.education || {};

        const setText = (id, value) => {
            const el = document.getElementById(id);

            if (el && value !== undefined && value !== null) {
                el.textContent = value;
            }
        };

        setText('education-uni-name', edu.universityName);
        setText('education-sem-completed', edu.semestersCompleted);
        setText('education-sem-current', edu.currentSemester);
        setText('education-cgpa', edu.cgpa);
        setText('education-desc-text', edu.description);

        applyPortfolioTheme(remotePortfolioConfig.theme || {});
    }

    // --- Customizer inputs ---
    const inputName = document.getElementById('cust-name');
    const inputBio = document.getElementById('cust-bio');
    const inputTitles = document.getElementById('cust-titles');

    if (inputName) inputName.value = profileName;
    if (inputBio) inputBio.value = profileBio;

    if (inputTitles) {
        inputTitles.value = profileTitles.join(', ');
    }

    // --- 2. Cursor Animation ---
    const cursor = document.querySelector('.cursor-blob');

    if (cursor) {
        document.addEventListener('mousemove', e => {
            cursor.style.left = e.clientX + 'px';
            cursor.style.top = e.clientY + 'px';
        });
    }

    // --- 3. Navbar Scroll Active State ---
    const nav = document.querySelector('.glass-nav');

    window.addEventListener('scroll', () => {
        if (nav) {
            nav.classList.toggle('scrolled', window.scrollY > 50);
        }

        const sections = document.querySelectorAll('section');
        const navLinks = document.querySelectorAll('.nav-links a');

        let currentSec = 'home';

        sections.forEach(sec => {
            const secTop = sec.offsetTop - 180;

            if (window.scrollY >= secTop) {
                currentSec = sec.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');

            if (link.getAttribute('href') === `#${currentSec}`) {
                link.classList.add('active');
            }
        });
    });

    // --- 4. Typewriter Effect ---
    let currWordIndex = 0;
    let currCharIndex = 0;
    let isDeleting = false;

    const typewriterElement = document.getElementById('typewriter');

    function typeEffect() {
        if (!typewriterElement) return;

        if (!Array.isArray(profileTitles) || profileTitles.length === 0) {
            profileTitles = ['Web Applications'];
        }

        const currentWord =
            profileTitles[currWordIndex] || 'Applications';

        if (isDeleting) {
            typewriterElement.textContent =
                currentWord.substring(0, currCharIndex - 1);

            currCharIndex--;
        } else {
            typewriterElement.textContent =
                currentWord.substring(0, currCharIndex + 1);

            currCharIndex++;
        }

        let typeSpeed = isDeleting ? 50 : 100;

        if (!isDeleting && currCharIndex === currentWord.length) {
            typeSpeed = 2000;
            isDeleting = true;

        } else if (isDeleting && currCharIndex === 0) {
            isDeleting = false;
            currWordIndex = (currWordIndex + 1) % profileTitles.length;
            typeSpeed = 500;
        }

        setTimeout(typeEffect, typeSpeed);
    }

    if (typewriterElement) typeEffect();

    // --- 5. Render Projects ---
    const projectContainer = document.getElementById('project-container');
    const filterWrap = document.querySelector('.projects-filter');

    let currentProjectFilter = 'all';

    function buildProjectFilters() {
        if (!filterWrap) return;

        const categories = [
            ...new Set(activeProjects.map(p => p.category || 'other'))
        ];

        const labels = {
            web: 'Web',
            app: 'Apps',
            bot: 'Trading Bots',
            console: 'Console',
            other: 'Other'
        };

        filterWrap.innerHTML =
            `<button class="filter-btn ${currentProjectFilter === 'all' ? 'active' : ''}" data-filter="all">All Projects <span>${activeProjects.length}</span></button>` +
            categories.map(cat =>
                `<button class="filter-btn ${currentProjectFilter === cat ? 'active' : ''}" data-filter="${cat}">${labels[cat] || cat} <span>${activeProjects.filter(p => (p.category || 'other') === cat).length}</span></button>`
            ).join('');

        filterWrap.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                currentProjectFilter = btn.getAttribute('data-filter');
                buildProjectFilters();
                renderProjects(currentProjectFilter);
            });
        });
    }

    function hasValidLiveUrl(value) {
        if (typeof value !== 'string' || !value.trim()) return false;

        try {
            const parsed = new URL(value.trim());

            return (
                parsed.protocol === 'https:' ||
                parsed.protocol === 'http:'
            );
        } catch (_) {
            return false;
        }
    }

    function createProjectCard(project, index = 0) {
        const coverPic =
            project.images && project.images.length > 0
                ? project.images[0]
                : 'https://via.placeholder.com/600x400';

        const sliderDots =
            project.images && project.images.length > 1
                ? `<div class="card-slider-dots">${project.images.map((img, i) =>
                    `<span class="card-slider-dot ${i === 0 ? 'active' : ''}"></span>`
                ).join('')}</div>`
                : '';

        const liveDemoLink = hasValidLiveUrl(project.liveUrl)
            ? `<a class="project-live-link" href="${project.liveUrl.trim()}" target="_blank" rel="noopener noreferrer"><i class="fas fa-up-right-from-square"></i> Live Demo</a>`
            : '';

        const sliderArrows =
            project.images && project.images.length > 1
                ? `<button class="card-slider-arrow left" onclick="event.stopPropagation(); window.navigateCardSlide(${project.id}, -1)"><i class="fas fa-chevron-left"></i></button>
                   <button class="card-slider-arrow right" onclick="event.stopPropagation(); window.navigateCardSlide(${project.id}, 1)"><i class="fas fa-chevron-right"></i></button>`
                : '';

        return `
            <div class="project-card" data-id="${project.id}" data-category="${project.category}" onclick="window.openProjectDetails(${project.id})">
                <div class="project-card-topline">
                    <span class="project-number">${String(index + 1).padStart(2, '0')}</span>
                    <span class="project-open-label">VIEW PROJECT <i class="fas fa-arrow-up-right-from-square"></i></span>
                </div>

                <div class="project-img-wrapper" id="card-wrapper-${project.id}">
                    <img src="${coverPic}" alt="${project.title}" class="project-img" data-index="0"
                         onerror="this.onerror=null; this.src='https://via.placeholder.com/600x400/131b2f/00f5a0?text='+encodeURIComponent('${project.title}');">
                    ${sliderArrows}
                    ${sliderDots}
                </div>

                <div class="project-card-content">
                    <span class="project-category">
                        ${project.category === 'web' ? 'Web Development' :
                          project.category === 'app' ? 'App Development' :
                          project.category === 'bot' ? 'Trading Bot' :
                          project.category === 'console' ? 'Console Based' :
                          project.category}
                    </span>

                    <h3 class="project-title">${project.title}</h3>

                    <p class="project-desc">
                        ${(project.description || '').length > 115
                            ? project.description.substring(0, 112) + '...'
                            : (project.description || '')}
                    </p>

                    <div class="project-links" onclick="event.stopPropagation();">
                        <a href="${project.githubUrl || '#'}" target="_blank" rel="noopener noreferrer">
                            <i class="fab fa-github"></i> View Source
                            <i class="fas fa-arrow-right"></i>
                        </a>

                        ${liveDemoLink}

                        <span class="project-link-hint">Explore details</span>
                    </div>
                </div>
            </div>
        `;
    }

    // --- Project Card Slider ---
    window.navigateCardSlide = (projectId, direction) => {
        const proj = activeProjects.find(p => p.id === projectId);

        if (!proj || !proj.images || proj.images.length <= 1) return;

        const cardImg = document.querySelector(
            `.project-card[data-id="${projectId}"] .project-img`
        );

        if (!cardImg) return;

        let currentIndex = parseInt(
            cardImg.getAttribute('data-index') || '0'
        );

        let nextIndex =
            (currentIndex + direction + proj.images.length) %
            proj.images.length;

        cardImg.src = proj.images[nextIndex];
        cardImg.setAttribute('data-index', nextIndex);

        const dots = document.querySelectorAll(
            `.project-card[data-id="${projectId}"] .card-slider-dot`
        );

        dots.forEach((dot, idx) => {
            dot.classList.toggle('active', idx === nextIndex);
        });
    };

    // --- Project Orbit ---
    function renderProjectOrbit() {
        const orbit = document.getElementById('project-orbit');

        if (!orbit) return;

        const items = activeProjects
            .filter(p => p && p.title)
            .slice(0, 10);

        orbit.innerHTML = '';

        orbit.style.setProperty(
            '--orbit-count',
            Math.max(items.length, 1)
        );

        items.forEach((project, index) => {
            const image =
                project.images && project.images.length
                    ? project.images[0]
                    : '';

            const card = document.createElement('button');

            card.type = 'button';
            card.className = 'orbit-project-card';

            card.style.setProperty(
                '--orbit-angle',
                `${(360 / items.length) * index}deg`
            );

            card.setAttribute(
                'aria-label',
                `View ${project.title}`
            );

            card.innerHTML =
                `<span class="orbit-card-image">${image
                    ? `<img src="${image}" alt="" loading="lazy">`
                    : '<i class="fas fa-code"></i>'}</span>
                <span class="orbit-card-info">
                    <small>${(project.category || 'PROJECT').toString().toUpperCase()}</small>
                    <strong>${project.title}</strong>
                    <em>Explore project <i class="fas fa-arrow-up-right-from-square"></i></em>
                </span>`;

            card.addEventListener('click', () => {
                if (typeof window.openProjectDetails === 'function') {
                    window.openProjectDetails(project.id);
                }
            });

            orbit.appendChild(card);
        });

        orbit.classList.toggle('orbit-static', items.length < 2);
    }

    function renderProjects(filter = 'all') {
        renderProjectOrbit();

        if (!projectContainer) return;

        projectContainer.innerHTML = '';

        const filtered = activeProjects.filter(
            p => filter === 'all' || p.category === filter
        );

        if (filtered.length === 0) {
            projectContainer.innerHTML =
                '<p style="color:var(--text-muted); grid-column:1/-1; text-align:center; padding:40px 0;">No projects found. Use the Customizer Panel to add your first project.</p>';

            return;
        }

        filtered.forEach((project, index) => {
            projectContainer.innerHTML +=
                createProjectCard(project, index);
        });

        if (typeof VanillaTilt !== 'undefined') {
            VanillaTilt.init(
                document.querySelectorAll('.project-card'),
                {
                    max: 8,
                    speed: 400,
                    glare: true,
                    'max-glare': 0.15,
                    scale: 1.01
                }
            );
        }
    }

    buildProjectFilters();
    renderProjects();

    // --- 6. Customizer Panel ---
    const panel = document.getElementById('customizer-panel');
    const gearBtn = document.getElementById('customizer-trigger');
    const closeBtn = document.getElementById('customizer-close');

    if (gearBtn && panel) {
        gearBtn.addEventListener('click', () => {
            panel.classList.toggle('open');
        });
    }

    if (closeBtn && panel) {
        closeBtn.addEventListener('click', () => {
            panel.classList.remove('open');
        });
    }

    // --- Toast Notification ---
    const toast = document.getElementById('custom-alert');
    const toastMsg = document.getElementById('custom-alert-msg');

    function showToast(message) {
        if (!toast || !toastMsg) return;

        toastMsg.textContent = message;
        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
        }, 3500);
    }

    // --- Profile Customization ---
    if (inputName) {
        inputName.addEventListener('input', e => {
            if (domName) domName.textContent = e.target.value;

            FB.memStore.setItem(
                'muneeb_profile_name',
                e.target.value
            );
        });
    }

    if (inputBio) {
        inputBio.addEventListener('input', e => {
            if (domBio) domBio.textContent = e.target.value;

            FB.memStore.setItem(
                'muneeb_profile_bio',
                e.target.value
            );
        });
    }

    if (inputTitles) {
        inputTitles.addEventListener('change', e => {
            const arr = e.target.value
                .split(',')
                .map(s => s.trim())
                .filter(s => s.length > 0);

            if (arr.length > 0) {
                profileTitles = arr;

                FB.memStore.setItem(
                    'muneeb_profile_titles',
                    JSON.stringify(arr)
                );

                currWordIndex = 0;
                currCharIndex = 0;
            }
        });
    }

    // --- Profile Image Upload ---
    const profileFileInput =
        document.getElementById('hero-profile-input');

    const profileFileCustInput =
        document.getElementById('cust-profile-pic');

    const profileImgTrigger =
        document.getElementById('hero-profile-trigger');

    if (profileImgTrigger && profileFileInput) {
        profileImgTrigger.addEventListener('click', () => {
            profileFileInput.click();
        });
    }

    function processProfilePicSelection(file) {
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            showToast('Please select a valid image.');
            return;
        }

        const reader = new FileReader();

        reader.onload = function (e) {
            const base64Url = e.target.result;

            profilePic = base64Url;

            if (domProfileImg) {
                domProfileImg.src = base64Url;
            }

            FB.memStore.setItem(
                'muneeb_profile_pic',
                base64Url
            );

            showToast('Profile image updated. Saving to Firebase...');
        };

        reader.readAsDataURL(file);
    }

    if (profileFileInput) {
        profileFileInput.addEventListener('change', e => {
            processProfilePicSelection(e.target.files[0]);
        });
    }

    if (profileFileCustInput) {
        profileFileCustInput.addEventListener('change', e => {
            processProfilePicSelection(e.target.files[0]);
        });
    }

    // --- University Image Upload ---
    const uniFileInput =
        document.getElementById('university-img-input');

    const uniImgTrigger =
        document.getElementById('university-img-trigger');

    if (uniImgTrigger && uniFileInput) {
        uniImgTrigger.addEventListener('click', () => {
            uniFileInput.click();
        });
    }

    if (uniFileInput) {
        uniFileInput.addEventListener('change', e => {
            const file = e.target.files[0];

            if (!file) return;

            if (!file.type.startsWith('image/')) {
                showToast('Please select a valid image.');
                return;
            }

            const reader = new FileReader();

            reader.onload = function (evt) {
                const base64Url = evt.target.result;

                uniPic = base64Url;
                uniPics[0] = base64Url;

                if (domUniImg) {
                    domUniImg.src = base64Url;
                }

                FB.memStore.setItem(
                    'muneeb_uni_pic',
                    base64Url
                );

                showToast('University image updated. Saving to Firebase...');
            };

            reader.readAsDataURL(file);
        });
    }

    // --- About Image Upload ---
    const aboutFileInput =
        document.getElementById('about-img-input');

    const aboutImgTrigger =
        document.getElementById('about-img-trigger');

    if (aboutImgTrigger && aboutFileInput) {
        aboutImgTrigger.addEventListener('click', () => {
            aboutFileInput.click();
        });
    }

    if (aboutFileInput) {
        aboutFileInput.addEventListener('change', e => {
            const file = e.target.files[0];

            if (!file) return;

            if (!file.type.startsWith('image/')) {
                showToast('Please select a valid image.');
                return;
            }

            const reader = new FileReader();

            reader.onload = function (evt) {
                const base64Url = evt.target.result;

                aboutPic = base64Url;

                if (domAboutImg) {
                    domAboutImg.src = base64Url;
                }

                FB.memStore.setItem(
                    'muneeb_about_pic',
                    base64Url
                );

                showToast('About image updated. Saving to Firebase...');
            };

            reader.readAsDataURL(file);
        });
    }

    // --- 7. Project Modal ---
    const modal = document.getElementById('project-modal');
    const modalClose = document.getElementById('modal-close');
    const modalSlidesContainer =
        document.getElementById('modal-slides-container');

    const modalDots =
        document.getElementById('modal-slider-dots');

    const modalTag =
        document.getElementById('modal-project-tag');

    const modalTitle =
        document.getElementById('modal-project-title');

    const modalDesc =
        document.getElementById('modal-project-desc');

    const modalLinkDemo =
        document.getElementById('modal-link-demo');

    const modalLinkCode =
        document.getElementById('modal-link-code');

    const modalBtnEdit =
        document.getElementById('modal-btn-edit');

    const modalBtnDelete =
        document.getElementById('modal-btn-delete');

    const modalArrowLeft =
        document.getElementById('modal-arrow-left');

    const modalArrowRight =
        document.getElementById('modal-arrow-right');

    let modalActiveProjectIndex = 0;

    window.openProjectDetails = projectId => {
        const proj = activeProjects.find(p => p.id === projectId);

        if (
            !proj ||
            !modal ||
            !modalTag ||
            !modalTitle ||
            !modalDesc ||
            !modalSlidesContainer ||
            !modalDots ||
            !modalLinkCode
        ) {
            return;
        }

        modalActiveProjectIndex = projectId;

        modalTag.textContent =
            proj.category === 'bot' ? 'Trading Bot' :
            proj.category === 'app' ? 'App Development' :
            proj.category === 'console' ? 'Console Based' :
            'Web Development';

        modalTitle.textContent = proj.title;
        modalDesc.textContent = proj.description;

        modalLinkCode.href = proj.githubUrl || '#';

        if (modalLinkDemo) {
            if (hasValidLiveUrl(proj.liveUrl)) {
                modalLinkDemo.href = proj.liveUrl.trim();
                modalLinkDemo.style.display = 'inline-flex';
            } else {
                modalLinkDemo.removeAttribute('href');
                modalLinkDemo.style.display = 'none';
            }
        }

        const imagesList =
            proj.images && proj.images.length > 0
                ? proj.images
                : ['https://via.placeholder.com/600x400'];

        modalSlidesContainer.innerHTML =
            imagesList.map((img, i) =>
                `<img src="${img}" alt="${proj.title}" class="modal-slide ${i === 0 ? 'active' : ''}" data-idx="${i}"
                 onerror="this.onerror=null; this.src='https://via.placeholder.com/800x400/131b2f/00f5a0?text=Project+Slide';">`
            ).join('');

        if (imagesList.length > 1) {
            modalDots.innerHTML =
                imagesList.map((img, i) =>
                    `<span class="card-slider-dot ${i === 0 ? 'active' : ''}" data-idx="${i}"></span>`
                ).join('');

            if (modalArrowLeft) modalArrowLeft.style.display = 'flex';
            if (modalArrowRight) modalArrowRight.style.display = 'flex';

        } else {
            modalDots.innerHTML = '';

            if (modalArrowLeft) modalArrowLeft.style.display = 'none';
            if (modalArrowRight) modalArrowRight.style.display = 'none';
        }

        modal.classList.add('open');
    };

    const advanceModalSlide = step => {
        const proj = activeProjects.find(
            p => p.id === modalActiveProjectIndex
        );

        if (!proj || !proj.images || proj.images.length <= 1) return;

        const slides =
            modalSlidesContainer.querySelectorAll('.modal-slide');

        let currentActive = 0;

        slides.forEach((slide, i) => {
            if (slide.classList.contains('active')) {
                currentActive = i;
                slide.classList.remove('active');
            }
        });

        const nextIdx =
            (currentActive + step + proj.images.length) %
            proj.images.length;

        if (slides[nextIdx]) {
            slides[nextIdx].classList.add('active');
        }

        const dots =
            modalDots.querySelectorAll('.card-slider-dot');

        dots.forEach((dot, idx) => {
            dot.classList.toggle('active', idx === nextIdx);
        });
    };

    if (modalArrowLeft) {
        modalArrowLeft.addEventListener('click', () => {
            advanceModalSlide(-1);
        });
    }

    if (modalArrowRight) {
        modalArrowRight.addEventListener('click', () => {
            advanceModalSlide(1);
        });
    }

    if (modalClose) {
        modalClose.addEventListener('click', () => {
            if (modal) modal.classList.remove('open');
        });
    }

    if (modal) {
        modal.addEventListener('click', e => {
            if (e.target === modal) {
                modal.classList.remove('open');
            }
        });
    }

    const modalSlider =
        document.getElementById('modal-slides-container');

    if (modalSlider) {
        modalSlider.onclick = e => {
            const rect = modalSlider.getBoundingClientRect();
            const clickX = e.clientX - rect.left;

            if (clickX < rect.width / 2) {
                advanceModalSlide(-1);
            } else {
                advanceModalSlide(1);
            }
        };
    }

    // --- Edit Project ---
    if (modalBtnEdit) {
        modalBtnEdit.addEventListener('click', () => {
            const proj = activeProjects.find(
                p => p.id === modalActiveProjectIndex
            );

            if (!proj) return;

            document.getElementById('project-form-title').textContent =
                'Edit Project Settings';

            document.getElementById('cust-proj-id').value = proj.id;
            document.getElementById('cust-proj-title').value = proj.title;
            document.getElementById('cust-proj-cat').value = proj.category;
            document.getElementById('cust-proj-desc').value = proj.description;

            document.getElementById('cust-proj-images').value =
                (proj.images || []).join('\n');

            document.getElementById('cust-proj-live').value =
                proj.liveUrl || '';

            document.getElementById('cust-proj-code').value =
                proj.githubUrl || '';

            document.getElementById('btn-reset-project-form').style.display =
                'block';

            modal.classList.remove('open');
            panel.classList.add('open');

            document.getElementById('cust-proj-title').focus();
        });
    }

    // --- Delete Project ---
    if (modalBtnDelete) {
        modalBtnDelete.addEventListener('click', () => {
            if (confirm('Are you sure you want to delete this project?')) {
                activeProjects = activeProjects.filter(
                    p => p.id !== modalActiveProjectIndex
                );

                FB.memStore.setItem(
                    'muneeb_projects',
                    JSON.stringify(activeProjects)
                );

                modal.classList.remove('open');

                buildProjectFilters();
                renderProjects(currentProjectFilter);

                showToast('Project deleted successfully.');
            }
        });
    }

    // --- 8. Customizer Project Management ---
    const btnSaveProject =
        document.getElementById('btn-save-project');

    const uploadProjPicInput =
        document.getElementById('cust-proj-pic-upload');

    const btnResetProjectForm =
        document.getElementById('btn-reset-project-form');

    let newlyUploadedProjectImageBase64 = '';

    if (uploadProjPicInput) {
        uploadProjPicInput.addEventListener('change', e => {
            const file = e.target.files[0];

            if (!file) return;

            const reader = new FileReader();

            reader.onload = function (evt) {
                newlyUploadedProjectImageBase64 = evt.target.result;

                const imagesTextarea =
                    document.getElementById('cust-proj-images');

                if (imagesTextarea) {
                    if (imagesTextarea.value.trim().length > 0) {
                        imagesTextarea.value +=
                            '\n' + newlyUploadedProjectImageBase64;
                    } else {
                        imagesTextarea.value =
                            newlyUploadedProjectImageBase64;
                    }
                }

                showToast('Picture loaded! Save project to commit files.');
            };

            reader.readAsDataURL(file);
        });
    }

    function resetProjectForm() {
        document.getElementById('project-form-title').textContent =
            'Add New Project';

        document.getElementById('cust-proj-id').value = '';
        document.getElementById('cust-proj-title').value = '';
        document.getElementById('cust-proj-cat').value = 'web';
        document.getElementById('cust-proj-desc').value = '';
        document.getElementById('cust-proj-images').value = '';
        document.getElementById('cust-proj-live').value = '';
        document.getElementById('cust-proj-code').value = '';

        newlyUploadedProjectImageBase64 = '';

        if (uploadProjPicInput) {
            uploadProjPicInput.value = '';
        }

        if (btnResetProjectForm) {
            btnResetProjectForm.style.display = 'none';
        }
    }

    if (btnResetProjectForm) {
        btnResetProjectForm.addEventListener('click', resetProjectForm);
    }

    if (btnSaveProject) {
        btnSaveProject.addEventListener('click', () => {
            const idVal =
                document.getElementById('cust-proj-id').value;

            const titleVal =
                document.getElementById('cust-proj-title').value.trim();

            const catVal =
                document.getElementById('cust-proj-cat').value;

            const descVal =
                document.getElementById('cust-proj-desc').value.trim();

            const rawImages =
                document.getElementById('cust-proj-images').value;

            const liveVal =
                document.getElementById('cust-proj-live').value.trim();

            const codeVal =
                document.getElementById('cust-proj-code').value.trim();

            if (!titleVal || !descVal) {
                alert(
                    'Please add a title and description before saving the project!'
                );
                return;
            }

            const imagePathsArr = rawImages
                .split('\n')
                .map(s => s.trim())
                .filter(s => s.length > 0);

            if (idVal) {
                const existingIdx = activeProjects.findIndex(
                    p => p.id === parseInt(idVal)
                );

                if (existingIdx !== -1) {
                    activeProjects[existingIdx].title = titleVal;
                    activeProjects[existingIdx].category = catVal;
                    activeProjects[existingIdx].description = descVal;

                    activeProjects[existingIdx].images =
                        imagePathsArr.length > 0
                            ? imagePathsArr
                            : ['https://via.placeholder.com/600x400'];

                    activeProjects[existingIdx].liveUrl = liveVal;
                    activeProjects[existingIdx].githubUrl = codeVal;

                    showToast('Project settings updated successfully!');
                }

            } else {
                const maxId = activeProjects.reduce(
                    (acc, curr) => curr.id > acc ? curr.id : acc,
                    0
                );

                const nextProj = {
                    id: maxId + 1,
                    title: titleVal,
                    category: catVal,
                    description: descVal,
                    images: imagePathsArr.length > 0
                        ? imagePathsArr
                        : ['https://via.placeholder.com/600x400'],
                    liveUrl: liveVal,
                    githubUrl: codeVal
                };

                activeProjects.push(nextProj);

                showToast('Added new project successfully!');
            }

            FB.memStore.setItem(
                'muneeb_projects',
                JSON.stringify(activeProjects)
            );

            resetProjectForm();
            buildProjectFilters();
            renderProjects(currentProjectFilter);
        });
    }

    // --- 9. Reset All Data & Export ---
    const btnResetAll =
        document.getElementById('btn-reset-all');

    const btnExportConfig =
        document.getElementById('btn-export-config');

    if (btnResetAll) {
        btnResetAll.addEventListener('click', () => {
            if (confirm(
                'Are you sure you want to restore all defaults? This will erase custom uploads and settings.'
            )) {
                FB.memStore.removeItem('muneeb_profile_name');
                FB.memStore.removeItem('muneeb_profile_bio');
                FB.memStore.removeItem('muneeb_profile_titles');
                FB.memStore.removeItem('muneeb_profile_pic');
                FB.memStore.removeItem('muneeb_uni_pic');
                FB.memStore.removeItem('muneeb_about_pic');
                FB.memStore.removeItem('muneeb_projects');

                showToast('Erasing persistent custom records...');

                setTimeout(() => {
                    window.location.reload();
                }, 800);
            }
        });
    }

    if (btnExportConfig) {
        btnExportConfig.addEventListener('click', () => {
            const exportData = activeProjects.map(p => {
                return {
                    id: p.id,
                    title: p.title,
                    description: p.description,
                    images: p.images.map(img =>
                        img.startsWith('data:')
                            ? 'assets/your-uploaded-image.png'
                            : img
                    ),
                    category: p.category,
                    liveUrl: p.liveUrl,
                    githubUrl: p.githubUrl
                };
            });

            const templateContent =
                `/**
 * Muhammad Muneeb - Portfolio Data Configuration (Exported)
 * Copy-paste this complete block into js/project_data.js
 */

const projectData = ${JSON.stringify(exportData, null, 4)};`;

            const textarea = document.createElement('textarea');

            textarea.value = templateContent;
            document.body.appendChild(textarea);
            textarea.select();

            try {
                document.execCommand('copy');

                alert(
                    'The JS configuration array has been copied to your clipboard successfully!\n\nYou can now open js/project_data.js and paste this directly to save your changes on disk.'
                );

            } catch (error) {
                console.error('Export failed:', error);

                alert(
                    'Configuration details exported. Check browser console logs (F12).'
                );

                console.log(templateContent);
            }

            document.body.removeChild(textarea);
        });
    }

    // --- 10. Tilt Animations ---
    if (typeof VanillaTilt !== 'undefined') {
        VanillaTilt.init(
            document.querySelectorAll(
                '.skill-card, .about-text, .profile-img-container, .contact-box'
            ),
            {
                max: 8,
                speed: 400,
                glare: true,
                'max-glare': 0.15,
                scale: 1.01
            }
        );
    }

    // --- Mobile Navigation ---
    const mobileMenuBtn =
        document.querySelector('.mobile-menu-btn');

    const navbar =
        document.querySelector('.navbar');

    if (mobileMenuBtn && navbar) {
        mobileMenuBtn.addEventListener('click', () => {
            const isOpen = navbar.classList.toggle('open');

            mobileMenuBtn.setAttribute(
                'aria-expanded',
                String(isOpen)
            );

            const icon = mobileMenuBtn.querySelector('i');

            if (icon) {
                icon.className = isOpen
                    ? 'fas fa-times'
                    : 'fas fa-bars';
            }
        });

        navbar.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navbar.classList.remove('open');

                mobileMenuBtn.setAttribute(
                    'aria-expanded',
                    'false'
                );

                const icon = mobileMenuBtn.querySelector('i');

                if (icon) {
                    icon.className = 'fas fa-bars';
                }
            });
        });
    }

});
