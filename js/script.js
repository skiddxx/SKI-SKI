// --- MUSIC LOGIC (SKI SKI ERA) ---
const songs = [
    { title: "BYE", file: "BYE.m4a" },
    { title: "CEAZER", file: "CEAZER.m4a" },
    { title: "DAILY", file: "DAILY.m4a" },
    { title: "PRETTY ASF", file: "PRETTY ASF.m4a" },
    { title: "SOMETHING (BAD BOP)", file: "SOMETHING (BAD BOP).mp4" }
];

const musicList = document.getElementById('music-list');
const audioPlayer = document.getElementById('main-audio');
let currentSongIndex = 0;
let isRepeatOne = false; // Toggle this to true if you want to loop the same song

function formatTime(seconds) {
    if (isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function displaySongs() {
    if (!musicList) return; 
    musicList.innerHTML = ''; 
    
    songs.forEach((song, index) => {
        const div = document.createElement('div');
        div.classList.add('song-item');
        div.setAttribute('data-index', index);
        
        div.innerHTML = `
            <div class="progress-fill"></div>
            <div class="song-info">
                <img src="images/vintage.jpg.jpeg" class="song-thumb" alt="Vintage">
                <span class="song-title">${song.title}</span>
            </div>
            <div class="controls-container">
                <span class="song-duration" id="duration-${index}">0:00</span>
                <span class="play-icon" id="icon-${index}">▶</span>
            </div>
        `;

        const tempAudio = new Audio(`audio/${song.file}`);
        tempAudio.addEventListener('loadedmetadata', () => {
            const durationSpan = document.getElementById(`duration-${index}`);
            if (durationSpan) {
                durationSpan.innerText = formatTime(tempAudio.duration);
            }
        });
        
        div.addEventListener('click', (e) => {
            const rect = div.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const width = rect.width;
            
            if (clickX > (width - 100)) {
                handleToggle(index);
            } else if (currentSongIndex === index && !audioPlayer.paused) {
                const seekPercentage = clickX / width;
                audioPlayer.currentTime = seekPercentage * audioPlayer.duration;
            } else {
                playSong(index);
            }
        });
        musicList.appendChild(div);
    });
}

// --- PLAYER EVENT LISTENERS ---

audioPlayer.addEventListener('timeupdate', () => {
    const activeItem = document.querySelector(`[data-index="${currentSongIndex}"]`);
    if (activeItem) {
        const progress = (audioPlayer.currentTime / audioPlayer.duration) * 100;
        activeItem.querySelector('.progress-fill').style.width = `${progress}%`;
        
        const durationSpan = document.getElementById(`duration-${currentSongIndex}`);
        if (durationSpan) {
            durationSpan.innerText = `${formatTime(audioPlayer.currentTime)} / ${formatTime(audioPlayer.duration)}`;
        }
    }
});

// REPEAT / AUTO-NEXT LOGIC
audioPlayer.addEventListener('ended', () => {
    if (isRepeatOne) {
        // Play the same song again
        audioPlayer.currentTime = 0;
        audioPlayer.play();
    } else {
        // Repeat All / Auto-Next logic
        let nextIndex = currentSongIndex + 1;
        if (nextIndex >= songs.length) {
            nextIndex = 0; // Loop back to the first song
        }
        playSong(nextIndex);
    }
});

function handleToggle(index) {
    if (currentSongIndex !== index) {
        playSong(index);
        return;
    }
    if (audioPlayer.paused) {
        audioPlayer.play();
        document.getElementById(`icon-${index}`).innerText = '⏸';
    } else {
        audioPlayer.pause();
        document.getElementById(`icon-${index}`).innerText = '▶';
    }
}

function playSong(index) {
    currentSongIndex = index;
    const song = songs[index];
    
    document.querySelectorAll('.song-item').forEach((item, i) => {
        item.classList.remove('playing');
        item.querySelector('.progress-fill').style.width = '0%'; 
        document.getElementById(`icon-${i}`).innerText = '▶';
        
        const tAudio = new Audio(`audio/${songs[i].file}`);
        tAudio.addEventListener('loadedmetadata', () => {
            document.getElementById(`duration-${i}`).innerText = formatTime(tAudio.duration);
        });
    });

    audioPlayer.src = `audio/${song.file}`;
    audioPlayer.play();
    
    const activeItem = document.querySelector(`[data-index="${index}"]`);
    if (activeItem) {
        activeItem.classList.add('playing');
        document.getElementById(`icon-${index}`).innerText = '⏸';
    }
}

// --- WISHLIST & PAYMENT LOGIC ---
let totalWishlistPrice = 0;
let selectedStudent = "";

function enterApp() { window.location.href = "dashboard.html"; }

function googleLogin() {
    const emailEl = document.getElementById("userEmail");
    if (emailEl && emailEl.value === "") {
        alert("Please enter any email to try the Google login!");
    } else {
        window.location.href = "dashboard.html";
    }
}

function openPaymentModal(studentName) {
    selectedStudent = studentName;
    const modal = document.getElementById('payment-modal');
    const title = document.getElementById('modal-title');
    if (modal && title) {
        title.innerText = "Clear Gift for " + studentName;
        modal.style.display = "block";
    }
}

function closePaymentModal() {
    const modal = document.getElementById('payment-modal');
    if (modal) modal.style.display = "none";
}

function processMockPayment(method) {
    alert("Initiating " + method + " for " + selectedStudent + "...");
    alert("Success! Your kindness has been processed!");
    closePaymentModal();
}

function fetchItem() {
    const urlInput = document.getElementById("itemUrl");
    const list = document.getElementById("wishlistItems");
    if (!urlInput || urlInput.value.trim() === "") {
        alert("Please paste a link first!");
        return;
    }
    const price = 15000; 
    const newItem = document.createElement("div");
    newItem.className = "item-added-card";
    newItem.setAttribute("data-price", price); 
    newItem.innerHTML = `
        <div class="item-info">
            <span>🎁 New Item from Link</span>
            <strong>₦${price.toLocaleString()}</strong>
        </div>
        <button class="btn-delete" onclick="removeItem(this)">🗑️</button>
    `;
    list.appendChild(newItem);
    totalWishlistPrice += price;
    updateTotalDisplay();
    urlInput.value = ""; 
}

function updateTotalDisplay() {
    const totalEl = document.getElementById("totalAmount");
    if (totalEl) totalEl.innerText = "₦" + totalWishlistPrice.toLocaleString();
}

function removeItem(button) {
    const card = button.parentElement;
    const price = Number(card.getAttribute("data-price")) || 0;
    totalWishlistPrice -= price; 
    updateTotalDisplay();
    card.remove();
}

// --- INITIALIZATION ---
window.onload = function() {
    displaySongs(); 

    const savedData = localStorage.getItem('latestRequest');
    const feed = document.getElementById('mainFeed');
    if (savedData && feed) {
        const data = JSON.parse(savedData);
        const newCard = document.createElement('div');
        newCard.className = 'feed-card'; 
        newCard.innerHTML = `
            <div class="card-tag">Student</div>
            <h3>${data.title}</h3>
            <p class="author">by ${data.studentName}</p>
            <div class="progress-container">
                <div class="progress-bar" style="width: ${data.progress}%;"></div>
            </div>
            <p class="progress-label">${data.progress}% Cleared (₦${data.total.toLocaleString()})</p>
            <button class="btn-clear-gift" onclick="openPaymentModal('${data.studentName}')">Clear This Gift</button>
        `;
        feed.prepend(newCard);
    }
}