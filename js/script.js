let currNasheed = new Audio();
let nasheeds;
let currfolder;

// Fetch nasheeds from a folder
async function getNasheeds(folder) {
  currfolder = folder;
  let encodedFolder = encodeURIComponent(folder);
  let res = await fetch(`/Spotify-UI-Clone/${encodedFolder}/`);
  let html = await res.text();
  let div = document.createElement("div");
  div.innerHTML = html;


  let as = div.getElementsByTagName("a");
  nasheeds = [];
  for (let index = 0; index < as.length; index++) {
    const element = as[index];
    if (element.href.endsWith(".mp3")) {
      nasheeds.push(element.href.split(`${folder}/`)[1]);
    }
  }

  // Show all nasheeds in playlist
  let nasheedUL = document.querySelector(".nasheedList ul");
  nasheedUL.innerHTML = "";
  for (const nasheed of nasheeds) {
    let displayName = nasheed.replaceAll("-", " ").replace(".mp3", "");

    nasheedUL.innerHTML += `
    <li data-track="${nasheed}">
      <i class="fa-solid fa-music"></i>
      <div class="info">
        <div>${displayName}</div>
        <div>Sarah R.</div>
      </div>
      <div class="playNow">
        <span>Play Now</span>
        <i class="fa-solid fa-play"></i>
      </div>
    </li>`;
  }

  // attach an event listener to each nasheed
  document.querySelectorAll(".nasheedList li").forEach((li) => {
    li.addEventListener("click", () => {
      let track = li.getAttribute("data-track");
      console.log("Track selected:", track);
      playNasheed(track); // no auto-play
    });
  });
  return nasheeds;
}

// -------------------------------------------------------------------------------

// Play a nasheed
const playNasheed = (track, autoPlay = false) => {
  currNasheed.pause();
  let encodedFolder = encodeURIComponent(currfolder);
  currNasheed.src =
    `/Spotify-UI-Clone/${encodedFolder}/${track}`;
  currNasheed.load();

  document.querySelector(".nashInfo").innerHTML = decodeURIComponent(track.replace(".mp3", "").replaceAll("-", " "));
  document.querySelector(".nashTime").innerHTML = "00:00 / 00:00";
  
  // Reset play button to "play" state
  play.classList.remove("fa-pause");
  play.classList.add("fa-play");

  // ✅ Auto-play if requested
  if (autoPlay) {
    currNasheed.play();
    play.classList.remove("fa-play");
    play.classList.add("fa-pause");
  }
};

// ----------------------------------------------------------------------------------

function secondsToMinutesSeconds(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const paddedMins = mins.toString().padStart(2, "0");
  const paddedSecs = secs.toString().padStart(2, "0");
  return `${paddedMins}:${paddedSecs}`;
}

// ------------------------------------------------------------------------------------------

// display album cards
async function displayAlbums() {
  let a = await fetch(`/Spotify-UI-Clone/nasheeds/`);
  let response = await a.text();
  let div = document.createElement("div");
  div.innerHTML = response;

  let anchors = div.getElementsByTagName("a");
  let cardContainer = document.querySelector(".cardContainer");

  let array = Array.from(anchors);
  for (let index = 0; index < array.length; index++) {
    const e = array[index];

    // if (e.href.includes("/nasheeds")) {
    if (e.href.includes("/nasheeds") && !e.href.includes(".htaccess")) {

      let path = e.href.split("/nasheeds/")[1];
      if (!path || path.includes(".htaccess") || path.includes(".mp3"))
        continue;
      let fullFolder = path.split("/")[0]; // only top-level folders

      if (!fullFolder) continue;

      try {
        let res = await fetch(
          `/Spotify-UI-Clone/nasheeds/${fullFolder}/info.json`
        );

        if (!res.ok) {
          console.warn(`info.json not found for folder: ${fullFolder}`);
          continue;
        }

        let metadata = await res.json();
        
        // Create a card element manually
        let card = document.createElement("div");
        card.classList.add("card");
        card.setAttribute("data-folder", fullFolder);

        card.innerHTML = `
            <div class="image-wrapper">
                <img src="/Spotify-UI-Clone/nasheeds/${fullFolder}/cover.jpg"
                onerror="this.src='/Spotify-UI-Clone/fallback.jpg'" alt="" />
            <div class="play-button">
                <svg viewBox="0 0 640 640" xmlns="http://www.w3.org/2000/svg">
                <path
                d="M187.2 100.9C174.8 94.1 159.8 94.4 147.6 101.6C135.4 108.8 128 121.9 128 136L128 504C128 518.1 135.5 531.2 147.6 538.4C159.7 545.6 174.8 545.9 187.2 539.1L523.2 355.1C536 348.1 544 334.6 544 320C544 305.4 536 291.9 523.2 284.9L187.2 100.9z"
                fill="#000000"
                />
            </svg>
            </div>
            </div>
            <h2>${metadata.title}</h2>
            <p>${metadata.description}</p>
            `;

        cardContainer.appendChild(card);
        } catch (err) {
        console.error(`Error loading info.json for ${fullFolder}:`, err);
        }
    }
  }

  // ✅ Attach one click listener to the container (delegation)
  cardContainer.addEventListener("click", async (e) => {
    let card = e.target.closest(".card");
    if (!card) return;

    let folder = card.getAttribute("data-folder");
    if (!folder) return;

    console.log("Card clicked:", folder);
    nasheeds = await getNasheeds(`nasheeds/${folder}`);
    if (nasheeds.length > 0) {
      playNasheed(nasheeds[0], true);
    } else {
      console.warn("No nasheeds found in folder:", folder);
    }
  });
}

