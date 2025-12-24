document.addEventListener('DOMContentLoaded', () => {
    // Elemen HTML
    const introScreen = document.getElementById('intro-screen');
    const openStoryBtn = document.getElementById('openStoryBtn');
    const storyViewer = document.getElementById('story-viewer');
    const closeBtn = document.getElementById('close-btn');
    const video = document.getElementById('story-video');
    const prevArea = document.getElementById('prev-area');
    const nextArea = document.getElementById('next-area');
    const muteBtn = document.getElementById('mute-button');
    const segmentCaption = document.getElementById('segment-caption');
    const nextBtn = document.getElementById('next-btn');
    const prevBtn = document.getElementById('prev-btn');

    const videoSrc = 'video.mp4';
    
    const segments = [
        { start: 0,  duration: 18 }, 
        { start: 18, duration: 12 }, 
        { start: 30, duration: 16.6 }  
    ];
    
    const cues = [
        { time: 0, text: "Puloka merupakan media pembelajaran seni tari pop up book permainan khas Bengkulu Lompek Kodok." },
        { time: 13, text: "Memiliki ragam pola, pola yang paling sering digunakan adalah pola Lompek Kodok Belanda." },
        { time: 18, text: "Berikut video pembelajaran dan mengenal jenis motif gerak yang ada di permainan Lompek Kodok." },
        { time: 30, text: "" }
    ];

    let currentSegmentIndex = 0;
    let timeUpdateHandler;
    let currentCaption = "";

    function handleTimeUpdate() {
        const currentTime = video.currentTime;
        const segment = segments[currentSegmentIndex];
        if (!segment) return;
        const segmentEndTime = segment.start + segment.duration;

        if (currentTime >= segmentEndTime) {
            video.pause();
            video.currentTime = segmentEndTime;
            video.removeEventListener('timeupdate', timeUpdateHandler);
            return;
        }

        let newCaption = "";
        for (const cue of cues) {
            if (currentTime >= cue.time) {
                newCaption = cue.text;
            }
        }

        if (newCaption !== currentCaption) {
            currentCaption = newCaption;
            segmentCaption.classList.remove('caption-animate');
            void segmentCaption.offsetHeight;
            segmentCaption.textContent = currentCaption;
            segmentCaption.classList.add('caption-animate');
        }
    }

    function playSegment(index) {
        if (index < 0 || index >= segments.length) {
            closeStory();
            return;
        }
        currentSegmentIndex = index;
        
        video.removeEventListener('timeupdate', timeUpdateHandler);
        
        video.currentTime = segments[currentSegmentIndex].start;
        // Kita panggil play() lagi di sini untuk melanjutkan pemutaran setelah currentTime diatur
        const playPromise = video.play();
        if(playPromise !== undefined) {
            playPromise.then(() => {
                timeUpdateHandler = handleTimeUpdate;
                video.addEventListener('timeupdate', timeUpdateHandler);
                handleTimeUpdate(); // Panggil sekali untuk memastikan teks pertama muncul
            }).catch(error => console.log("Error trying to play segment: ", error));
        }
    }
    
    function showNextSegment() {
        playSegment(currentSegmentIndex + 1);
    }
    
    function showPrevSegment() {
        const targetIndex = (currentSegmentIndex > 0) ? currentSegmentIndex - 1 : 0;
        playSegment(targetIndex);
    }

    function updateMuteButtonUI() {
        if (video.muted) {
            muteBtn.innerHTML = `<i class="fas fa-volume-mute"></i>`;
        } else {
            muteBtn.innerHTML = `<i class="fas fa-volume-up"></i>`;
        }
    }
    
    function toggleMute() {
        video.muted = !video.muted;
        updateMuteButtonUI();
    }
    
    // =======================================================
    // PERBAIKAN UTAMA: CARA MEMBUKA STORY YANG LEBIH ANDAL
    // =======================================================
    function openStory() {
        introScreen.style.display = 'none';
        storyViewer.classList.remove('hidden');
        
        video.src = videoSrc;
        video.muted = false;
        updateMuteButtonUI(); 
        
        currentCaption = "";
        segmentCaption.textContent = "";

        // LANGKAH 1: Langsung coba putar video. 
        // Ini adalah "permintaan izin" ke browser yang terjadi SEGERA setelah klik.
        const playPromise = video.play();

        // LANGKAH 2: Setelah izin didapat dan video siap, jalankan logika segmen kita.
        if (playPromise !== undefined) {
            playPromise.then(() => {
                // Video sudah berhasil berputar, sekarang kita atur segmennya.
                playSegment(0);
            }).catch(error => {
                // Jika gagal, tampilkan pesan di console. 
                // Kita tetap coba jalankan playSegment, kadang masih bisa.
                console.error("Autoplay dicegah oleh browser, mencoba fallback...");
                playSegment(0);
            });
        }
    }

    function closeStory() {
        storyViewer.classList.add('hidden');
        introScreen.style.display = 'block';
        video.pause();
        if (timeUpdateHandler) video.removeEventListener('timeupdate', timeUpdateHandler);
        video.src = "";
    }
    
    // Event Listeners
    openStoryBtn.addEventListener('click', openStory);
    closeBtn.addEventListener('click', closeStory);
    nextArea.addEventListener('click', showNextSegment);
    nextBtn.addEventListener('click', showNextSegment);
    prevArea.addEventListener('click', showPrevSegment);
    prevBtn.addEventListener('click', showPrevSegment); 
    muteBtn.addEventListener('click', toggleMute);
});