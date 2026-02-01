
//You can edit ALL of the code here
function formatEpisodeCode(season, episodeNumber) {
  const seasonPadded = String(season).padStart(2, '0');
  const episodePadded = String(episodeNumber).padStart(2, '0');
  return `S${seasonPadded}E${episodePadded}`;
}

function addTVMazeCredit(container) {
  const credit = document.createElement('p');
  credit.innerHTML = 'Data from <a href="https://www.tvmaze.com/api#licensing" target="_blank">TVMaze.com</a>';
  credit.style.textAlign = 'center';
  credit.style.marginTop = '20px';
  container.appendChild(credit);
}

function makePageForEpisodes(episodeList) {
  const rootElem = document.getElementById("root");
  rootElem.textContent = `Got ${episodeList.length} episode(s)`;

  const episodeContainer = document.getElementById('episodes-0-100');

episodeList.forEach(function(episode) {
  const listEpisode = document.createElement('li');
  const episodeTitle = document.createElement('h3');
  const episodeCode = formatEpisodeCode(episode.season, episode.number);
  episodeTitle.textContent = `${episode.name}-${episodeCode}`;
  const episodeImage = document.createElement('img');
  episodeImage.src = episode.image.medium;
  episodeImage.alt = episode.name;
  const episodeSummary = document.createElement('p');
  episodeSummary.innerHTML = episode.summary;
  listEpisode.appendChild(episodeTitle);
  listEpisode.appendChild(episodeImage);
  listEpisode.appendChild(episodeSummary);
  episodeContainer.appendChild(listEpisode);
  });
  addTVMazeCredit(rootElem);
}

function setup() {
  const allEpisodes = getAllEpisodes();
  makePageForEpisodes(allEpisodes);
}
window.onload = setup;

