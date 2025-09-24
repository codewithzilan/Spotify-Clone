// Song data with gradient classes
const songs = {
    'liked-songs': {
        title: 'Liked Songs Mix',
        artist: 'Various Artists',
        duration: '4:12',
        gradient: 'quick-pick-img-1'
    },
    'discover-weekly': {
        title: 'Discover Weekly',
        artist: 'Spotify',
        duration: '3:45',
        gradient: 'quick-pick-img-2'
    },
    'rock-classics': {
        title: 'Rock Anthem',
        artist: 'Classic Rock Band',
        duration: '5:23',
        gradient: 'quick-pick-img-3'
    },
    'chill-vibes': {
        title: 'Midnight Dreams',
        artist: 'Chill Artist',
        duration: '3:58',
        gradient: 'quick-pick-img-4'
    },
    'daily-mix-1': {
        title: 'Daily Mix 1',
        artist: 'Your favorites',
        duration: '4:45',
        gradient: 'album-cover-1'
    },
    'discover-weekly-2': {
        title: 'New Discoveries',
        artist: 'Fresh tracks',
        duration: '3:22',
        gradient: 'album-cover-2'
    },
    'release-radar': {
        title: 'Latest Release',
        artist: 'New Artist',
        duration: '3:15',
        gradient: 'album-cover-3'
    },
    'summer-hits': {
        title: 'Summer Anthem',
        artist: 'Pop Star',
        duration: '3:42',
        gradient: 'album-cover-4'
    },
    'indie-rock': {
        title: 'Indie Sensation',
        artist: 'Underground Band',
        duration: '4:18',
        gradient: 'album-cover-5'
    },
    'workout-beats': {
        title: 'High Energy',
        artist: 'Fitness Music',
        duration: '3:33',
        gradient: 'album-cover-6'
    },
    // Add search result songs
    'search-pop-1': {
        title: 'Pop Hits 2024',
        artist: 'Various Artists',
        duration: '3:45',
        gradient: 'album-cover-1'
    },
    'search-rock-1': {
        title: 'Rock Legends',
        artist: 'Classic Rock',
        duration: '4:12',
        gradient: 'album-cover-2'
    },
    'search-jazz-1': {
        title: 'Smooth Jazz',
        artist: 'Jazz Masters',
        duration: '5:23',
        gradient: 'album-cover-3'
    },
    'search-electronic-1': {
        title: 'Electronic Vibes',
        artist: 'EDM Artists',
        duration: '3:58',
        gradient: 'album-cover-4'
    },
    'search-indie-1': {
        title: 'Indie Folk',
        artist: 'Indie Artists',
        duration: '4:18',
        gradient: 'album-cover-5'
    },
    'search-hip-hop-1': {
        title: 'Hip Hop Essentials',
        artist: 'Rap Artists',
        duration: '3:33',
        gradient: 'album-cover-6'
    }
};

// Player state
let isPlaying = false;
let currentProgress = 0;
let currentSong = null;
let progressInterval = null;

// Elements
const playPauseBtn = document.getElementById('play-pause');
const currentSongEl = document.getElementById('current-song');
const currentArtistEl = document.getElementById('current-artist');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');
const progressFill = document.getElementById('progress-fill');
const progressTrack = document.getElementById('progress-track');
const heartBtn = document.getElementById('heart-btn');
const volumeFill = document.getElementById('volume-fill');
const volumeSlider = document.getElementById('volume-slider');
const nowPlayingImg = document.querySelector('.now-playing-img');

// Search data
const searchData = [
    { id: 'search-pop-1', title: 'Pop Hits 2024', artist: 'Various Artists', type: 'playlist', gradient: 'album-cover-1' },
    { id: 'search-rock-1', title: 'Rock Legends', artist: 'Classic Rock', type: 'playlist', gradient: 'album-cover-2' },
    { id: 'search-jazz-1', title: 'Smooth Jazz', artist: 'Jazz Masters', type: 'playlist', gradient: 'album-cover-3' },
    { id: 'search-electronic-1', title: 'Electronic Vibes', artist: 'EDM Artists', type: 'playlist', gradient: 'album-cover-4' },
    { id: 'search-indie-1', title: 'Indie Folk', artist: 'Indie Artists', type: 'playlist', gradient: 'album-cover-5' },
    { id: 'search-hip-hop-1', title: 'Hip Hop Essentials', artist: 'Rap Artists', type: 'playlist', gradient: 'album-cover-6' }
];

