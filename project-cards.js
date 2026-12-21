const projects = [
  { id: 'secPurrfect', title: 'Purrfect Catch', info: 'Unity · Fishing & dungeon crawler', image: 'purrfect-catch-02.jpg', tags: ['Producing', 'Team'] },
  { id: 'secDuoDash', title: 'Verdyn: Bound to Run', technology: 'Unreal', info: 'Unreal Engine · Co-op platformer', image: 'home-verdyn.jpg',
    phases: [
      { tags: ['Programming', 'Solo'], info: 'Unreal Engine · Solo development' },
      { tags: ['Programming', 'Producing', 'Team'], id: 'duo-dash', title: 'Duo Dash',
        info: 'Unreal Engine · Team of 8', image: 'duo-dash-trailer.jpg' }
    ] },
  { id: 'secTimer', title: 'Time to Play', technology: 'Unreal', info: 'Unreal Engine · Playtime timer', image: 'time-to-play-01.jpg', tags: ['Programming', 'Solo'] },
  { id: 'secThesis', title: 'Bachelor’s Thesis', info: 'Games · Mental health', role: 'Research', image: 'thesis-cover.png', tags: ['Other', 'Solo'] },
  { id: 'secSelina', title: 'Selina: Mind at Large', technology: 'Unity', info: 'Unity · VR puzzle adventure', image: 'selina-menu.webp', tags: ['Programming', 'Team'] },
  { id: 'secMansion', title: 'Mansion of Time', technology: 'Unity', info: 'Unity · Puzzle adventure', image: 'home-mansion.jpg', tags: ['Programming', 'Producing', 'Team'] },
  { id: 'secHopsie', title: 'Hopsy Flopsy', technology: 'Unity', info: 'Unity · Mobile platformer', image: 'home-hopsy.jpg', tags: ['Programming', 'Team'] },
  { id: 'secPocket', title: 'Pocket Platformer', info: 'Level design · School workshop', role: 'Workshop support', image: 'pocket-platformer-01.jpg', tags: ['Other', 'Team'] },
  { id: 'secFirstUnreal', title: 'First Unreal Game', technology: 'Unreal', info: 'Unreal Engine · 3D platformer', image: 'coins5WithChar.png', tags: ['Programming', 'Solo'] },
  { id: 'secFireWater', title: 'Fire and Water', technology: 'Unity', info: 'Unity · 2D co-op platformer', image: 'fireWater.png', tags: ['Programming', 'Solo'] },
  { id: 'secCutter', title: 'Carrot Cutter', technology: 'Processing', info: 'Processing · Robotics', image: 'CarrotCutterBanana.png', tags: ['Programming', 'Other', 'Team'] },
  { id: 'secPension', title: 'Pension Schultze', technology: 'Web', info: 'Web development · Homepage', image: 'PensionSchultzeStart.png', tags: ['Programming', 'Solo'] },
  { id: 'secPortfolio', title: 'My Portfolio', technology: 'Web', info: 'Web development · Portfolio', image: 'PortfolioStart.png', tags: ['Programming', 'Solo'] }
];

function projectCard(project, { deferImage = false } = {}) {
  const card = document.createElement('a');
  card.className = 'card';
  card.innerHTML = `
    <img loading="lazy" alt="" draggable="false">
    <div><h3></h3><p></p></div>`;
  updateProjectCard(card, project, deferImage);
  return card;
}

function updateProjectCard(card, project, deferImage = false) {
  card.href = 'projects.html#' + project.id;
  const image = card.querySelector('img');
  const src = 'images/' + project.image;
  if (deferImage) image.dataset.src = src;
  else if (image.getAttribute('src') !== src) image.src = src;
  card.querySelector('h3').textContent = project.title;
  card.querySelector('p').textContent = project.info;
}