async function main() {
  // get list of all nasheeds
  await getNasheeds("nasheeds/ncs");

  // display all albums on page
  await displayAlbums();

  // attach an event listener to play, next, previous
  play.addEventListener("click", () => {
    if (currNasheed.paused) {
      currNasheed.play();
      play.classList.remove("fa-play");
      play.classList.add("fa-pause");
    } else {
      currNasheed.pause();
      play.classList.remove("fa-pause");
      play.classList.add("fa-play");
    }
  });

  // listen for timeupdate event
  currNasheed.addEventListener("timeupdate", () => {
    const current = secondsToMinutesSeconds(currNasheed.currentTime);
    const duration = isNaN(currNasheed.duration)
      ? "00:00"
      : secondsToMinutesSeconds(currNasheed.duration);
    document.querySelector(".nashTime").innerHTML = `${current} / ${duration}`;
    document.querySelector(".circle").style.left =
      (currNasheed.currentTime / currNasheed.duration) * 100 + "%";
  });

  //add an event listener to seekbar
  document.querySelector(".seekBar").addEventListener("click", (e) => {
    let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
    document.querySelector(".circle").style.left = percent + "%";
    currNasheed.currentTime = (currNasheed.duration * percent) / 100;
  });

  //add an event listener for hamburger
  document.querySelector(".hamburger").addEventListener("click", () => {
    document.querySelector(".left").style.left = "0";
  });

  //add an event listener for close button
  document.querySelector(".close").addEventListener("click", () => {
    document.querySelector(".left").style.left = "-110%";
  });

  //add an event listener to previous
  previous.addEventListener("click", () => {
    console.log("Previous clicked");
    console.log(currNasheed);

    let index = nasheeds.indexOf(currNasheed.src.split("/").slice(-1)[0]);
    if (index - 1 >= 0) {
      playNasheed(nasheeds[index - 1], true);
    }
  });

  //add an event listener to next
  next.addEventListener("click", () => {
    currNasheed.pause();
    console.log("Next clicked");

    let index = nasheeds.indexOf(currNasheed.src.split("/").slice(-1)[0]);
    if (index + 1 < nasheeds.length) {
      playNasheed(nasheeds[index + 1], true);
    }
  });

  //add an event listener to volume
  document
    .querySelector(".range")
    .getElementsByTagName("input")[0]
    .addEventListener("change", (e) => {
      console.log("Setting volume to", e.target.value, "/ 100");
      currNasheed.volume = parseInt(e.target.value) / 100;
      if (currNasheed.volume > 0) {
        document.querySelector(".volume>img").src = document
          .querySelector(".volume>img")
          .src.replace("mute.svg", "volume.svg");
      }
    });

  //add an event listener to mute track
  document.querySelector(".volume>img").addEventListener("click", (e) => {
    console.log(e.target);
    if (e.target.src.includes("volume.svg")) {
      e.target.src = e.target.src.replace("volume.svg", "mute.svg");
      currNasheed.volume = 0;
      document
        .querySelector(".range")
        .getElementsByTagName("input")[0].value = 0;
    } else {
      e.target.src = e.target.src.replace("mute.svg", "volume.svg");
      currNasheed.volume = 0.1;
      document
        .querySelector(".range")
        .getElementsByTagName("input")[0].value = 10;
    }
  });
}
main();