// Initialize
document.addEventListener('DOMContentLoaded', function () {
    // Add click listeners to all playable items
    addPlayableListeners();

    // Player controls
    playPauseBtn.addEventListener('click', togglePlay);
    heartBtn.addEventListener('click', toggleHeart);

    // Progress bar
    progressTrack.addEventListener('click', function (e) {
        const rect = this.getBoundingClientRect();
        const percent = (e.clientX - rect.left) / rect.width;
        setProgress(percent * 100);
    });

    // Volume control
    volumeSlider.addEventListener('click', function (e) {
        const rect = this.getBoundingClientRect();
        const percent = (e.clientX - rect.left) / rect.width;
        setVolume(percent * 100);
    });

    // Sidebar navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function () {
            document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
            this.classList.add('active');

            const page = this.dataset.page;
            showPage(page);
        });
    });

    // Search functionality
    const searchInput = document.getElementById('search-input');
    const searchResults = document.getElementById('search-results');

    if (searchInput) {
        searchInput.addEventListener('input', function () {
            const query = this.value.toLowerCase().trim();
            if (query.length > 0) {
                performSearch(query);
                searchResults.style.display = 'block';
            } else {
                searchResults.style.display = 'none';
            }
        });
    }

    // Genre cards
    document.querySelectorAll('.genre-card').forEach(card => {
        card.addEventListener('click', function () {
            const genre = this.dataset.genre;
            if (searchInput) {
                searchInput.value = genre;
                performSearch(genre);
                searchResults.style.display = 'block';
            }
        });
    });

    // Library filters
    document.querySelectorAll('.filter-tab').forEach(tab => {
        tab.addEventListener('click', function () {
            document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
            this.classList.add('active');

            const filter = this.dataset.filter;
            filterLibrary(filter);
        });
    });

    // Playlist navigation
    document.querySelectorAll('.playlist-item').forEach(item => {
        item.addEventListener('click', function () {
            document.querySelectorAll('.playlist-item').forEach(i => i.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Add hover effects
    addHoverEffects();
});

function addPlayableListeners() {
    document.querySelectorAll('[data-song]').forEach(item => {
        item.removeEventListener('click', handleSongClick);
        item.addEventListener('click', handleSongClick);
    });

    document.querySelectorAll('.play-btn').forEach(btn => {
        btn.removeEventListener('click', handlePlayButtonClick);
        btn.addEventListener('click', handlePlayButtonClick);
    });
}

function handleSongClick(e) {
    if (e.target.classList.contains('play-btn') || e.target.closest('.play-btn')) return;
    const songId = this.dataset.song;
    if (songId) playSong(songId);
}

function handlePlayButtonClick(e) {
    e.stopPropagation();
    const songId = this.closest('[data-song]')?.dataset.song;
    if (songId) playSong(songId);
}

function playSong(songId) {
    if (!songs[songId]) {
        console.warn(`Song not found: ${songId}`);
        return;
    }

    currentSong = songId;
    const song = songs[songId];

    currentSongEl.textContent = song.title;
    currentArtistEl.textContent = song.artist;
    durationEl.textContent = song.duration;

    // Update now playing image
    if (song.gradient) {
        nowPlayingImg.className = `now-playing-img ${song.gradient}`;
        nowPlayingImg.innerHTML = `
            <div style="background: rgba(0, 0, 0, 0.3);
                        width: 100%;
                        height: 100%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 18px;
                        color: white;
                        text-shadow: 1px 1px 2px rgba(0,0,0,0.8);">
                ♪
            </div>`;
    } else {
        nowPlayingImg.className = 'now-playing-img';
        nowPlayingImg.innerHTML = '🎵';
    }

    // Reset progress
    currentProgress = 0;
    updateProgress();

    // Start playing
    isPlaying = true;
    updatePlayButton();
    startProgress();

    // Pulse effect
    document.querySelectorAll('[data-song]').forEach(item => item.classList.remove('pulse'));
    const currentSongElement = document.querySelector(`[data-song="${songId}"]`);
    if (currentSongElement) currentSongElement.classList.add('pulse');
}

function togglePlay() {
    if (!currentSong) return;
    isPlaying = !isPlaying;
    updatePlayButton();
    isPlaying ? startProgress() : stopProgress();
}

function updatePlayButton() {
    playPauseBtn.textContent = isPlaying ? '⏸' : '▶️';
}

function startProgress() {
    if (progressInterval) clearInterval(progressInterval);

    progressInterval = setInterval(() => {
        if (isPlaying && currentProgress < 100) {
            currentProgress += 0.5;
            updateProgress();

            if (currentProgress >= 100) {
                isPlaying = false;
                updatePlayButton();
                stopProgress();
            }
        }
    }, 150);
}

function stopProgress() {
    if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
    }
}

function updateProgress() {
    progressFill.style.width = currentProgress + '%';
    const duration = getCurrentSongDuration();
    const currentSeconds = Math.floor((currentProgress / 100) * duration);
    currentTimeEl.textContent = formatTime(currentSeconds);
}

function setProgress(percent) {
    currentProgress = Math.max(0, Math.min(100, percent));
    updateProgress();
}

function getCurrentSongDuration() {
    if (!currentSong || !songs[currentSong]) return 225;
    const duration = songs[currentSong].duration;
    const [minutes, seconds] = duration.split(':').map(Number);
    return minutes * 60 + seconds;
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function toggleHeart() {
    heartBtn.classList.toggle('liked');
    heartBtn.textContent = heartBtn.classList.contains('liked') ? '♥️' : '♡';
}

function setVolume(percent) {
    volumeFill.style.width = Math.max(0, Math.min(100, percent)) + '%';
}

function addHoverEffects() {
    document.querySelectorAll('.album-card, .quick-pick-item').forEach(card => {
        card.addEventListener('mouseenter', function () {
            this.style.transform = 'translateY(-8px) scale(1.02)';
        });
        card.addEventListener('mouseleave', function () {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });

    const greeting = document.querySelector('.greeting');
    const hour = new Date().getHours();
    if (hour < 12) greeting.textContent = 'Good morning';
    else if (hour < 18) greeting.textContent = 'Good afternoon';
    else greeting.textContent = 'Good evening';
}

// Button feedback
document.addEventListener('click', function (e) {
    if (e.target.matches('button') || e.target.closest('button')) {
        e.target.style.transform = 'scale(0.95)';
        setTimeout(() => { e.target.style.transform = ''; }, 100);
    }
});

function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
    const targetPage = document.getElementById(`${pageId}-page`);
    if (targetPage) targetPage.classList.add('active');

    const mainContent = document.querySelector('.main-content');
    switch (pageId) {
        case 'home':
        case 'search':
        case 'library':
            mainContent.style.background = 'linear-gradient(180deg, #1db954 0%, #191414 50%)';
            break;
    }
}

function performSearch(query) {
    const results = searchData.filter(item =>
        item.title.toLowerCase().includes(query) ||
        item.artist.toLowerCase().includes(query) ||
        query.includes(item.type.toLowerCase()) ||
        (query === 'pop' && item.title.toLowerCase().includes('pop')) ||
        (query === 'rock' && (item.title.toLowerCase().includes('rock') || item.artist.toLowerCase().includes('rock'))) ||
        (query === 'hip-hop' && item.title.toLowerCase().includes('hip hop')) ||
        (query === 'jazz' && item.title.toLowerCase().includes('jazz')) ||
        (query === 'electronic' && item.title.toLowerCase().includes('electronic')) ||
        (query === 'indie' && (item.title.toLowerCase().includes('indie') || item.artist.toLowerCase().includes('indie')))
    );
    displaySearchResults(results);
}

function displaySearchResults(results) {
    const container = document.getElementById('search-results-container');
    if (!container) return;

    container.innerHTML = '';

    if (results.length === 0) {
        container.innerHTML = '<p style="color: #b3b3b3; text-align: center; padding: 40px;">No results found. Try a different search term.</p>';
        return;
    }

    results.forEach(result => {
        const resultItem = document.createElement('div');
        resultItem.className = 'search-result-item';
        resultItem.dataset.song = result.id;

        resultItem.innerHTML = `
            <div class="search-result-img ${result.gradient}">${getEmojiForType(result.type)}</div>
            <div class="search-result-info">
                <h3>${result.title}</h3>
                <p>${result.type} • ${result.artist}</p>
            </div>
        `;

        container.appendChild(resultItem);
    });

    addPlayableListeners();
}

function getEmojiForType(type) {
    const emojis = {
        'playlist': '🎵',
        'album': '💿',
        'artist': '🎤',
        'song': '🎶'
    };
    return emojis[type] || '🎵';
}

function filterLibrary(filter) {
    const libraryItems = document.querySelectorAll('.library-item');
    const recentlyPlayedItems = document.querySelectorAll('.recently-played-item');

    libraryItems.forEach(item => {
        if (filter === 'all') {
            item.style.display = 'flex';
        } else if (filter === 'playlists') {
            item.style.display = 'flex';
        } else {
            item.style.display = Math.random() > 0.5 ? 'flex' : 'none';
        }
    });

    recentlyPlayedItems.forEach(item => {
        item.style.display = filter === 'all' ? 'flex' : 'none';
    });
}

function addSongToSearchData(songId, song) {
    // No longer needed (songs already included in object)
    return;
}