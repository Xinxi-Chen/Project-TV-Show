const appState = {
  allShows: [],
  selectedShow: null,
  episodes: [],
  currentView: 'shows',
  showSearchTerm: "",
  episodeSearchTerm: "",
  selectedEpisodeId: null,
  isLoadingShows: true,
  isLoadingEpisodes: false,
  hasError: false,
  fetchCache: {}
};

const showSelector = document.getElementById('show-selector');
const showsView = document.getElementById('shows-view');
const episodesView = document.getElementById('episodes-view');
const showsContainer = document.getElementById('shows-container');
const episodesContainer = document.getElementById('episodes-container');
const showSearchInput = document.getElementById('show-search-input');
const episodeSearchInput = document.getElementById('episode-search-input');
const episodeSelector = document.getElementById('episode-selector');
const backToShowsBtn = document.getElementById('back-to-shows-btn');
const loadingMessage = document.getElementById('loading-message');
const errorMessage = document.getElementById('error-message');

async function fetchAllShows() {
  const url = 'https://api.tvmaze.com/shows';

  if (appState.fetchCache[url]) {
    console.log('Using cached shows data');
    appState.allShows = appState.fetchCache[url];
    hideLoading();
    renderShows();
    return;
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
    renderShows();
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
    hideLoading();
    populateEpisodeSelector();
    renderEpisodes();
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
    renderEpisodes();
  } catch (error) {
    console.error('Error fetching episodes:', error);
    showError();
  }
}

function showShowsView() {
  showsView.style.display = 'block';
  episodesView.style.display = 'none';
  appState.currentView = 'shows';
}

function showEpisodesView() {
  showsView.style.display = 'none';
  episodesView.style.display = 'block';
  appState.currentView = 'episodes';
}

function renderShows() {
  showsContainer.innerHTML = '';
  let showsToDisplay = appState.allShows;
  if (appState.showSearchTerm) {
    const term = appState.showSearchTerm.toLowerCase();
    showsToDisplay = appState.allShows.filter(show => {
      const nameMatch = show.name.toLowerCase().includes(term);
      const summaryMatch = show.summary?.toLowerCase().includes(term);
      const genreMatch = show.genres?.some(genre => genre.toLowerCase().includes(term));
      return nameMatch || summaryMatch || genreMatch;
    });
  }

  document.getElementById('show-count').textContent = `Found ${showsToDisplay.length} shows`;
  populateShowSelector(showsToDisplay);
  showsToDisplay.forEach(show => {
    const card = createShowCard(show);
    showsContainer.appendChild(card);
  });
  if (showsToDisplay.length === 0) {
    showsContainer.innerHTML = '<p class="no-results">No shows found matching your search.</p>';
  }
}

function createShowCard(show) {
  const card = document.createElement('div');
  card.className = 'show-card';

  const name = document.createElement('h2');
  name.className = 'show-name';
  name.textContent = show.name;
  name.style.cursor = 'pointer';
  name.addEventListener('click', () => handleShowClick(show.id));

  const contentContainer = document.createElement('div');
  contentContainer.className = 'show-content';

  const imageContainer = document.createElement('div');
  imageContainer.className = 'show-image';
  const img = document.createElement('img');
  img.src = show.image?.medium || 'https://via.placeholder.com/210x295?text=No+Image';
  img.alt = show.name;
  imageContainer.appendChild(img);

  const summaryContainer = document.createElement('div');
  summaryContainer.className = 'show-summary';
  summaryContainer.innerHTML = show.summary || 'No summary available.';

  const infoContainer = document.createElement('div');
  infoContainer.className = 'show-info-container';

  const rating = document.createElement('div');
  rating.className = 'show-rating';
  rating.textContent = `★ ${show.rating?.average || 'N/A'}`;

  const genres = document.createElement('div');
  genres.className = 'show-detail';
  genres.innerHTML = `<strong>Genres:</strong> ${show.genres?.join(', ') || 'N/A'}`;

  const status = document.createElement('div');
  status.className = 'show-detail';
  status.innerHTML = `<strong>Status:</strong> ${show.status || 'Unknown'}`;

  const runtime = document.createElement('div');
  runtime.className = 'show-detail';
  runtime.innerHTML = `<strong>Runtime:</strong> ${show.runtime || 'N/A'}`;

  infoContainer.appendChild(genres);
  infoContainer.appendChild(rating);
  infoContainer.appendChild(status);
  infoContainer.appendChild(runtime);
  contentContainer.appendChild(imageContainer);
  contentContainer.appendChild(summaryContainer);
  contentContainer.appendChild(infoContainer);
  card.appendChild(name);
  card.appendChild(contentContainer);
  return card;
}

