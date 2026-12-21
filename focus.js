(() => {
  document.querySelector('.focus').innerHTML = `
    <details open><summary><h2>Skills &amp; Experience</h2></summary>
      <div class="skills">
        <div>
          <h3>Production</h3>
          <p>I break down tasks, estimate workloads with department leads and plan milestones using tools such as Miro and Taiga.</p>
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
          <p>I coordinate work across departments, clarify who’s responsible for each task and use team meetings and one-on-ones to spot where people need support.</p>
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
      <ul>
        <li>A working student role in game production or gameplay programming (currently enrolled at TU Berlin)</li>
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
