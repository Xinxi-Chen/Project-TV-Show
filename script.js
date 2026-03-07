<<<<<<< HEAD
// ----- STATE -----
const searchState = {
  episodes: [],
  searchTerm: "",
  selectedEpisodeId: null,
  isLoading: true,
  hasError: false
};

// ----- DOM REFERENCE -----
const episodeContainer = document.getElementById("episodes-0-100");
const searchBox = document.getElementById("search");
const episodeSelect = document.getElementById("episode-select");
const loadingMessage = document.getElementById("loading-message");
const errorMessage = document.getElementById("error-message");

// ----- FETCH EPISODES FROM API -----
async function fetchEpisodes() {
  try {
    showLoading();
    const response = await fetch('https://api.tvmaze.com/shows/82/episodes');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    searchState.episodes = data;
    searchState.isLoading = false;
    hideLoading();
    populateEpisodeSelect();
    render();
  } catch (error) {
    console.error('Error fetching episodes:', error);
    searchState.hasError = true;
    searchState.isLoading = false;
    showError();
  }
}

// ----- SHOW/HIDE LOADING & ERROR MESSAGES -----
function showLoading() {
  loadingMessage.style.display = 'block';
  errorMessage.style.display = 'none';
  episodeContainer.style.display = 'none';
}

function hideLoading() {
  loadingMessage.style.display = 'none';
  episodeContainer.style.display = 'grid';
}

function showError() {
  loadingMessage.style.display = 'none';
  errorMessage.style.display = 'block';
  episodeContainer.style.display = 'none';
}
// ---- POPULATE SELECT DROPDOWN -----
function populateEpisodeSelect() {
  episodeSelect.innerHTML = '<option value=">-- Select Episode --</option>';
  
  searchState.episodes.forEach((episode) => {
    const option = document.createElement("option");
    option.value = episode.id;
    const episodeCode = formatEpisodeCode(episode.season, episode.number);
    option.textContent = `${episodeCode} - ${episode.name}`;
    episodeSelect.appendChild(option);
  });
}

// ----- HELPER FUNCTIONS -----
function formatEpisodeCode(season, episodeNumber) {
  const seasonPadded = String(season).padStart(2, "0");
  const episodePadded = String(episodeNumber).padStart(2, "0");
  return `S${seasonPadded}E${episodePadded}`;
}

function episodeCard(episode) {
  const listEpisode = document.createElement("li");

  const episodeTitle = document.createElement("h3");

  const episodeCode = formatEpisodeCode(episode.season, episode.number);

  episodeTitle.textContent = `${episode.name}-${episodeCode}`;

  const episodeImage = document.createElement("img");
  episodeImage.src = episode.image.medium;
  episodeImage.alt = episode.name;

  const episodeSummary = document.createElement("p");
  episodeSummary.innerHTML = episode.summary;

  listEpisode.appendChild(episodeTitle);
  listEpisode.appendChild(episodeImage);
  listEpisode.appendChild(episodeSummary);

  return listEpisode;
}

// ----- RENDER FUNCTION -----
const render = () => {
  if (searchState.isLoading || searchState.hasError) {
    return;
  }
  
  episodeContainer.innerHTML = "";

  let episodesToDisplay = searchState.episodes;

  // selected
  if (searchState.selectedEpisodeId) {
    episodesToDisplay = searchState.episodes.filter(
      (episode) => episode.id === searchState.selectedEpisodeId,
    );
  }
  //search term
  else if (searchState.searchTerm) {
    episodesToDisplay = searchState.episodes.filter(
      (episode) =>
        episode.name
          .toLowerCase()
          .includes(searchState.searchTerm.toLowerCase()) ||
        episode.summary
          .toLowerCase()
          .includes(searchState.searchTerm.toLowerCase()),
    );
  }

  // update root element with episode count
  const rootElem = document.getElementById("root");
  rootElem.textContent = `Got ${searchState.episodes.length} episode(s)`;

  // update result count
  const resultCount = document.getElementById("result-count");
  const total = searchState.episodes.length;
  const showing = episodesToDisplay.length;
  resultCount.textContent = `Displaying ${showing}/${total} episodes`;

  // render filtered episodes
  episodesToDisplay.forEach((episode) => {
    const card = episodeCard(episode);
    episodeContainer.appendChild(card);
  });
};

// ----- SEARCH HANDLER -----
function handleInput(event) {
  searchState.searchTerm = event.target.value;
  render();
}

// ----- SELECT HANDLER -----
function handleSelectChange(event) {
  const selectedId = event.target.value;

  if (selectedId === "") {
    searchState.selectedEpisodeId = null;
    searchBox.value = "";
  } else {
    searchState.selectedEpisodeId = parseInt(selectedId);
    searchState.searchTerm = "";
    searchBox.value = "";
  }
  render();
}

// ----- ADD TVMAZE CREDIT -----
function addTVMazeCredit(container) {
  const credit = document.createElement("p");
  credit.innerHTML =
    'Data from <a href="https://www.tvmaze.com" target="_blank">TVMaze.com</a>';
  credit.style.textAlign = "center";
  credit.style.marginTop = "20px";
  container.appendChild(credit);
}

// ----- INITIALIZE APP -----
searchBox.addEventListener("input", handleInput);
episodeSelect.addEventListener("change", handleSelectChange);

const rootElem = document.getElementById("root");
addTVMazeCredit(rootElem);

fetchEpisodes();


/* 
function makePageForEpisodes(episodeList) {
  const rootElem = document.getElementById("root");
  rootElem.textContent = `Got ${episodeList.length} episode(s)`;

  episodeList.forEach(episodeCard(episode));
  addTVMazeCredit(rootElem);
}

function setup() {
  const allEpisodes = getAllEpisodes();
  makePageForEpisodes(allEpisodes);
}
window.onload = setup;
*/
=======
>>>>>>> level200
