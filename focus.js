(() => {
  document.querySelector('.focus').innerHTML = `
    <details open><summary><h2>Skills &amp; Experience</h2></summary>
      <div class="skills">
        <div>
          <h3>Production</h3>
          <p>Milestone planning, task breakdowns and weekly reviews with Miro, Taiga and Codecks.</p>
        </div>
        <div>
          <h3>Programming</h3>
          <div class="skill-columns">
            <ul aria-label="Languages and web technologies">
              <li>C#</li><li>C and C++</li><li>JavaScript</li><li>HTML and CSS</li>
            </ul>
            <ul aria-label="Engines and tools">
              <li>Unity</li><li>Unreal Engine</li><li>Blueprints</li><li>Git and Perforce</li>
            </ul>
          </div>
        </div>
        <div>
          <h3>Teamwork</h3>
          <p>On Purrfect Catch, I held regular one-on-ones so people could bring up difficulties early and we could adjust the plan together.</p>
        </div>
        <div>
          <h3>Languages</h3>
          <div class="skill-columns">
            <ul aria-label="Spoken languages">
              <li>German (native)</li><li>English (fluent)</li><li>Spanish (basic)</li>
            </ul>
            <ul aria-label="Classical language qualifications">
              <li>Latin (Latinum)</li><li>Ancient Greek (Graecum)</li>
            </ul>
          </div>
        </div>
      </div>
    </details>
    <details class="opportunities" open>
      <summary><h2>What I’m Looking For</h2></summary>
      <p>I’m currently studying computer science at TU Berlin.</p>
      <ul>
        <li>A working student role in game production or gameplay programming</li>
        <li>10–20 hours per week</li>
        <li>On-site or hybrid in Berlin or Brandenburg</li>
        <li>Remote work worldwide</li>
      </ul>
    </details>
  `;
  const compact = window.matchMedia('(max-width: 720px)');
  const panels = document.querySelectorAll('.focus details');
  for (const panel of panels) {
    panel.querySelector('summary').addEventListener('click', event => {
      if (!compact.matches) event.preventDefault();
    });
  }
  function adaptLayout() {
    panels.forEach(section => {
      const summary = section.querySelector('summary');
      summary.tabIndex = compact.matches ? 0 : -1;
      summary.setAttribute('aria-disabled', String(!compact.matches));
      section.open = !compact.matches || section.matches('[data-show-opportunities] .opportunities');
    });
  }

  compact.addEventListener('change', adaptLayout);
  adaptLayout();
})();