function handleShowClick(showId) {
  appState.selectedShow = appState.allShows.find(show => show.id === showId);
  episodeSearchInput.value = '';
  episodeSelector.value = '';
  appState.episodeSearchTerm = '';
  appState.selectedEpisodeId = null;
  showEpisodesView();
  displayCurrentShowInfo();
  fetchEpisodesForShow(showId);
}

function displayCurrentShowInfo() {
  const container = document.getElementById('current-show-info');
  container.innerHTML = `<h2>${appState.selectedShow.name}</h2>
    <p class="show-meta">
      ${appState.selectedShow.genres?.join(', ') || ''} | 
      ★ ${appState.selectedShow.rating?.average || 'N/A'}
    </p>
  `;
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

function populateShowSelector(filteredShows) {
  showSelector.innerHTML = '<option value="">-- All Shows --</option>';
  filteredShows.forEach(show => {
    const option = document.createElement('option');
    option.value = show.id;
    option.textContent = show.name;
    showSelector.appendChild(option);
  });
}

function renderEpisodes() {
  if (appState.episodes.length === 0) {
    episodesContainer.innerHTML = '';
    document.getElementById('episode-count').textContent = 'Displaying 0 episode(s)';
    return;
  }
  episodesContainer.innerHTML = '';

  let episodesToShow = appState.episodes;
  if (appState.selectedEpisodeId) {
    episodesToShow = appState.episodes.filter(ep => ep.id === appState.selectedEpisodeId);
  } else if (appState.episodeSearchTerm) {
    const term = appState.episodeSearchTerm.toLowerCase();
    episodesToShow = appState.episodes.filter(ep =>
      ep.name.toLowerCase().includes(term) || ep.summary?.toLowerCase().includes(term)
    );
  }

  document.getElementById('episode-count').textContent = `Displaying ${episodesToShow.length}/${appState.episodes.length} episodes`;
  episodesToShow.forEach((episode) => {
    const li = createEpisodeCard(episode);
    episodesContainer.appendChild(li);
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

function formatEpisodeCode(season, number) {
  return `S${String(season).padStart(2, "0")}E${String(number).padStart(2, "0")}`;
}

function showLoading(message) {
  loadingMessage.textContent = message;
  loadingMessage.style.display = 'block';
  errorMessage.style.display = 'none';
}

function hideLoading() {
  loadingMessage.style.display = 'none';
}

function showError() {
  loadingMessage.style.display = 'none';
  errorMessage.style.display = 'block';
}

backToShowsBtn.addEventListener('click', () => {
  showShowsView();
  appState.selectedShow = null;
  appState.episodes = [];
  episodesContainer.innerHTML = '';
  document.getElementById('episode-count').textContent = 'Displaying 0 episode(s)';
});

showSearchInput.addEventListener('input', (e) => {
  appState.showSearchTerm = e.target.value;
  renderShows();
});

episodeSearchInput.addEventListener('input', (e) => {
  appState.episodeSearchTerm = e.target.value;
  appState.selectedEpisodeId = null;
  episodeSelector.value = '';
  renderEpisodes();
});

episodeSelector.addEventListener('change', (e) => {
  const episodeId = e.target.value;
  if (episodeId === "") {
    appState.selectedEpisodeId = null;
  } else {
    appState.selectedEpisodeId = parseInt(episodeId);
    episodeSearchInput.value = '';
    appState.episodeSearchTerm = '';
  }
  renderEpisodes();
});

showSelector.addEventListener('change', (e) => {
  const selectedId = parseInt(e.target.value);
  if (!e.target.value) {
    appState.showSearchTerm = '';
    showSearchInput.value = '';
  } else {
    handleShowClick(selectedId);
  }
});

fetchAllShows();