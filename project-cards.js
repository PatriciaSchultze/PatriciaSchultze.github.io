const projects = [
  { id: 'secPurrfect', title: 'Purrfect Catch', info: 'Unity · Fishing & dungeon crawler', image: 'purrfect-catch-02.jpg', tags: ['Producing', 'Team'] },
  { id: 'secDuoDash', title: 'Verdyn: Bound to Run', technology: 'Unreal', info: 'Unreal Engine · Co-op platformer', image: 'home-verdyn.jpg',
    phases: [['Programming', 'Producing', 'Team'], ['Programming', 'Solo']] },
  { id: 'secTimer', title: 'Time to Play', technology: 'Unreal', info: 'Unreal Engine · Playtime timer', image: 'time-to-play-01.jpg', tags: ['Programming', 'Solo'] },
  { id: 'secSelina', title: 'Selina: Mind at Large', technology: 'Unity', info: 'Unity · VR puzzle adventure', image: 'selina-menu.webp', tags: ['Programming', 'Team'] },
  { id: 'secMansion', title: 'Mansion of Time', technology: 'Unity', info: 'Unity · Puzzle adventure', image: 'home-mansion.jpg', tags: ['Programming', 'Producing', 'Team'] },
  { id: 'secHopsie', title: 'Hopsy Flopsy', technology: 'Unity', info: 'Unity · Mobile platformer', image: 'home-hopsy.jpg', tags: ['Programming', 'Team'] },
  { id: 'secPocket', title: 'Pocket Platformer', info: 'Level design · School workshop', image: 'pocket-platformer-01.jpg', tags: ['Other', 'Team'] },
  { id: 'secFirstUnreal', title: 'First Unreal Game', technology: 'Unreal', info: 'Unreal Engine · 3D platformer', image: 'coins5WithChar.png', tags: ['Programming', 'Solo'] },
  { id: 'secFireWater', title: 'Fire and Water', technology: 'Unity', info: 'Unity · 2D co-op platformer', image: 'fireWater.png', tags: ['Programming', 'Solo'] },
  { id: 'secCutter', title: 'Carrot Cutter', technology: 'Processing', info: 'Processing · Robotics', image: 'CarrotCutterBanana.png', tags: ['Programming', 'Other', 'Team'] },
  { id: 'secPension', title: 'Pension Schultze', technology: 'Web', info: 'Web development · Homepage', image: 'PensionSchultzeStart.png', tags: ['Programming', 'Solo'] },
  { id: 'secPortfolio', title: 'My Portfolio', technology: 'Web', info: 'Web development · Portfolio', image: 'PortfolioStart.png', tags: ['Programming', 'Solo'] }
];

function projectCard(project) {
  const card = document.createElement('a');
  card.className = 'card';
  card.href = 'projects.html#' + project.id;
  card.innerHTML = `
    <img src="images/${project.image}" loading="lazy" alt="" draggable="false">
    <div><h3>${project.title}</h3><p>${project.info}</p></div>`;
  return card;
}
