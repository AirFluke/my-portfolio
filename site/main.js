{
  // Blue-green release illustration: each car is a request, routed when it reaches the junction.
  const $ = id => document.getElementById(id);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const COUNT = 8, SPEED = 90, SPLIT = 0.35;
  const tracks = [$('toBlue'), $('toGreen')];
  const lengths = tracks.map(t => t.getTotalLength());
  let green = 0, timers = [], last = 0;

  // Spread choices evenly so the cars match the percentage shown.
  let owed = 0;
  const pick = () => { owed += green / 100; if (owed >= 0.999) { owed -= 1; return 1; } return 0; };

  const cars = Array.from({ length: COUNT }, (_, i) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    el.innerHTML = '<rect x="-27" y="-9" width="58" height="24" rx="7" fill="#05060a"/><rect x="-30" y="-13" width="60" height="26" rx="7" fill="#ffffff"/><rect x="-30" y="7" width="60" height="6" rx="3" fill="#b9c6dc"/><rect x="12" y="-8" width="10" height="16" rx="3" fill="#14171f"/>';
    $('cars').append(el);
    return { el, at: i / COUNT, to: 0, routed: i / COUNT > SPLIT };
  });

  const place = c => {
    const t = tracks[c.to], d = c.at * lengths[c.to];
    const a = t.getPointAtLength(d), b = t.getPointAtLength(d + 1), z = t.getPointAtLength(d - 1);
    const turn = Math.atan2(b.y - z.y, b.x - z.x) * 180 / Math.PI;
    c.el.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${turn})`);
  };

  const frame = now => {
    const step = Math.min(now - last, 50) / 1000 * SPEED / lengths[0];
    last = now;
    for (const c of cars) {
      c.at += step;
      if (c.at >= 1) { c.at -= 1; c.routed = false; }
      if (!c.routed && c.at > SPLIT) { c.to = pick(); c.routed = true; }
      place(c);
    }
    if (!still.matches) requestAnimationFrame(frame);
  };

  const shift = (pct, text) => {
    green = pct;
    $('pGreen').textContent = pct + '%';
    $('pBlue').textContent = 100 - pct + '%';
    $('lamp').setAttribute('fill', pct ? '#5ee09a' : '#4da3ff');
    $('status').textContent = text;
    $('ship').disabled = pct > 0;
    $('back').disabled = pct === 0;
    if (still.matches) for (const c of cars) { if (c.at > SPLIT) c.to = pick(); place(c); }
  };
  const stop = () => { timers.forEach(clearTimeout); timers = []; };

  $('ship').onclick = () => {
    stop();
    shift(10, 'v2 is taking 10% of traffic.');
    timers = [
      setTimeout(shift, 4000, 50, 'Healthy so far. Half of traffic is on v2.'),
      setTimeout(shift, 8000, 100, 'Release complete. v1 is on standby.')
    ];
  };
  $('back').onclick = () => { stop(); owed = 0; shift(0, 'Rolled back. All traffic is on v1.'); };

  cars.forEach(place);
  if (!still.matches) requestAnimationFrame(t => { last = t; frame(t); });
  still.addEventListener('change', () => { if (!still.matches) requestAnimationFrame(t => { last = t; frame(t); }); });
}
