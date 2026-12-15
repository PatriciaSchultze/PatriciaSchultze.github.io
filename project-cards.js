const localPreview = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const projects = [
  { id: 'secPurrfect', title: 'Purrfect Catch', info: 'Unity · Fishing & dungeon crawler', image: 'purrfect-catch-02.jpg', tags: ['Producing', 'Team'] },
  { id: 'secDuoDash', title: 'Verdyn: Bound to Run', info: 'Unreal Engine · Co-op platformer', image: 'home-verdyn.jpg', tags: ['Programming', 'Producing', 'Team', 'Solo'] },
  { id: 'secTimer', title: 'Time to Play', info: 'Unreal Engine · Playtime timer', image: 'time-to-play-01.jpg', tags: ['Programming', 'Solo'] },
  { id: 'secSelina', title: 'Selina: Mind at Large', info: 'Unity · VR puzzle adventure', tags: ['Programming', 'Team'] },
  { id: 'secMansion', title: 'Mansion of Time', info: 'Unity · Puzzle adventure', image: 'home-mansion.jpg', tags: ['Programming', 'Producing', 'Team'] },
  { id: 'secHopsie', title: 'Hopsy Flopsy', info: 'Unity · Mobile platformer', image: 'home-hopsy.jpg', tags: ['Programming', 'Team'] },
  { id: 'secPocket', title: 'Pocket Platformer', info: 'Level design · School workshop', image: 'pocket-platformer-01.jpg', tags: ['Other', 'Team'] },
  { id: 'secFirstUnreal', title: 'First Unreal Game', info: 'Unreal Engine · 3D platformer', image: 'coins5WithChar.png', tags: ['Programming', 'Solo'] },
  { id: 'secFireWater', title: 'Fire and Water', info: 'Unity · 2D co-op platformer', image: 'fireWater.png', tags: ['Programming', 'Solo'] },
  { id: 'secCutter', title: 'Carrot Cutter', info: 'Processing · Robotics', image: 'CarrotCutterBanana.png', tags: ['Programming', 'Other', 'Team'] },
  { id: 'secPension', title: 'Pension Schultze', info: 'Web development · Homepage', image: 'PensionSchultzeStart.png', tags: ['Web', 'Solo'] },
  { id: 'secPortfolio', title: 'My Portfolio', info: 'Web development · Portfolio', image: 'PortfolioStart.png', tags: ['Web', 'Solo'] },
  { id: 'secTunnels', title: 'The Tunnels', info: 'Creative writing · Storyboard', image: 'Tunnels.png', tags: ['Other', 'Solo'] }
];

function projectCard(project) {
  const card = document.createElement('a');
  card.className = 'card';
  card.href = 'projects.html#' + project.id;
  const cover = project.image
    ? `<img src="images/${project.image}" loading="lazy" alt="" draggable="false">`
    : '<span class="studio-cover" aria-hidden="true">Meta Quest VR</span>';
  card.innerHTML = `
    ${cover}
    <div><h3>${project.title}</h3><p>${project.info}</p></div>`;
  if (localPreview && project.id === 'secSelina') {
    const preview = new Image();
    preview.alt = '';
    preview.onload = () => card.querySelector('.studio-cover').replaceWith(preview);
    preview.src = '.local-preview/image(20261214-162922).webp';
  }
  return card;
}
