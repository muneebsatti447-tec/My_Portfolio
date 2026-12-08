
(() => {
    const $ = id => document.getElementById(id);

    const DEFAULT_CONFIG = {
        profileName: 'Muhammad Muneeb',

        profileBio: "A professional developer specializing in delivering high-performance Apps, interactive Web Experiences, and algorithmic Trading Bots. Let's turn your vision into reality.",

        profileTitles: [
            'Web Applications',
            'Mobile Apps',
            'Trading Bots',
            'Console Based'
        ],

        profilePic: '',

        uniPic: '',
        uniPics: ['', ''],

        aboutPic: '',

        education: {
            universityName: 'KICSIT',
            semestersCompleted: '6',
            currentSemester: '7th',
            cgpa: '3.27',
            description: 'Pursuing a Bachelor of Science in Computer Science (BS CS). Immersive academic programs focusing on advanced algorithm designs, database normalization models, software engineering methodologies, web development systems.'
        },

        theme: {
            accent: '#00f5a0',
            background: '#030712'
        },

        projects: [
            {
                id: 1,
                title: 'Restaurant App',
                description: 'An Android application for restaurant management. Users can register, log in, and browse the menu, while administrators can add, update, and delete menu items. The app uses Firebase for backend services.',
                images: [
                    'assets/R1.jpeg',
                    'assets/R2.jpeg',
                    'assets/R3.jpeg',
                    'assets/R4.jpeg',
                    'assets/R5.jpeg',
                    'assets/R6.jpeg'
                ],
                category: 'app',
                liveUrl: '',
                githubUrl: 'https://github.com/muneebsatti447-tec/Restaurant-App'
            },
            {
                id: 2,
                title: 'Hostel Management System',
                description: 'A C# and .NET console-based hostel management system. It includes student and staff records, room allocation, complaints, attendance, finance and reports, with JSON-based data storage and service classes for core operations.',
                images: ['assets/h2.jpg'],
                category: 'console',
                liveUrl: '',
                githubUrl: 'https://github.com/muneebsatti447-tec/Smart-Hostel-Management-System'
            },
            {
                id: 3,
                title: 'Pocket Option Bot',
                description: 'A desktop workflow automation project that coordinates Pocket Option with a trade manager, updates trade amounts, records win/loss outcomes, and applies a configurable daily stop-loss. Automated trading involves financial risk; this project is shared for educational purposes.',
                images: ['assets/p1.jpg'],
                category: 'bot',
                liveUrl: '',
                githubUrl: 'https://github.com/muneebsatti447-tec/Pocket_Option_bot/tree/main'
            }
        ]
    };

    const loginView = $('login-view');
    const dashboard = $('dashboard-view');

    let config = structuredClone(DEFAULT_CONFIG);

    let editingProjectId = null;
    let currentProjectImages = [];
    let selectedProjectImages = [];

    const MAX_IMAGES = 10;
    const MAX_FILE_SIZE = 3 * 1024 * 1024;

    // --------------------------------------------------
    // MESSAGES
    // --------------------------------------------------

    const setMessage = (el, text, kind = '') => {
        if (!el) return;

        el.textContent = text;
        el.className = `message ${kind}`.trim();
    };

    function showDashboard() {
        if (loginView) loginView.hidden = true;
        if (dashboard) dashboard.hidden = false;
    }

    function showLogin() {
        if (dashboard) dashboard.hidden = true;
        if (loginView) loginView.hidden = false;
    }

    // --------------------------------------------------
    // NORMALIZE CONFIG
    // --------------------------------------------------

    function normalizeConfig(data = {}) {

        const normalized = {
            ...structuredClone(DEFAULT_CONFIG),
            ...data,

            uniPics: Array.isArray(data.uniPics)
                ? [
                    data.uniPics[0] || data.uniPic || '',
                    data.uniPics[1] || ''
                ]
                : [
                    data.uniPic || '',
                    ''
                ],

            education: {
                ...DEFAULT_CONFIG.education,
                ...(data.education || {})
            },

            theme: {
                ...DEFAULT_CONFIG.theme,
                ...(data.theme || {})
            },

            projects: Array.isArray(data.projects)
                ? data.projects.map(project => ({
                    ...project,

                    images: Array.isArray(project.images)
                        ? project.images
                        : project.images
                            ? [project.images]
                            : []
                }))
                : structuredClone(DEFAULT_CONFIG.projects)
        };

        normalized.uniPic = normalized.uniPics[0] || '';

        return normalized;
    }

    // --------------------------------------------------
    // IMAGE COMPRESSION
    // --------------------------------------------------

    function compressImage(file, maxDimension = 1000, quality = 0.70) {

        return new Promise((resolve, reject) => {

            const reader = new FileReader();

            reader.onload = () => {

                const image = new Image();

                image.onload = () => {

                    if (file.type === 'image/gif') {

                        if (file.size > 300 * 1024) {
                            reject(new Error('GIF must be 300 KB or smaller.'));
                            return;
                        }

                        resolve(reader.result);
                        return;
                    }

                    const scale = Math.min(
                        1,
                        maxDimension / Math.max(image.width, image.height)
                    );

                    const canvas = document.createElement('canvas');

                    canvas.width = Math.max(
                        1,
                        Math.round(image.width * scale)
                    );

                    canvas.height = Math.max(
                        1,
                        Math.round(image.height * scale)
                    );

                    const ctx = canvas.getContext('2d');

                    if (!ctx) {
                        reject(new Error('Image processing is unavailable.'));
                        return;
                    }

                    ctx.drawImage(
                        image,
                        0,
                        0,
                        canvas.width,
                        canvas.height
                    );

                    try {

                        let output = canvas.toDataURL(
                            'image/webp',
                            quality
                        );

                        let currentQuality = quality;

                        while (
                            output.length > 450 * 1024 &&
                            currentQuality > 0.30
                        ) {

                            currentQuality -= 0.10;

                            output = canvas.toDataURL(
                                'image/webp',
                                currentQuality
                            );
                        }

                        if (output.length > 450 * 1024) {

                            const smallerCanvas = document.createElement('canvas');

                            const smallerScale = 0.65;

                            smallerCanvas.width = Math.max(
                                1,
                                Math.round(canvas.width * smallerScale)
                            );

                            smallerCanvas.height = Math.max(
                                1,
                                Math.round(canvas.height * smallerScale)
                            );

                            const smallerCtx = smallerCanvas.getContext('2d');

                            if (!smallerCtx) {
                                reject(new Error('Image processing is unavailable.'));
                                return;
                            }

                            smallerCtx.drawImage(
                                canvas,
                                0,
                                0,
                                smallerCanvas.width,
                                smallerCanvas.height
                            );

                            output = smallerCanvas.toDataURL(
                                'image/webp',
                                0.45
                            );
                        }

                        if (output.length > 450 * 1024) {
                            reject(new Error('Image is too large after compression.'));
                            return;
                        }

                        resolve(output);

                    } catch (error) {
                        reject(error);
                    }
                };

                image.onerror = () => {
                    reject(new Error(`Could not process ${file.name}`));
                };

                image.src = reader.result;
            };

            reader.onerror = () => {
                reject(new Error(`Could not read ${file.name}`));
            };

            reader.readAsDataURL(file);
        });
    }

    // --------------------------------------------------
    // GENERIC IMAGE UPLOADER
    // --------------------------------------------------

    function createUploader(key, options = {}) {

        const textInput = $(options.textInput);
        const fileInput = $(options.fileInput);
        const preview = $(options.preview);
        const currentText = $(options.currentText);

        if (!fileInput) return;

        fileInput.addEventListener('change', async () => {

            const file = fileInput.files?.[0];

            if (!file) return;

            if (!file.type.startsWith('image/')) {

                setMessage(
                    $('save-message'),
                    'Please select a valid image.',
                    'error'
                );

                fileInput.value = '';
                return;
            }

            if (file.size > MAX_FILE_SIZE) {

                setMessage(
                    $('save-message'),
                    'Image must be 3 MB or smaller before upload.',
                    'error'
                );

                fileInput.value = '';
                return;
            }

            try {

                setMessage(
                    $('save-message'),
                    `Processing ${options.label} image...`,
                    ''
                );

                const imageData = await compressImage(file, 900, 0.70);

                config[key] = imageData;

                if (preview) {
                    preview.src = imageData;
                    preview.hidden = false;
                }

                if (textInput) {
                    textInput.value = '';
                    textInput.placeholder =
                        'New image selected — click Save Changes';
                }

                if (currentText) {
                    currentText.textContent =
                        `${options.label} image selected. Click Save Changes to save it.`;
                }

                setMessage(
                    $('save-message'),
                    `${options.label} image ready. Click Save Changes.`,
                    'success'
                );

            } catch (error) {

                console.error(error);

                setMessage(
                    $('save-message'),
                    error.message || 'Could not process image.',
                    'error'
                );

            } finally {
                fileInput.value = '';
            }
        });
    }

    // --------------------------------------------------
    // UNIVERSITY IMAGE PREVIEWS
    // --------------------------------------------------

    function renderUniversityPreviews() {

        [1, 2].forEach(number => {

            const preview = $(`uniPicPreview${number}`);
            const status = $(`uniPicCurrent${number}`);

            const image = config.uniPics?.[number - 1] || '';

            if (preview) {

                preview.innerHTML = '';

                if (image) {

                    const img = document.createElement('img');

                    img.src = image;
                    img.alt = `University Image ${number} Preview`;
                    img.className = 'admin-upload-preview';

                    preview.appendChild(img);
                    preview.hidden = false;

                } else {

                    preview.hidden = true;
                }
            }

            if (status) {

                status.textContent = image
                    ? `University Image ${number} currently selected.`
                    : `No University Image ${number} uploaded yet.`;
            }
        });
    }

    // --------------------------------------------------
    // PROFILE AND UNIVERSITY UPLOADERS
    // --------------------------------------------------

    function createProfileUploadControls() {

        // Profile uploader
        const profileInput = $('profilePic');

        if (profileInput && !$('profilePicFile')) {

            const wrapper = document.createElement('div');

            wrapper.className = 'admin-image-upload';

            const fileInput = document.createElement('input');

            fileInput.type = 'file';
            fileInput.id = 'profilePicFile';
            fileInput.accept = 'image/png,image/jpeg,image/webp';

            const preview = document.createElement('img');

            preview.id = 'profilePicPreview';
            preview.alt = 'Profile image preview';
            preview.hidden = true;
            preview.className = 'admin-upload-preview';

            const status = document.createElement('span');

            status.id = 'profilePicCurrent';
            status.className = 'field-help';

            wrapper.append(fileInput, preview, status);

            profileInput.insertAdjacentElement(
                'afterend',
                wrapper
            );

            createUploader('profilePic', {
                textInput: 'profilePic',
                fileInput: 'profilePicFile',
                preview: 'profilePicPreview',
                currentText: 'profilePicCurrent',
                label: 'Profile'
            });
        }

        // Two independent university image uploaders
        [1, 2].forEach(number => {

            const fileInput = $(`uniPicFile${number}`);

            if (!fileInput) {
                console.warn(`University image input ${number} not found.`);
                return;
            }

            fileInput.addEventListener('change', async () => {

                const file = fileInput.files?.[0];

                if (!file) return;

                if (!file.type.startsWith('image/')) {

                    setMessage(
                        $('save-message'),
                        'Please select a valid university image.',
                        'error'
                    );

                    fileInput.value = '';
                    return;
                }

                if (file.size > MAX_FILE_SIZE) {

                    setMessage(
                        $('save-message'),
                        'University image must be 3 MB or smaller.',
                        'error'
                    );

                    fileInput.value = '';
                    return;
                }

                try {

                    setMessage(
                        $('save-message'),
                        `Processing University Image ${number}...`,
                        ''
                    );

                    const imageData = await compressImage(
                        file,
                        900,
                        0.65
                    );

                    if (!Array.isArray(config.uniPics)) {
                        config.uniPics = [
                            config.uniPic || '',
                            ''
                        ];
                    }

                    // Update only the selected image.
                    config.uniPics[number - 1] = imageData;

                    // Keep old property compatible.
                    config.uniPic = config.uniPics[0] || '';

                    renderUniversityPreviews();

                    setMessage(
                        $('save-message'),
                        `University Image ${number} ready. Click Save Changes.`,
                        'success'
                    );

                } catch (error) {

                    console.error(error);

                    setMessage(
                        $('save-message'),
                        error.message || 'University image upload failed.',
                        'error'
                    );

                } finally {
                    fileInput.value = '';
                }
            });
        });

        renderUniversityPreviews();
    }

    // --------------------------------------------------
    // ABOUT IMAGE UPLOADER
    // --------------------------------------------------

    function setupAboutUploader() {

        createUploader('aboutPic', {
            fileInput: 'aboutPicFile',
            preview: 'aboutPicPreview',
            currentText: 'aboutPicCurrent',
            label: 'About'
        });
    }

    // --------------------------------------------------
    // IMAGE PREVIEWS
    // --------------------------------------------------

    function updateImagePreviews() {

        const imageSettings = [
            {
                key: 'profilePic',
                preview: 'profilePicPreview',
                status: 'profilePicCurrent',
                label: 'Profile'
            },
            {
                key: 'aboutPic',
                preview: 'aboutPicPreview',
                status: 'aboutPicCurrent',
                label: 'About'
            }
        ];

        imageSettings.forEach(item => {

            const image = $(item.preview);
            const status = $(item.status);

            const value = config[item.key] || '';

            if (image) {

                if (value) {
                    image.src = value;
                    image.hidden = false;
                } else {
                    image.removeAttribute('src');
                    image.hidden = true;
                }
            }

            if (status) {

                status.textContent = value
                    ? `${item.label} image currently selected.`
                    : `No ${item.label.toLowerCase()} image uploaded yet.`;
            }
        });

        renderUniversityPreviews();
    }

    // --------------------------------------------------
    // FIREBASE SAVE
    // --------------------------------------------------

    async function saveProjectsToFile() {

        try {

            setMessage(
                $('save-message'),
                'Saving to Firebase...',
                ''
            );

            await FB.saveConfig(config);

            return true;

        } catch (error) {

            console.error('Firebase save error:', error);

            setMessage(
                $('save-message'),
                error.message || 'Could not save to Firebase.',
                'error'
            );

            return false;
        }
    }

    // --------------------------------------------------
    // FILL SETTINGS FORM
    // --------------------------------------------------

    function fillForm(data) {

        config = normalizeConfig(data);

        $('profileName').value = config.profileName || '';

        $('profileBio').value = config.profileBio || '';

        $('profileTitles').value =
            (config.profileTitles || []).join(', ');

        $('profilePic').value =
            config.profilePic?.startsWith('data:')
                ? ''
                : config.profilePic || '';

        $('profilePic').placeholder =
            config.profilePic?.startsWith('data:')
                ? 'Image uploaded to Firebase'
                : 'assets/profile.jpg';

        // University images
        config.uniPics = [
            config.uniPics?.[0] || config.uniPic || '',
            config.uniPics?.[1] || ''
        ];

        config.uniPic = config.uniPics[0] || '';

        const edu = config.education;

        $('universityName').value = edu.universityName || '';

        $('semestersCompleted').value =
            edu.semestersCompleted || '';

        $('currentSemester').value =
            edu.currentSemester || '';

        $('cgpa').value = edu.cgpa || '';

        $('educationDescription').value =
            edu.description || '';

        $('accentColor').value =
            config.theme.accent || '#00f5a0';

        $('backgroundColor').value =
            config.theme.background || '#030712';

        updateImagePreviews();

        renderProjects();
    }

    async function loadConfig() {

        try {

            const remote = await FB.loadConfig();

            config = remote
                ? normalizeConfig(remote)
                : structuredClone(DEFAULT_CONFIG);

        } catch (error) {

            console.error('Config loading error:', error);

            config = structuredClone(DEFAULT_CONFIG);

            setMessage(
                $('save-message'),
                'Firebase se data load nahi hua. Default data dikh raha hai.',
                'error'
            );
        }

        fillForm(config);
    }

   
    // --------------------------------------------------
    // LOGIN
    // --------------------------------------------------

    $('login-form').addEventListener('submit', async e => {

        e.preventDefault();

        const email = $('username').value.trim();
        const password = $('password').value;

        try {

            await firebase.auth().setPersistence(
                firebase.auth.Auth.Persistence.NONE
            );

            await FB.login(email, password);

            $('password').value = '';

            setMessage(
                $('login-message'),
                'Login successful.',
                'success'
            );

        } catch (error) {

            console.error(error);

            setMessage(
                $('login-message'),
                'Incorrect email or password.',
                'error'
            );
        }
    });


    // --------------------------------------------------
    // LOGOUT
    // --------------------------------------------------

    $('logout-btn').addEventListener('click', async () => {
        await FB.logout();
    });

    // --------------------------------------------------
    // PROJECT LIST
    // --------------------------------------------------

    function renderProjects() {

        const list = $('project-list');

        list.innerHTML = '';

        (config.projects || []).forEach(project => {

            const card = document.createElement('article');

            card.className = 'project-admin-card';

            const info = document.createElement('div');

            const title = document.createElement('h3');

            title.textContent = project.title || 'Untitled project';

            const meta = document.createElement('p');

            meta.textContent =
                `${project.category || 'web'} · ${(project.images || []).length} image(s)`;

            const desc = document.createElement('p');

            desc.textContent =
                project.description || 'No description added.';

            info.append(title, meta, desc);

            const actions = document.createElement('div');

            actions.className = 'project-actions';

            const edit = document.createElement('button');

            edit.type = 'button';
            edit.className = 'ghost-btn';
            edit.textContent = 'Edit';

            edit.addEventListener('click', () => {
                openProjectEditor(project);
            });

            const del = document.createElement('button');

            del.type = 'button';
            del.className = 'ghost-btn danger-btn';
            del.textContent = 'Delete';

            del.addEventListener('click', async () => {

                if (!confirm(`Delete "${project.title}"?`)) return;

                const oldProjects = structuredClone(config.projects);

                config.projects = config.projects.filter(
                    x => String(x.id) !== String(project.id)
                );

                const saved = await saveProjectsToFile();

                if (saved) {

                    renderProjects();

                    setMessage(
                        $('save-message'),
                        'Project deleted successfully!',
                        'success'
                    );

                } else {

                    config.projects = oldProjects;

                    renderProjects();
                }
            });

            actions.append(edit, del);

            card.append(info, actions);

            list.append(card);
        });

        if (!(config.projects || []).length) {

            const empty = document.createElement('p');

            empty.className = 'field-help';

            empty.textContent =
                'No projects yet. Click Add New Project to create one.';

            list.append(empty);
        }
    }

    // --------------------------------------------------
    // PROJECT IMAGE PREVIEWS
    // --------------------------------------------------

    function renderImagePreviews() {

        const preview = $('project-image-preview');

        preview.innerHTML = '';

        const allImages = [
            ...currentProjectImages.map((src, index) => ({
                src,
                type: 'current',
                index
            })),

            ...selectedProjectImages.map((src, index) => ({
                src,
                type: 'new',
                index
            }))
        ];

        $('project-image-current').textContent =
            `${allImages.length} image(s) selected`;

        allImages.forEach((image, displayIndex) => {

            const item = document.createElement('div');

            item.className = 'image-preview-item';

            const img = document.createElement('img');

            img.src = image.src;

            img.alt = `Project image ${displayIndex + 1}`;

            const number = document.createElement('span');

            number.textContent = `Image ${displayIndex + 1}`;

            const remove = document.createElement('button');

            remove.type = 'button';

            remove.className = 'image-remove-btn';

            remove.textContent = '×';

            remove.title = 'Remove image';

            remove.style.cssText = `
                position:absolute;
                top:5px;
                right:5px;
                width:25px;
                height:25px;
                border:0;
                border-radius:50%;
                background:#e74c3c;
                color:white;
                font-size:18px;
                cursor:pointer;
                display:grid;
                place-items:center;
            `;

            remove.addEventListener('click', () => {

                if (image.type === 'current') {
                    currentProjectImages.splice(image.index, 1);
                } else {
                    selectedProjectImages.splice(image.index, 1);
                }

                renderImagePreviews();
            });

            item.append(img, number, remove);

            preview.append(item);
        });
    }

    // --------------------------------------------------
    // PROJECT EDITOR
    // --------------------------------------------------

    function openProjectEditor(project = null) {

        editingProjectId = project ? project.id : null;

        $('project-editor-title').textContent =
            project ? 'Edit project' : 'Add new project';

        $('project-title').value = project?.title || '';

        $('project-category').value =
            project?.category || 'web';

        $('project-description').value =
            project?.description || '';

        currentProjectImages = [...(project?.images || [])];

        selectedProjectImages = [];

        $('project-image-file').value = '';

        renderImagePreviews();

        $('project-live').value =
            project?.liveUrl || '';

        $('project-github').value =
            project?.githubUrl || '';

        $('project-editor').hidden = false;

        $('project-title').focus();

        $('project-editor').scrollIntoView({
            behavior: 'smooth',
            block: 'nearest'
        });
    }

    // --------------------------------------------------
    // PROJECT IMAGE UPLOAD
    // --------------------------------------------------

    $('project-image-file').addEventListener('change', async () => {

        const input = $('project-image-file');

        const files = Array.from(input.files || []);

        if (!files.length) return;

        const totalImages =
            currentProjectImages.length + selectedProjectImages.length;

        if (totalImages + files.length > MAX_IMAGES) {

            setMessage(
                $('save-message'),
                `Maximum ${MAX_IMAGES} images are allowed per project.`,
                'error'
            );

            input.value = '';
            return;
        }

        for (const file of files) {

            if (!file.type.startsWith('image/')) {

                setMessage(
                    $('save-message'),
                    'Please select valid image files.',
                    'error'
                );

                input.value = '';
                return;
            }

            if (file.size > MAX_FILE_SIZE) {

                setMessage(
                    $('save-message'),
                    'Each original image must be 3 MB or smaller.',
                    'error'
                );

                input.value = '';
                return;
            }

            if (
                file.type === 'image/gif' &&
                file.size > 300 * 1024
            ) {

                setMessage(
                    $('save-message'),
                    'GIF images must be 300 KB or smaller.',
                    'error'
                );

                input.value = '';
                return;
            }
        }

        try {

            setMessage(
                $('save-message'),
                'Processing project images...',
                ''
            );

            for (const file of files) {

                const imageData = await compressImage(
                    file,
                    1000,
                    0.70
                );

                selectedProjectImages.push(imageData);
            }

            renderImagePreviews();

            setMessage(
                $('save-message'),
                'Images added. Click Save Project to save.',
                'success'
            );

        } catch (error) {

            console.error(error);

            setMessage(
                $('save-message'),
                error.message || 'Could not process selected images.',
                'error'
            );
        }

        input.value = '';
    });

    // --------------------------------------------------
    // ADD PROJECT
    // --------------------------------------------------

    $('add-project').addEventListener('click', () => {
        openProjectEditor();
    });

    // --------------------------------------------------
    // CANCEL PROJECT
    // --------------------------------------------------

    $('cancel-project').addEventListener('click', () => {

        $('project-editor').hidden = true;

        currentProjectImages = [];

        selectedProjectImages = [];

        $('project-image-file').value = '';
    });

    // --------------------------------------------------
    // SAVE PROJECT
    // --------------------------------------------------

    $('save-project').addEventListener('click', async () => {

        const title = $('project-title').value.trim();

        if (!title) {

            setMessage(
                $('save-message'),
                'Please enter a project title.',
                'error'
            );

            $('project-title').focus();

            return;
        }

        const images = [
            ...currentProjectImages,
            ...selectedProjectImages
        ];

        if (!images.length) {

            setMessage(
                $('save-message'),
                'Please upload at least one project image.',
                'error'
            );

            return;
        }

        const previousProjects = structuredClone(
            config.projects || []
        );

        const item = {

            id: editingProjectId ?? (
                Math.max(
                    0,
                    ...(config.projects || []).map(
                        x => Number(x.id) || 0
                    )
                ) + 1
            ),

            title,

            category: $('project-category').value,

            description: $('project-description').value.trim(),

            images,

            liveUrl: $('project-live').value.trim(),

            githubUrl: $('project-github').value.trim()
        };

        if (editingProjectId !== null) {

            config.projects = config.projects.map(x =>
                String(x.id) === String(editingProjectId)
                    ? item
                    : x
            );

        } else {

            config.projects = [
                ...(config.projects || []),
                item
            ];
        }

        const saved = await saveProjectsToFile();

        if (!saved) {

            config.projects = previousProjects;

            renderProjects();

            return;
        }

        $('project-editor').hidden = true;

        currentProjectImages = [];

        selectedProjectImages = [];

        $('project-image-file').value = '';

        renderProjects();

        setMessage(
            $('save-message'),
            'Project saved successfully to Firebase!',
            'success'
        );
    });

    // --------------------------------------------------
    // SAVE ALL SETTINGS
    // --------------------------------------------------

    $('settings-form').addEventListener('submit', async e => {

        e.preventDefault();

        const saveButton = $('save-btn');

        saveButton.disabled = true;

        saveButton.innerHTML =
            '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';

        try {

            const next = {

                ...config,

                profileName: $('profileName').value.trim(),

                profileBio: $('profileBio').value,

                profileTitles: $('profileTitles').value
                    .split(',')
                    .map(x => x.trim())
                    .filter(Boolean),

                profilePic:
                    $('profilePic').value.trim() ||
                    config.profilePic ||
                    '',

                // Save both university images independently.
                uniPics: [
                    config.uniPics?.[0] || '',
                    config.uniPics?.[1] || ''
                ],

                // Backward compatibility
                uniPic: config.uniPics?.[0] || '',

                aboutPic: config.aboutPic || '',

                education: {

                    universityName: $('universityName').value,

                    semestersCompleted: $('semestersCompleted').value,

                    currentSemester: $('currentSemester').value,

                    cgpa: $('cgpa').value,

                    description: $('educationDescription').value
                },

                projects: config.projects || [],

                theme: {

                    accent: $('accentColor').value,

                    background: $('backgroundColor').value
                }
            };

            await FB.saveConfig(next);

            config = next;

            setMessage(
                $('save-message'),
                'All settings and images saved to Firebase successfully!',
                'success'
            );

            updateImagePreviews();

        } catch (err) {

            console.error('Save error:', err);

            setMessage(
                $('save-message'),
                err.message || 'Could not save settings. Please try again.',
                'error'
            );

        } finally {

            saveButton.disabled = false;

            saveButton.innerHTML =
                '<i class="fa-solid fa-cloud-arrow-up"></i> Save Changes';
        }
    });

    // --------------------------------------------------
    // INITIALIZE UPLOADERS
    // --------------------------------------------------

    createProfileUploadControls();

    setupAboutUploader();

   
    // --------------------------------------------------
    // FIREBASE AUTH SESSION
    // --------------------------------------------------

    (async function initializeAdminAuth() {

        try {

            // Disable persistent login.
            await firebase.auth().setPersistence(
                firebase.auth.Auth.Persistence.NONE
            );

            // Sign out any previously remembered session.
            await firebase.auth().signOut();

            // Listen for authentication changes.
            FB.onAuth(user => {

                if (user) {

                    showDashboard();

                    loadConfig();

                } else {

                    showLogin();
                }
            });

        } catch (error) {

            console.error('Authentication initialization error:', error);

            showLogin();

            setMessage(
                $('login-message'),
                'Authentication error. Please refresh the page.',
                'error'
            );
        }

    })();

})();

