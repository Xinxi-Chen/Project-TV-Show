
//You can edit ALL of the code here
const appState = {
  allShows: [],
  selectedShow: null,
  episodes: [],
  searchTerm: "",
  selectedEpisodeId: null,
  isLoadingShows: true,
  isLoadingEpisodes: false,
  hasError: false,
  fetchCache: {}
};

const showSelector = document.getElementById('show-selector');
const episodeSelector = document.getElementById('episode-selector');
const searchInput = document.getElementById('search-input');
const episodeContainer = document.getElementById('episodes-0-100');
const loadingMessage = document.getElementById('loading-message');
const errorMessage = document.getElementById('error-message');

async function fetchAllShows() {
  const url = 'https://api.tvmaze.com/shows';

  if (appState.fetchCache[url]) {
    return appState.fetchCache[url];
  }
  try {
    showLoading('Loading shows...');
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    appState.fetchCache[url] = data;
    data.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));

    appState.allShows = data;
    appState.isLoadingShows = false;

    hideLoading();
    populateShowSelector();
  } catch (error) {
    console.error('Error fetching shows:', error);
    appState.hasError = true;
    showError();
  }
}

async function fetchEpisodesForShow(showId) {
  const url = `https://api.tvmaze.com/shows/${showId}/episodes`;

  if (appState.fetchCache[url]) {
    console.log('Using cached episodes for show', showId);
    appState.episodes = appState.fetchCache[url];
    populateEpisodeSelector();
    render();
    return;
  }
  try {
    showLoading('Loading episodes...');
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    appState.fetchCache[url] = data;
    appState.episodes = data;
    
    hideLoading();
    populateEpisodeSelector();
    render();
  } catch (error) {
    console.error('Error fetching episodes:', error);
    showError();
  }
}

function populateShowSelector() {
  showSelector.innerHTML = '<option value="">-- Select a TV Show --</option>';
  
  appState.allShows.forEach((show) => {
    const option = document.createElement('option');
    option.value = show.id;
    option.textContent =show.name;
    showSelector.appendChild(option);
  });
}

function populateEpisodeSelector() {
  episodeSelector.innerHTML = '<option value="">-- Select Episode --</option>';

  appState.episodes.forEach((episode) => {
    const option = document.createElement('option');
    option.value = episode.id;
    const code = formatEpisodeCode(episode.season, episode.number);
    option.textContent = `${code} - ${episode.name}`;
    episodeSelector.appendChild(option);
  });
}

function formatEpisodeCode(season, number) {
  return `S${String(season).padStart(2, "0")}E${String(number).padStart(2, "0")}`;
}

function showLoading(message) {
  loadingMessage.textContent = message;
  loadingMessage.style.display = 'block';
  errorMessage.style.display = "none";
}

function hideLoading() {
  loadingMessage.style.display = 'none';
}

function showError() {
  loadingMessage.style.display = 'none';
  errorMessage.style.display = 'block';
}

function render() {
  if (appState.episodes.length === 0) {
    episodeContainer.innerHTML = '';
    document.getElementById('root').textContent = '';
    return;
  }
  episodeContainer.innerHTML = '';
  
  let episodesToShow = appState.episodes;
  if (appState.selectedEpisodeId) {
    episodesToShow = appState.episodes.filter(ep => ep.id === appState.selectedEpisodeId);
  }
  else if (appState.searchTerm) {
    const term = appState.searchTerm.toLowerCase();
    episodesToShow = appState.episodes.filter(ep => ep.name.toLowerCase().includes(term) || ep.summary.toLowerCase().includes(term)
    );
  }
  
  document.getElementById('root').textContent = `Displaying ${episodesToShow.length}/${appState.episodes.length} episodes`;
  episodesToShow.forEach((episode) => {
    const li = createEpisodeCard(episode);
    episodeContainer.appendChild(li);
  });
}

function createEpisodeCard(episode) {
  const li = document.createElement('li');
  const h3 = document.createElement('h3');
  h3.textContent = `${episode.name} - ${formatEpisodeCode(episode.season, episode.number)}`;
  const img = document.createElement('img');
  img.src = episode.image?.medium || 'https://via.placeholder.com/...';
  img.alt = episode.name;
  const p = document.createElement('p');
  p.innerHTML = episode.summary || 'No summary available.';

  li.appendChild(h3);
  li.appendChild(img);
  li.appendChild(p);
  return li;
}

function handleShowSelection(event) {
  const showId = event.target.value;
  if (showId === "") {
    appState.selectedShow = null;
    appState.episodes = [];
    episodeContainer.innerHTML = '';
    document.getElementById('root').textContent = '';
    return;
  }

  appState.selectedShow = appState.allShows.find(show => show.id === parseInt(showId));
  searchInput.value = '';
  episodeSelector.value = '';
  appState.searchTerm = '';
  appState.selectedEpisodeId = null;

  fetchEpisodesForShow(showId);
}

function handleSearch(event) {
  appState.searchTerm = event.target.value;
  appState.selectedEpisodeId = null;
  episodeSelector.value = '';
  render();
}

function handleEpisodeSelection(event) {
  const episodeId = event.target.value;
  if (episodeId === "") {
    appState.selectedEpisodeId = null;
  } else {
    appState.selectedEpisodeId = parseInt(episodeId);
    searchInput.value = '';
    appState.searchTerm = '';
  }
  render();
}
showSelector.addEventListener('change', handleShowSelection);
searchInput.addEventListener('input', handleSearch);
episodeSelector.addEventListener('change', handleEpisodeSelection);

fetchAllShows();


