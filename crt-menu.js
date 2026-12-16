(() => {
  const screen = document.querySelector('.crt-interface');
  const stage = screen.parentElement;
  const menu = screen.querySelector('.crt-menu');
  const playback = screen.querySelector('.crt-playback');
  const choices = [...menu.querySelectorAll('[data-platform]')];
  const player = playback.querySelector('.crt-player');
  const back = playback.querySelector('[data-tv-back]');
  const next = playback.querySelector('[data-tv-next]');
  const stats = screen.querySelector('.crt-stats');
  const statsBack = stats.querySelector('[data-stats-back]');
  const hourSelector = stage.querySelector('[data-hour-selector]');
  const hourOutput = stage.querySelector('.hour-control output');
  const sky = stage.querySelector('.pixel-sky');
  const songs = {spotify: spotifyHourTracks};
  let selection = 0;
  let platform;
  let previous;
  let spotifyAPI;
  let spotifyController;
  let spotifyTimer;
  let customPlayerUI;
  let selectedHour = 0;

  function tracksAtHour() {
    return songs.spotify.filter(track => track.hours[selectedHour] > 0);
  }

  // Top of sky, horizon and ground at each lighting change.
  const skyStops = [
    [0,'020309','10162b','04050b'], [5,'080c20','30283e','10101c'],
    [6,'363655','68758e','63505d'], [8,'628bc6','bad1dc','eee5de'],
    [10,'548ede','acd7ef','ffffff'], [15,'548ede','acd7ef','ffffff'],
    [17,'767599','aba3b9','977c88'], [18,'583651','746781','4b354d'],
    [19,'151328','553450','201729'], [21,'050711','171c35','070811'],
    [24,'020309','10162b','04050b']
  ];

  function lightSky(clock) {
    const end = skyStops.findIndex(stop => stop[0] > clock);
    const from = skyStops[end - 1], to = skyStops[end];
    const t = (clock - from[0]) / (to[0] - from[0]);
    const blend = t * t * (3 - 2 * t);
    ['--sky-top','--sky-edge','--sky-floor'].forEach((name, index) => {
      const channels = [0,2,4].map(offset => {
        const a = parseInt(from[index+1].slice(offset,offset+2),16);
        const b = parseInt(to[index+1].slice(offset,offset+2),16);
        return Math.round(a + (b-a)*blend);
      });
      stage.style.setProperty(name, 'rgb(' + channels.join(',') + ')');
    });
    const solarProgress = Math.min(1, Math.max(0, (clock - 6) / 12));
    const twilight = Math.max(0, 1 - Math.min(Math.abs(clock - 6), Math.abs(clock - 18)) / 2.5);
    stage.style.setProperty('--glow-x', (5 + solarProgress * 90) + '%');
    stage.style.setProperty('--twilight', (0.75 * twilight * twilight).toFixed(3));
    stage.style.setProperty('--clock-ink', clock < 6.7 || clock >= 17.5 ? '#f6f3ed' : '#252532');
  }

  function paintSky(clock, daylight, phase, altitude) {
    const w = Math.max(1, Math.round(sky.clientWidth / 3));
    const h = Math.max(1, Math.round(sky.clientHeight / 3));
    if (sky.width !== w || sky.height !== h) {
      sky.width = w;
      sky.height = h;
    }
    const ctx = sky.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    const top = stage.style.getPropertyValue('--sky-top');
    const edge = stage.style.getPropertyValue('--sky-edge');
    gradient.addColorStop(0, top);
    gradient.addColorStop(1, edge);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    const glowStrength = Number(stage.style.getPropertyValue('--twilight'));
    if (glowStrength > 0) {
      const solarPhase = Math.max(0, Math.min(1, (clock - 6) / 12));
      ctx.save();
      ctx.translate(w * (.05 + .9 * solarPhase), h * (1 - .78 * Math.sin(Math.PI * solarPhase)));
      ctx.scale(w * .65, h * .9);
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      glow.addColorStop(0, '#fff0b5');
      glow.addColorStop(.24, clock < 12 ? '#ffc990' : '#ffae58');
      glow.addColorStop(.56, clock < 12 ? '#ec969eaa' : '#e97467bb');
      glow.addColorStop(1, 'rgba(207,106,140,0)');
      ctx.fillStyle = glow;
      ctx.globalAlpha = Math.sqrt(glowStrength / .75);
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }
    const noise = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
    ctx.globalAlpha = Math.min(1, Math.max(0, 5.9 - clock, clock - 18.1));
    ctx.fillStyle = '#e0e5ff';
    for (let i = 1; i < w / 2; i++) {
      const x = Math.floor(noise(i) * w), y = Math.floor(noise(i + 415) * h);
      ctx.fillRect(x, y, 1, 1);
      if (i % 19 === 0) { ctx.fillRect(x-1,y,3,1); ctx.fillRect(x,y-1,1,3); }
    }
    ctx.globalAlpha = 1;
    const x = Math.round(w * (.05 + .9 * phase)), y = Math.round(h * (1 - .78 * altitude));
    const r = Math.max(4, Math.round(Math.min(w,h) * .085));
    ctx.fillStyle = daylight ? '#fff1b1' : '#d8dcef';
    function polygon(points, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (const point of points.slice(1)) ctx.lineTo(...point);
      ctx.closePath();
      ctx.fill();
    }
    const rim = Array.from({length: 14}, (_, i) => {
      const angle = i * Math.PI / 7;
      return [x+r*Math.cos(angle), y+r*Math.sin(angle)];
    });
    if (daylight) {
      polygon(rim, ctx.fillStyle);
    } else {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.clip();
      const surface = ctx.createRadialGradient(x-r*.32, y-r*.35, 0, x, y, r);
      surface.addColorStop(0, '#f4f1de');
      surface.addColorStop(.8, '#d6d7ce');
      surface.addColorStop(1, '#bbbfc1');
      ctx.fillStyle = surface;
      ctx.fillRect(x-r, y-r, 2*r, 2*r);
      ctx.restore();
    }
    for (let i = 0; i < 12; i++) {
      const left = (noise(i+23)*1.12-.12)*w;
      const base = (.33+.65*noise(i+79))*h;
      const width = (.09+.15*noise(i+17))*w;
      const rise = (.018+.04*noise(i+55))*h;
      const crest = [left+width*(.32+.25*noise(i)),base-rise];
      const tip = [left+width,base];
      const foot = [left+width*.62,base+rise*.23];
      ctx.globalAlpha = .35;
      polygon([[left,base],crest,foot],edge);
      polygon([crest,[left+width*.76,base-rise*.63],tip,foot],top);
    }
    ctx.globalAlpha = 1;
    // Ordered dithering on a five-bit-per-channel palette.
    const frame = ctx.getImageData(0, 0, w, h);
    const order = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    for (let row = 0; row < h; row++) {
      for (let col = 0; col < w; col++) {
        const offset = (row*w+col)*4;
        const threshold = (order[(row%4)*4+col%4]+.5)/16;
        for (let c = offset; c < offset+3; c++) {
          frame.data[c] = Math.floor(frame.data[c]*31/255+threshold)*255/31;
        }
      }
    }
    ctx.putImageData(frame, 0, 0);
  }
  function updateHour() {
    const minutes = Number(hourSelector.value);
    const clock = minutes / 60;
    lightSky(clock);
    selectedHour = Math.floor(clock);
    const time = String(selectedHour).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');
    hourOutput.value = time;
    hourSelector.style.setProperty('--hour-progress', (100 * minutes / Number(hourSelector.max)) + '%');
    stage.dispatchEvent(new Event('crt:time'));
    hourSelector.setAttribute('aria-valuetext', time);
    const daylight = clock >= 6 && clock < 18;
    const phase = ((clock + (daylight ? 18 : 6)) % 24) / 12;
    const altitude = Math.sin(Math.PI * phase);
    if (sky.clientWidth) paintSky(clock, daylight, phase, altitude);
    const hue = (clock < 12 ? 26 : 12) + (clock < 12 ? 29 : 43) * altitude;
    stage.querySelector('.crt-model').style.filter = daylight
      ? `drop-shadow(${(0.5 - phase) * 18}px 3px 10px hsl(${hue} 80% 57% / .23))`
      : '';
    if (!playback.hidden && !tracksAtHour().length && !player.querySelector('.empty-hour')) randomTrack();
  }

  new ResizeObserver(updateHour).observe(sky.parentElement);
  function select(index) {
    selection = index;
    choices.forEach((choice, i) => choice.setAttribute('aria-pressed', String(i === index)));
  }


  function stopPlayer() {
    currentRequest++;
    customPlayerUI = undefined;
    clearInterval(spotifyTimer);
    spotifyTimer = undefined;
    spotifyController?.destroy();
    spotifyController = undefined;
    player.replaceChildren();
  }

  function loadSpotify() {
    spotifyAPI ??= new Promise((resolve, reject) => {
      const script = document.createElement('script');
      window.onSpotifyIframeApiReady = resolve;
      script.src = 'https://open.spotify.com/embed/iframe-api/v1';
      script.onerror = () => reject(new Error('No se pudo cargar Spotify'));
      document.head.append(script);
      setTimeout(() => reject(new Error('Spotify no responde')), 10000);
    });
    return spotifyAPI;
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
  }

  function updateCustomPlayer(data) {
    if (!customPlayerUI) return;
    const {button, fill, elapsed, duration} = customPlayerUI;
    const isPlaying = !data.isPaused && !data.isBuffering;
    const length = (data.duration || 0) / 1000;
    const position = (data.position || 0) / 1000;
    fill.style.width = length ? `${Math.min(100, position / length * 100)}%` : '0%';
    elapsed.textContent = formatTime(position);
    duration.textContent = formatTime(length);
    button.dataset.playing = String(isPlaying);
    button.textContent = '';
    button.setAttribute('aria-label', isPlaying ? 'Pausar canción' : 'Reproducir canción');
    clearInterval(spotifyTimer);
    if (isPlaying) {
      let lastPosition = position;
      let lastTick = performance.now();
      spotifyTimer = setInterval(() => {
        if (!customPlayerUI) return;
        const current = lastPosition + (performance.now() - lastTick) / 1000;
        fill.style.width = length ? `${Math.min(100, current / length * 100)}%` : '0%';
        elapsed.textContent = formatTime(current);
      }, 300);
    }
  }

  async function playSpotify(track, request, {mount: customMount, onPlaybackUpdate, onReady} = {}) {
    try {
      const api = await loadSpotify();
      if (request !== currentRequest) return;
      const mount = customMount || document.createElement('div');
      if (!customMount) player.replaceChildren(mount);
      api.createController(mount, {
        uri: `spotify:track:${track.id}`,
        width: customMount ? '200' : '100%',
        height: '152',
      }, controller => {
        if (request !== currentRequest) {
          controller.destroy();
          return;
        }
        spotifyController = controller;
        controller.addListener('ready', () => {
          if (request !== currentRequest) return;
          if (onPlaybackUpdate) controller.addListener('playback_update', event => onPlaybackUpdate(event.data));
          controller.play();
          onReady?.(controller);
        });
      });
    } catch {
      if (request === currentRequest && !customMount) {
        const frame = document.createElement('iframe');
        frame.src = `https://open.spotify.com/embed/track/${track.id}?autoplay=1`;
        frame.title = track.title;
        frame.allow = 'autoplay; encrypted-media; picture-in-picture';
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        player.replaceChildren(frame);
      }
    }
  }

  function showYouTubeStyleTrack(track, request) {
    const card = document.createElement('article');
    card.className = 'youtube-track';
    card.style.position = 'relative';
    const cover = document.createElement('div');
    cover.className = 'youtube-track-cover';
    cover.setAttribute('aria-hidden', 'true');
    const artwork = document.createElement('img');
    artwork.alt = '';
    cover.append(artwork);
    fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(`https://open.spotify.com/track/${track.id}`)}`)
      .then(response => response.ok ? response.json() : null)
      .then(data => { if (data?.thumbnail_url) artwork.src = data.thumbnail_url; })
      .catch(() => {});

    const metadata = document.createElement('div');
    metadata.className = 'youtube-track-meta';
    const source = document.createElement('span');
    source.textContent = 'YouTube';
    const title = document.createElement('h3');
    title.textContent = track.title;
    const artist = document.createElement('p');
    artist.textContent = track.artist;
    metadata.append(source, title, artist);

    const controls = document.createElement('div');
    controls.className = 'youtube-track-controls';
    const progress = document.createElement('div');
    progress.className = 'youtube-track-progress';
    const fill = document.createElement('i');
    progress.append(fill);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'youtube-track-toggle';
    button.textContent = '…';
    button.disabled = true;
    button.setAttribute('aria-label', 'Cargando canción de Spotify');
    button.addEventListener('click', () => spotifyController?.togglePlay());
    controls.append(progress, button);
    const time = document.createElement('div');
    time.className = 'youtube-track-time';
    const elapsed = document.createElement('span');
    elapsed.textContent = '0:00';
    const duration = document.createElement('span');
    duration.textContent = '0:00';
    time.append(elapsed, duration);
    metadata.append(controls, time);

    const audioMount = document.createElement('div');
    audioMount.className = 'spotify-audio-source';
    audioMount.setAttribute('aria-hidden', 'true');
    audioMount.inert = true;
    const embedMount = document.createElement('div');
    audioMount.append(embedMount);
    card.append(cover, metadata, audioMount);
    player.replaceChildren(card);
    customPlayerUI = {button, fill, elapsed, duration};
    playSpotify(track, request, {
      mount: embedMount,
      onPlaybackUpdate: updateCustomPlayer,
      onReady: () => {
        if (request === currentRequest) button.disabled = false;
      },
    });
  }

  let currentRequest = 0;
  function randomTrack() {
    const available = tracksAtHour();
    const pool = available.filter(track => track.id !== previous);
    const choicesForHour = pool.length ? pool : available;
    const track = choicesForHour[Math.floor(Math.random() * choicesForHour.length)];
    if (!track) {
      stopPlayer();
      playback.dataset.platform = platform;
      playback.querySelector('h2').textContent = '';
      const message = document.createElement('p');
      message.className = 'empty-hour';
      message.textContent = 'Sin escuchas registradas en esta hora';
      player.append(message);
      return;
    }
    previous = track.id;
    stopPlayer();
    currentRequest = Date.now() + Math.random();
    const request = currentRequest;
    playback.dataset.platform = platform;
    playback.querySelector('h2').textContent = platform === 'youtube'
      ? `YOUTUBE · ${String(selectedHour).padStart(2, '0')}:00`
      : track.title;
    if (platform === 'spotify') playSpotify(track, request);
    else showYouTubeStyleTrack(track, request);
  }

  function confirm() {
    if (choices[selection].dataset.platform === 'stats') {
      if (!stage.inert) showStats();
      return;
    }
    platform = choices[selection].dataset.platform;
    menu.hidden = true;
    playback.hidden = false;
    randomTrack();
    back.focus({preventScroll: true});
  }

  const drive = stats.querySelector('.crt-drive');
  const driveNext = stats.querySelector('[data-drive-next]');
  const driveCompare = stats.querySelector('[data-drive-compare]');
  const driveChart = stats.querySelector('.crt-chart');
  const driveSummary = stats.querySelector('[data-stats-summary]');
  const driveTitle = stats.querySelector('h2');
  const driveTracks = [records, spotifyHourTracks];
  const platformNames = ['YouTube', 'Spotify'];
  const driveHud = stats.querySelector('.drive-hud');
  const driveClock = stats.querySelector('[data-drive-clock]');
  const driveTimelineControls = stats.querySelector('[data-drive-timeline]');
  const driveSlider = stats.querySelector('#drive-time');
  const driveHourRange = stats.querySelector('[data-drive-hour-range]');
  const driveCreator = stats.querySelector('[data-drive-creator]');
  const driveGenre = stats.querySelector('[data-drive-genre]');
  const driveTrackCard = stats.querySelector('[data-drive-track]');
  const driveMetrics = stats.querySelector('[data-drive-metrics]');
  const driveSong = stats.querySelector('[data-drive-song]');
  const driveArtist = stats.querySelector('[data-drive-artist]');
  const driveCover = stats.querySelector('[data-drive-cover]');
  const driveAudio = stats.querySelector('[data-drive-audio]');
  const driveArtwork = new Map();
  const millisecondsPerHour = 5000;
  const fastMillisecondsPerHour = 2000;
  const fastStartHour = 1;
  const fastEndHour = 9;
  const home = [55,52], station = [40,77], campusStation = [293,131];
  const university = [298,111];
  const toStation = [home,[55,59],[49,64],[38,72],station];
  const longitudePerUnit = .0449 / 253;
  const latitudePerUnit = .0077 / 54;
  const mapPoint = (longitude, latitude) => [
    station[0] + (longitude - 2.13083) / longitudePerUnit,
    station[1] + (41.38389 - latitude) / latitudePerUnit
  ];
  const metro = [
    station,[47,94],[57,99],[85,89],[91,89],
    mapPoint(2.15030,41.37517), // Espanya
    mapPoint(2.15988,41.37516), // Poble Sec
    mapPoint(2.16861,41.37472), // Paral·lel
    mapPoint(2.1718,41.37445),
    mapPoint(2.1740,41.37505),
    campusStation
  ];
  const toCampus = [campusStation,[298,126],[294,119],university];
  // Gym arrival on the grey roof of L'Illa in the 720 × 565 orthophoto.
  const gym = mapPoint(2.094 + .120 * 253 / 720, 41.421 - .071 * 252 / 565);
  const toGym = [home,[64,52],[69,47],[67,44],gym];
  const universityDeparture = 9;
  const universityArrival = 9.5;
  const universityEnd = 13.5;
  const homeAfterUniversity = 14;
  const gymDeparture = 18;
  const gymArrival = gymDeparture + 5 / 60;
  const gymEnd = 20;
  const homeAfterGym = gymEnd + 5 / 60;
  const route = [
    [0, universityDeparture, [home]],
    [universityDeparture, universityDeparture + 4 / 60, toStation],
    [universityDeparture + 4 / 60, universityArrival - 3 / 60, metro],
    [universityArrival - 3 / 60, universityArrival, toCampus],
    [universityArrival, universityEnd, [university]],
    [universityEnd, universityEnd + 3 / 60, [...toCampus].reverse()],
    [universityEnd + 3 / 60, homeAfterUniversity - 4 / 60, [...metro].reverse()],
    [homeAfterUniversity - 4 / 60, homeAfterUniversity, [...toStation].reverse()],
    [homeAfterUniversity, gymDeparture, [home]],
    [gymDeparture, gymArrival, toGym],
    [gymArrival, gymEnd, [gym]],
    [gymEnd, homeAfterGym, [...toGym].reverse()],
    [homeAfterGym, 24, [home]]
  ];
  const isMetroPath = path => path === metro || path[0] === campusStation && path.at(-1) === station;
  let millisecondsPerDay = 0;
  const driveTimeline = route.flatMap(([start, end, path]) => {
    const boundaries = [start, ...[fastStartHour, fastEndHour].filter(hour => hour > start && hour < end), end];
    return boundaries.slice(0, -1).map((hour, index) => {
      const next = boundaries[index + 1];
      const gymWalk = path.length > 1 && (path[0] === gym || path.at(-1) === gym);
      const quickStop = path.length === 1 && (path[0] === home || path[0] === university);
      const earlyMorning = hour >= fastStartHour && hour < fastEndHour;
      const rate = isMetroPath(path) ? 12000 : gymWalk ? 36000 : path.length > 1 ? 20000
        : quickStop || earlyMorning ? fastMillisecondsPerHour : millisecondsPerHour;
      const begins = millisecondsPerDay;
      millisecondsPerDay += (next - hour) * rate;
      return {hour, rate, begins, ends: millisecondsPerDay};
    });
  });
  const startHour = 7;
  function driveTimeAt(hour) {
    const segment = driveTimeline.findLast(entry => entry.hour <= hour);
    return segment.begins + (hour - segment.hour) * segment.rate;
  }

  const openingTime = driveTimeAt(startHour);

  function driveHourAt(time) {
    const withinDay = time % millisecondsPerDay;
    const segment = driveTimeline.find(({ends}) => withinDay < ends);
    return segment.hour + (withinDay - segment.begins) / segment.rate;
  }

  // Editorial estimates based on the creator's usual genre. Unrecognized creators stay unclassified.
  const creatorsByGenre = {
    'Rap / trap': 'Cruzzi|Cruz Cafuné|YSY A|Enry-K|Eladio Carrion|Eladio Carrión|Duki|Paco Amoroso|Kidd Keo|LEÏTI|Milo J|50 Cent|Delaossa|Drake|ABHIR|Locoplaya|Alemán|Trueno|Kanye West|S Moreno|Yung Beef|Oney1|Elio Toffana|Fntxy|2Pac|l0rna|Bhavi|Esbabyface|WEST DUBAI|PXXR GVNG|Munic HB|Eminem|Space Hammu|DMX|The Notorious B.I.G.|Pablo Chill-E|Wildchild|Gera MX|Sainté|Skepta|Ben Yart|Beny Jr|Central Cee|Dave|Kendrick Lamar|Mac Miller|J. Cole|Future|Travis Scott|Juicy Bae|8belial|Ladof|S.Gere|Xiyo',
    'Reguetón / pop urbano': 'Bad Bunny|Lucho RK|Mora|Quevedo|La Pantera|CA7RIEL & Paco Amoroso|ca7rielypacoVEVO|Aissa|Arcángel|Maikel Delacalle|Feid|Alvaro Diaz|Rauw Alejandro|Ovi|Daddy Yankee|Don Patricio|Tainy|J Balvin|Karol G|Anuel AA|Myke Towers|Jhayco|Nicky Jam|Dei V|Omar Courtz',
    'R&B / soul': 'D.Valentino|Rels B|James Brown|Ray Charles|Thee Sacred Souls|DaptoneRecords|The Emotions|Gladys Knight & The Pips|SZA|Frank Ocean|Brent Faiyaz|D’Angelo',
    'Electrónica / house': 'Fred again..|Fred again . .|Chloé Caillet|Andronicus|Prospa|Mochakk|Daft Punk|Disclosure|Bicep|Overmono|Four Tet|Jamie xx|Kaytranada|Peggy Gou|DJ Seinfeld|LEONA Music Italy|CRIS DJ MUSICA',
    'Pop alternativo': 'rusowsky|DELLAFUENTE|C. Tangana|Abrildefresa|Ralphie Choo|Judeline|Sen Senra|Rosalía|Nathy Peluso',
    'Regional mexicano': 'Natanael Cano|Peso Pluma|Junior H|Fuerza Regida'
  };
  const normalizeCreator = name => name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
  const genreByCreator = new Map(Object.entries(creatorsByGenre).flatMap(([genre, names]) =>
    names.split('|').map(name => [normalizeCreator(name), genre])
  ));
  function estimateGenre(track) {
    if (track.genre?.trim()) return track.genre.trim();
    const explicit = [
      [/\b(?:deep house|techno|drum and bass|garage house)\b/i, 'Electrónica / house'],
      [/\b(?:freestyle|cypher|boom bap|trap type beat)\b/i, 'Rap / trap'],
      [/\b(?:salsa colombiana|salsa brava)\b/i, 'Salsa']
    ];
    const tagged = explicit.find(([pattern]) => pattern.test(track.title));
    return tagged?.[1] || genreByCreator.get(normalizeCreator(track.artist || track.channel || ''));
  }

  const hourlyTracks = Array.from({length: 24}, (_, hour) =>
    driveTracks.map(tracks => tracks.filter(track => track.hours[hour] > 0)
      .sort((a, b) => b.hours[hour] - a.hours[hour]))
  );
  let driveTime = openingTime;
  let leg = 0;
  let elapsed = 0;
  let legStartTime = openingTime;
  let legProgress = 0;
  let lastFrame;
  let playing = false;
  let driveClockHour = 0;
  let driveFrame = 0;
  let comparing = false;
  let comparisonText = '';
  let displayedHour = -1;
  const trackInterval = 4000;
  let trackSlot = -1;
  let scheduledTrack;
  let activeTrack;
  let audioRequest = 0;
  let driveSpotify;

  const mapTexture = document.createElement('canvas');
  const aerialMap = new Image();
  aerialMap.src = 'assets/graficos/barcelona-orto-hd.jpg';
  aerialMap.addEventListener('load', () => {
    mapTexture.width = aerialMap.naturalWidth;
    mapTexture.height = aerialMap.naturalHeight;
    const textureContext = mapTexture.getContext('2d');
    textureContext.filter = 'saturate(.58) sepia(.17) contrast(1.09) brightness(.89)';
    textureContext.drawImage(aerialMap, 0, 0);
    if (!stats.hidden && !comparing) drawDrive(driveClockHour, legProgress);
  });

  const pedestrianSheet = new Image();
  pedestrianSheet.src = 'assets/graficos/personaje-rizos.png';
  pedestrianSheet.addEventListener('load', () => {
    if (!stats.hidden && !comparing) drawDrive(driveClockHour, legProgress);
  });

  function drawPedestrian(ctx, phase) {
    const stride = Math.sin(phase) * 1.65;
    function facet(color, points) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (const point of points.slice(1)) ctx.lineTo(...point);
      ctx.closePath();
      ctx.fill();
    }

    facet('#20252666',[[-6,-2],[-2,-3],[4,-2],[6,1],[4,4],[-3,4],[-6,2]]);
    for (const side of [-1,1]) {
      const foot = -4.8 + side * stride;
      const arm = -.7 - side * stride * .7;
      ctx.save();
      ctx.scale(1,side);
      facet('#3c465c',[[foot-1,1],[.2,1],[0,2.4],[foot,2.7],[foot-1.3,2]]);
      facet('#ddd2b8',[[foot-1.7,1],[foot-.2,.9],[foot+.5,1.8],[foot,2.8],[foot-1.4,2.6]]);
      facet('#914941',[[arm-1.4,2.2],[arm+1,2.2],[arm+1.9,3.8],[arm-.6,4.2]]);
      facet('#c77864',[[arm-.6,2.3],[arm+1,2.2],[arm+1.9,3.8],[arm+.25,3.45]]);
      facet('#d9a876',[[arm+1.4,3.45],[arm+2.35,3.5],[arm+2.4,4.2],[arm+1.45,4.45]]);
      ctx.restore();
    }

    facet('#aa554c',[[-3,-2],[-1.2,-2.8],[2,-2.65],[3,-.4],[2.5,2.45],[-1.15,2.8],[-3,1.7]]);
    facet('#dc8068',[[-1.2,-2.8],[2,-2.65],[3,-.4],[.4,.15],[-1.8,-1.15]]);
    facet('#c36b59',[[.4,.15],[3,-.4],[2.5,2.45],[-1.15,2.8],[-1.8,1.2]]);
    facet('#343940',[[-3.4,-1.65],[-1.1,-2.15],[.3,-1.2],[.4,1.15],[-1.25,2.05],[-3.45,1.45]]);
    facet('#68716c',[[-3.4,-1.65],[-1.1,-2.15],[-.65,-1.2],[-.9,.85],[-3.45,1.45]]);
    facet('#89877b',[[-2.8,-1.45],[-1.55,-1.66],[-1.35,-1.25],[-2.55,-1.02]]);

    facet('#4b382d',[[1.55,-1.8],[3.1,-2.65],[5.1,-2.2],[6.05,-.8],[5.95,1.1],[4.8,2.5],[2.55,2.3],[1.35,1]]);
    facet('#76543c',[[1.55,-1.8],[3.1,-2.65],[5.1,-2.2],[4.55,-.4],[2.45,.25]]);
    facet('#bc8867',[[4.55,-.4],[5.1,-2.2],[6.05,-.8],[5.95,1.1],[4.8,2.5],[4.7,1.25]]);
    facet('#b97e58',[[5.1,-1.4],[6.05,-.8],[5.95,1.1],[5.3,.65]]);
    for (const [cx,cy] of [[2.3,-1.65],[3.5,-1.8],[4.5,-1.25],[2.25,0],[3.45,-.35],[2.65,1.35],[4,.95]]) {
      facet('#211c1b',[[cx-.75,cy-.2],[cx-.28,cy-.8],[cx+.55,cy-.65],
        [cx+.78,cy+.15],[cx+.28,cy+.7],[cx-.55,cy+.55]]);
      facet('#47332b',[[cx-.5,cy-.35],[cx-.18,cy-.62],[cx+.36,cy-.43],[cx+.06,cy-.15]]);
    }
    ctx.lineWidth = .4;
    ctx.strokeStyle = '#efd191';
    for (const side of [-1,1]) {
      facet('#ad7352',[[4.75,side*1.65],[5.55,side*1.65],[5.55,side*2.35],[4.9,side*2.45]]);
      ctx.beginPath();
      ctx.ellipse(5.18,side*2.45,.53,.73,0,0,Math.PI*2);
      ctx.stroke();
    }
  }

  new ResizeObserver(() => {
    if (!stats.hidden && !comparing) drawDrive(driveClockHour, legProgress);
  }).observe(drive);
  function drawMapMarkers(ctx, x, y) {
    // Mark destinations without painting over their photographed roofs.
    ctx.lineJoin = 'round';
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = '#282622';
    ctx.fillStyle = '#d5c7aa';
    if (Math.hypot(university[0]-x, university[1]-y) <= 22) {
      const [ux,uy] = university;
      ctx.beginPath();
      ctx.moveTo(ux-5,uy-10);
      ctx.lineTo(ux,uy-13);
      ctx.lineTo(ux+5,uy-10);
      ctx.lineTo(ux+2.5,uy-8.5);
      ctx.lineTo(ux+2.5,uy-7);
      ctx.lineTo(ux,uy-6);
      ctx.lineTo(ux-2.5,uy-7);
      ctx.lineTo(ux-2.5,uy-8.5);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
    }
    for (const [point, isHome] of [[home,true],[gym,false]]) {
      const [bx,by] = point;
      if (Math.hypot(bx-x, by-y) > 22) continue;
      ctx.save();
      ctx.translate(bx,by-9);
      ctx.beginPath();
      if (isHome) {
        ctx.moveTo(-4,0);
        ctx.lineTo(0,-4);
        ctx.lineTo(4,0);
        ctx.lineTo(3,0);
        ctx.lineTo(3,3);
        ctx.lineTo(-3,3);
        ctx.lineTo(-3,0);
        ctx.closePath();
      } else {
        ctx.rect(-4,-2.5,2,5);
        ctx.rect(-2,-.7,4,1.4);
        ctx.rect(2,-2.5,2,5);
      }
      ctx.stroke();
      ctx.fill();
      if (isHome) { ctx.fillStyle = '#202725'; ctx.fillRect(-1,1,2,2); }
      ctx.restore();
    }
    for (const [mx,my] of [station,campusStation]) {
      ctx.save();
      ctx.translate(mx,my-9);
      ctx.beginPath();
      ctx.moveTo(0,-5);
      ctx.lineTo(7,0);
      ctx.lineTo(0,5);
      ctx.lineTo(-7,0);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
      ctx.fillStyle = '#202725';
      ctx.font = 'bold 7px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('M',0,0);
      ctx.restore();
    }
  }

  function driveLight(hour) {
    const fade = (start, end) => {
      const t = Math.max(0, Math.min(1, (hour - start) / (end - start)));
      return t * t * (3 - 2 * t);
    };
    return {
      night: 1 - fade(5, 8) + fade(18, 21),
      day: fade(7, 10) - fade(16, 19.5),
      dawn: fade(5, 6.75) - fade(6.75, 9),
      dusk: fade(16.5, 18.5) - fade(18.5, 21)
    };
  }

  function smoothMetroPath(path) {
    const points = [path[0]];
    const mix = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
    for (let i = 1; i < path.length - 1; i++) {
      const corner = path[i];
      const entry = mix(corner, path[i - 1], .23);
      const exit = mix(corner, path[i + 1], .23);
      for (let step = 0; step <= 8; step++) {
        const t = step / 8;
        points.push(mix(mix(entry, corner, t), mix(corner, exit, t), t));
      }
    }
    return [...points, path.at(-1)];
  }

  const smoothMetro = smoothMetroPath(metro);
  const smoothMetroReturn = [...smoothMetro].reverse();

  function drawDrive(hour, progress) {
    if (drive.clientWidth && drive.clientHeight) {
      const ratio = drive.clientWidth / drive.clientHeight;
      const width = Math.round(ratio >= 1 ? 720 * ratio : 720);
      const height = Math.round(ratio >= 1 ? 720 : 720 / ratio);
      if (drive.width !== width || drive.height !== height) {
        drive.width = width;
        drive.height = height;
      }
    }
    const ctx = drive.getContext('2d');
    const routePath = route[leg][2];
    const onMetro = isMetroPath(routePath);
    const path = onMetro ? (routePath === metro ? smoothMetro : smoothMetroReturn) : routePath;
    const distances = path.slice(1).map(([x,y], i) => Math.hypot(x-path[i][0], y-path[i][1]));
    const length = distances.reduce((sum, distance) => sum + distance, 0);
    function pointAt(distance) {
      let segment = 0;
      while (segment < distances.length - 1 && distance >= distances[segment]) {
        distance -= distances[segment++];
      }
      const [x0, y0] = path[segment];
      const [x1, y1] = path[segment + 1] || [x0, y0];
      const fraction = distance / (distances[segment] || 1);
      return [x0 + (x1 - x0) * fraction, y0 + (y1 - y0) * fraction];
    }
    const t = Math.max(0, Math.min(1, progress));
    const distance = length * (onMetro ? .72 * t + .28 * t * t * (3 - 2 * t) : t);
    const [x, y] = pointAt(distance);
    const [ax, ay] = pointAt(Math.max(0, distance - 2));
    const [bx, by] = pointAt(Math.min(length, distance + 2));
    const rect = (color, x, y, w, h) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    };
    ctx.save();
    const zoom = 1.65 * Math.min(drive.width, drive.height) / 180;
    ctx.translate(drive.width / 2, drive.height / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-x, -y);
    rect('#788172', -100, -100, 550, 400);
    if (aerialMap.naturalWidth) {
      // Register the orthophoto against Les Corts and Drassanes in scene coordinates.
      const left = station[0] + (2.094 - 2.13083) / longitudePerUnit;
      const top = station[1] + (41.38389 - 41.421) / latitudePerUnit;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(mapTexture, left, top, .120 / longitudePerUnit, .071 / latitudePerUnit);
    }
    ctx.font = 'bold 4px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e2ffca';
    for (const [name, px, py] of [
      ['LES CORTS',34,48], ['L’ILLA DIAGONAL',gym[0],gym[1]-13], ['SANTS ESTACIÓ',90,121],
      ['EIXAMPLE',172,59], ['EL RAVAL',274,105], ['MONTJUÏC',224,187], ['PORT VELL',335,155]
    ]) ctx.fillText(name,px,py);
    for (const [px,py] of [[18,138],[53,142],[134,145],[247,146]]) {
      rect('#7f909c',px,py,8,3);
      rect('#3f505e',px+3,py,3,3);
    }
    const {night, day, dawn, dusk} = driveLight(hour);
    ctx.save();
    ctx.resetTransform();
    const {width, height} = drive;
    rect(`rgba(8,15,37,${.57 * night})`, 0, 0, width, height);

    const spread = Math.max(width, height);
    const lights = [
      [.52, .33, .85, '255,248,221', .2 * day],
      [.03, .32, .76, '255,189,135', .54 * dawn],
      [.97, .38, .78, '255,129,69', .59 * dusk],
      [.68, .14, .7, '117,158,225', .19 * night]
    ];
    ctx.globalCompositeOperation = 'screen';
    for (const [lightX, lightY, radius, color, strength] of lights) {
      if (!strength) continue;
      const light = ctx.createRadialGradient(width * lightX, height * lightY, 0,
        width * lightX, height * lightY, spread * radius);
      light.addColorStop(0, `rgba(${color},${strength})`);
      light.addColorStop(.48, `rgba(${color},${strength * .48})`);
      light.addColorStop(1, `rgba(${color},0)`);
      rect(light, 0, 0, width, height);
    }
    ctx.globalCompositeOperation = 'source-over';
    const edge = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * .24,
      width / 2, height / 2, Math.hypot(width, height) / 2);
    edge.addColorStop(0, 'rgba(11,17,36,0)');
    edge.addColorStop(1, `rgba(11,17,36,${.10 + .29 * night + .08 * dusk})`);
    rect(edge, 0, 0, width, height);
    ctx.restore();
    ctx.save();
    drawMapMarkers(ctx,x,y);
    ctx.restore();
    ctx.translate(x,y);
    const heading = path.length > 1 ? Math.atan2(by-ay,bx-ax) : -Math.PI/2;
    if (onMetro) {
      ctx.rotate(heading);

      ctx.save();
      ctx.scale(.59,.51);
      rect('#28302b66',-10,-2,21,5);
      ctx.beginPath();
      ctx.moveTo(-12,-1.7);
      ctx.lineTo(-9.8,-4);
      ctx.lineTo(9.8,-4);
      ctx.lineTo(12,-1.7);
      ctx.lineTo(12,1.7);
      ctx.lineTo(9.8,4);
      ctx.lineTo(-9.8,4);
      ctx.lineTo(-12,1.7);
      ctx.closePath();
      ctx.fillStyle = '#a4a19a';
      ctx.fill();
      ctx.clip();

      // Broad roof and side facets, with the red cab wrapping around the nose.
      rect('#d5d0c4',-12,-4,24,2.1);
      rect('#bcb7aa',-12,-1.9,24,3.8);
      rect('#6e726e',-12,3,24,1);
      rect('#9e3e32',-11,-3.7,22,.55);
      rect('#9e3e32',-11,2.65,22,.45);
      for (const carriage of [-10.5,-4.5,1.5]) {
        rect('#4e514f',carriage,-2.8,4.7,.8);
        rect('#434743',carriage,1.95,4.7,.8);
        rect('#cbc7b9',carriage+2,-2.8,.65,.8);
        rect('#b4aea2',carriage+2,1.95,.65,.8);
        rect('#777a73',carriage+1,-.8,2.5,1.6);
        rect('#a9a69a',carriage+1,-.8,2.5,.4);
      }
      rect('#a43e32',7.5,-4,4.5,8);
      rect('#c15b47',7.5,-4,2,2);
      ctx.beginPath();
      ctx.moveTo(9,-2.4);
      ctx.lineTo(11.25,-1.65);
      ctx.lineTo(11.25,1.65);
      ctx.lineTo(9,2.4);
      ctx.closePath();
      ctx.fillStyle = '#282c2d';
      ctx.fill();
      rect('#8d9692',9.4,-1.3,.55,2.6);
      rect('#d7ceaa',11.1,-1.5,.7,.65);
      rect('#d7ceaa',11.1,.85,.7,.65);
      ctx.restore();
    } else if (path.length > 1) {
      if (pedestrianSheet.naturalWidth) {
        const frame = Math.floor(elapsed / 120) % 6;
        const frameStart = Math.round(frame * pedestrianSheet.naturalWidth / 6);
        const frameWidth = Math.round((frame + 1) * pedestrianSheet.naturalWidth / 6) - frameStart;
        const height = 17;
        const width = height * frameWidth / pedestrianSheet.naturalHeight;
        ctx.scale(Math.cos(heading) < -0.01 ? -1 : 1, 1);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(pedestrianSheet, frameStart, 0,
          frameWidth, pedestrianSheet.naturalHeight, -width/2,-height+1,width,height);
      } else {
        ctx.rotate(heading);
        drawPedestrian(ctx, elapsed * Math.PI * 2 / 720);
      }
    }
    ctx.restore();
  }

  function stopDriveAudio() {
    audioRequest++;
    driveSpotify?.destroy();
    driveSpotify = undefined;
    activeTrack = undefined;
    driveAudio.replaceChildren();
    driveAudio.hidden = true;
  }

  async function syncDriveAudio() {
    const {track, source} = scheduledTrack || {};
    const key = track && source + ':' + track.id;
    if (!key) {
      stopDriveAudio();
      return;
    }
    if (activeTrack === key) return;
    if (source === 1 && driveSpotify) {
      activeTrack = key;
      driveSpotify.loadUri('spotify:track:' + track.id);
      driveSpotify.play();
      return;
    }
    stopDriveAudio();
    activeTrack = key;
    driveAudio.hidden = false;
    const request = audioRequest;
    if (source === 0) {
      const frame = document.createElement('iframe');
      frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(track.id) + '?autoplay=1&playsinline=1';
      frame.title = track.title;
      frame.allow = 'autoplay; encrypted-media';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      driveAudio.append(frame);
      return;
    }
    try {
      const api = await loadSpotify();
      if (request !== audioRequest) return;
      const mount = document.createElement('div');
      driveAudio.append(mount);
      api.createController(mount, {uri: 'spotify:track:' + track.id, width: '200', height: '152'}, controller => {
        if (request !== audioRequest) {
          controller.destroy();
          return;
        }
        driveSpotify = controller;
        controller.addListener('ready', () => {
          if (request === audioRequest) controller.play();
        });
      });
    } catch {
      if (request === audioRequest) {
        driveAudio.hidden = true;
        driveArtist.textContent += ' · Audio no disponible';
      }
    }
  }

  async function renderDriveTrack(selection) {
    const {track, source} = selection || {};
    driveSong.textContent = track?.title || 'Sin escuchas en esta hora';
    driveArtist.textContent = track?.artist || track?.channel || '';
    driveCover.hidden = true;
    driveCover.removeAttribute('src');
    if (!track) return;
    let url = 'https://i.ytimg.com/vi/' + encodeURIComponent(track.id) + '/hqdefault.jpg';
    if (source === 1) {
      if (!driveArtwork.has(track.id)) {
        const trackUrl = 'https://open.spotify.com/track/' + track.id;
        driveArtwork.set(track.id, fetch('https://open.spotify.com/oembed?url=' + encodeURIComponent(trackUrl))
          .then(response => response.ok ? response.json() : null)
          .then(data => data?.thumbnail_url)
          .catch(() => undefined));
      }
      url = await driveArtwork.get(track.id);
    }
    if (selection !== scheduledTrack || !url) return;
    driveCover.onload = () => { if (selection === scheduledTrack) driveCover.hidden = false; };
    driveCover.onerror = () => { driveCover.hidden = true; };
    driveCover.src = url;
  }

  function renderDrive({preview = false} = {}) {
    const clock = driveHourAt(driveTime);
    driveClockHour = clock;
    const driveHour = Math.floor(clock);
    const minuteOfDay = Math.min(1439, Math.floor(clock * 60 + 1e-8));
    const minute = minuteOfDay % 60;
    const timeLabel = String(driveHour).padStart(2, '0') + ':' + String(minute).padStart(2, '0');
    if (driveClock.textContent !== timeLabel) {
      driveClock.textContent = timeLabel;
      driveSlider.value = minuteOfDay;
      driveSlider.setAttribute('aria-valuetext', timeLabel);
    }
    const nextLeg = route.findIndex(([, end]) => clock < end);
    if (leg !== nextLeg) legStartTime = driveTime;
    leg = nextLeg;
    const [start, end] = route[leg];
    elapsed = driveTime - legStartTime;
    legProgress = (clock - start) / (end - start);
    if (displayedHour !== driveHour) {
      displayedHour = driveHour;
      const tracksThisHour = hourlyTracks[driveHour];
      const creators = new Map();
      const genres = new Map();
      for (const track of tracksThisHour.flat()) {
        const name = track.artist || track.channel;
        const count = track.hours[driveHour];
        if (name) creators.set(name, (creators.get(name) || 0) + count);
        const genre = estimateGenre(track);
        if (genre) genres.set(genre, (genres.get(genre) || 0) + count);
      }
      const top = [...creators].sort((a, b) => b[1] - a[1])[0];
      const topGenre = [...genres].sort((a, b) => b[1] - a[1])[0];
      driveGenre.textContent = topGenre?.[0] || 'Sin datos';
      const from = String(driveHour).padStart(2, '0');
      const to = String((driveHour + 1) % 24).padStart(2, '0');
      driveHourRange.textContent = from + ':00–' + to + ':00';
      driveCreator.textContent = top ? 'Artista top: ' + top[0] : 'Sin escuchas';
      const counts = tracksThisHour.map(tracks => tracks.reduce((sum, track) => sum + track.hours[driveHour], 0));
      const total = counts[0] + counts[1];
      const youtubePercent = total ? Math.round(100 * counts[0] / total) : 0;
      const percentages = [youtubePercent, total ? 100 - youtubePercent : 0];
      driveMetrics.replaceChildren(...counts.map((count, index) => {
        const percent = percentages[index];
        const row = document.createElement('div');
        row.className = 'drive-share';
        row.dataset.source = platformNames[index].toLowerCase();
        const label = document.createElement('span');
        label.textContent = platformNames[index];
        const value = document.createElement('strong');
        value.textContent = percent + '%';
        const meter = document.createElement('div');
        meter.className = 'drive-meter';
        meter.setAttribute('aria-hidden', 'true');
        const fill = document.createElement('div');
        fill.style.width = percent + '%';
        meter.append(fill);
        const plays = document.createElement('small');
        plays.textContent = count.toLocaleString('es-ES') + ' escuchas';
        row.append(label, value, meter, plays);
        return row;
      }));
    }
    const currentSlot = Math.floor((driveTime - openingTime) / trackInterval);
    if (!preview && trackSlot !== currentSlot) {
      trackSlot = currentSlot;
      const candidates = hourlyTracks[driveHour].flatMap((tracks, source) =>
        tracks.map(track => ({track, source})));
      const alternatives = candidates.filter(({track, source}) =>
        track.id !== scheduledTrack?.track.id || source !== scheduledTrack?.source);
      const pool = alternatives.length ? alternatives : candidates;
      const next = pool[Math.floor(Math.random() * pool.length)];
      if (trackSlot === 0 || next?.track.id !== scheduledTrack?.track.id || next?.source !== scheduledTrack?.source) {
        scheduledTrack = next;
        renderDriveTrack(scheduledTrack);
        if (playing) syncDriveAudio();
      }
    }
    drawDrive(driveClockHour, legProgress);
  }

  const driveSketch = typeof window.p5 === 'function' ? new window.p5(sketch => {
    sketch.setup = () => {
      sketch.noCanvas();
      if (!playing) sketch.noLoop();
    };
    sketch.draw = () => tickDrive(performance.now());
  }) : null;

  function tickDrive(now) {
    if (!playing) return;
    if (driveSlider.matches(':active')) {
      lastFrame = undefined;
    } else {
      if (lastFrame !== undefined) driveTime += now - lastFrame;
      lastFrame = now;
      renderDrive();
    }
    if (!driveSketch) driveFrame = requestAnimationFrame(tickDrive);
  }

  function setDrivePlaying(value) {
    cancelAnimationFrame(driveFrame);
    playing = value;
    lastFrame = undefined;
    driveNext.textContent = playing ? 'Pausa' : 'Play';
    driveNext.setAttribute('aria-label', playing ? 'Pausar recorrido' : 'Reproducir recorrido');
    if (playing) syncDriveAudio();
    if (driveSketch) {
      if (playing) driveSketch.loop();
      else driveSketch.noLoop();
    } else if (playing) {
      driveFrame = requestAnimationFrame(tickDrive);
    }
  }

  function toggleDriveComparison() {
    comparing = !comparing;
    drive.hidden = comparing;
    driveHud.hidden = comparing;
    driveTrackCard.hidden = comparing;
    driveChart.hidden = !comparing;
    driveTimelineControls.hidden = comparing;
    driveCompare.setAttribute('aria-pressed', String(comparing));
    if (comparing) {
      setDrivePlaying(false);
      stopDriveAudio();
      driveTitle.textContent = 'Escuchas por hora';
      driveSummary.textContent = comparisonText;
    } else {
      driveTitle.textContent = 'Recorrido de un día';
      renderDrive();
    }
  }

  let statsZoom;
  const statsLoading = document.createElement('p');
  statsLoading.className = 'crt-stats-loading';
  statsLoading.innerHTML = '<span>loading</span><span class="crt-loading-bars" aria-hidden="true"><i></i><i></i><i></i></span>';
  statsLoading.setAttribute('role', 'status');

  async function showStats() {
    const datasets = [records, spotifyHourTracks].map(tracks => {
      const hours = Array(24).fill(0);
      for (const track of tracks) {
        for (const [hour, count] of Object.entries(track.hours)) hours[hour] += count;
      }
      const total = hours.reduce((sum, count) => sum + count, 0);
      return {hours, total, peak: hours.indexOf(Math.max(...hours))};
    });
    const shares = datasets.map(({hours, total}) => hours.map(count => total ? count / total : 0));
    const scale = Math.max(...shares.flat()) || 1;
    const chart = stats.querySelector('.crt-chart');
    const names = ['YouTube', 'Spotify'];
    const summaries = datasets.map(({total, peak}, i) =>
      names[i] + ' ' + total.toLocaleString('es-ES') + (total ? ' · pico ' + peak + ' h' : '')
    );
    chart.setAttribute('aria-label', 'Distribución por hora. ' + summaries.join('. '));
    chart.replaceChildren(...shares[0].map((share, hour) => {
      const group = document.createElement('span');
      group.title = hour + ' h · ' + datasets.map(({hours}, i) => names[i] + ' ' + hours[hour]).join(' · ');
      for (const value of [share, shares[1][hour]]) {
        const bar = document.createElement('i');
        bar.style.height = (100 * value / scale) + '%';
        group.append(bar);
      }
      return group;
    }));
    comparisonText = '00–23 h · % por canal | ' + summaries.join(' | ');
    driveTime = openingTime;
    legStartTime = openingTime;
    displayedHour = -1;
    trackSlot = -1;
    scheduledTrack = undefined;
    driveTitle.textContent = 'Recorrido de un día';
    if (comparing) toggleDriveComparison();
    renderDrive();
    const bounds = screen.getBoundingClientRect();
    const stageBounds = stage.getBoundingClientRect();
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    stage.inert = true;
    if (!reducedMotion && bounds.width && bounds.height) {
      const scale = 1.15 * Math.max(innerWidth / bounds.width, innerHeight / bounds.height);
      const x = innerWidth / 2 - stageBounds.left - scale * (bounds.left + bounds.width / 2 - stageBounds.left);
      const y = innerHeight / 2 - stageBounds.top - scale * (bounds.top + bounds.height / 2 - stageBounds.top);
      screen.append(statsLoading);
      const zoom = stage.animate([
        {transformOrigin: '0 0', transform: 'none'},
        {transformOrigin: '0 0', transform: 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')'}
      ], {duration: 1600, easing: 'cubic-bezier(.45,.05,.22,1)', fill: 'forwards'});
      statsZoom = zoom;
      try {
        await zoom.finished;
      } catch {
        return;
      }
    }
    document.body.append(stats);
    stats.classList.add('crt-immersive');
    stats.hidden = false;
    syncDriveAudio();
    if (statsZoom) {
      const zoom = statsZoom;
      const reveal = stats.animate([{opacity: 0}, {opacity: 1}], {duration: 140});
      try {
        await reveal.finished;
      } catch {
        return;
      } finally {
        zoom.cancel();
        if (statsZoom === zoom) statsZoom = undefined;
      }
    }
    stopPlayer();
    playback.hidden = true;
    statsLoading.remove();
    renderDrive();
    setDrivePlaying(true);
    statsBack.focus({preventScroll: true});
  }

  function goBack(restoreFocus = true) {
    statsLoading.remove();
    statsZoom?.cancel();
    statsZoom = undefined;
    stage.inert = false;
    setDrivePlaying(false);
    stopDriveAudio();
    stats.hidden = true;
    if (stats.classList.contains('crt-immersive')) {
      for (const animation of stats.getAnimations()) animation.cancel();
      stats.classList.remove('crt-immersive');
      screen.append(stats);
      stage.inert = false;
    }
    stopPlayer();
    playback.hidden = true;
    menu.hidden = false;
    if (restoreFocus) choices[selection].focus({preventScroll: true});
  }

  const now = new Date();
  hourSelector.value = now.getHours() * 60 + now.getMinutes();
  let committedHour = now.getHours();
  updateHour();
  hourSelector.addEventListener('input', updateHour);
  let drag = null;
  function tickHourDrag(now) {
    if (!drag) return;
    const outside = drag.x - Math.max(drag.left, Math.min(drag.right, drag.x));
    const elapsed = Math.min(50, now - drag.lastTime);
    drag.extra += Math.sign(outside) * Math.min(1, Math.abs(outside) / 80) * elapsed * .36;
    drag.lastTime = now;
    const minutes = Math.round(drag.start + (drag.x - drag.origin) * drag.scale + drag.extra);
    const wrapped = ((minutes % 1440) + 1440) % 1440;
    if (hourSelector.valueAsNumber !== wrapped) {
      hourSelector.valueAsNumber = wrapped;
      updateHour();
    }
    drag.frame = requestAnimationFrame(tickHourDrag);
  }
  hourSelector.addEventListener('pointerdown', event => {
    if (drag || event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();
    hourSelector.focus({preventScroll:true});
    const {left, right, width} = hourSelector.getBoundingClientRect();
    const scale = 1439 / Math.max(1, width - 17);
    const thumbX = left + 8.5 + hourSelector.valueAsNumber / scale;
    const start = Math.abs(event.clientX - thumbX) <= 9 ? hourSelector.valueAsNumber
      : Math.max(0, Math.min(1439, Math.round((event.clientX - left - 8.5) * scale)));
    drag = {id:event.pointerId, left, right, origin:event.clientX, x:event.clientX,
      start, scale, extra:0, lastTime:performance.now()};
    hourSelector.setPointerCapture(event.pointerId);
    tickHourDrag(drag.lastTime);
  });
  hourSelector.addEventListener('pointermove', event => {
    if (drag?.id === event.pointerId) drag.x = event.clientX;
  });
  function finishHourDrag(event) {
    if (drag?.id !== event.pointerId) return;
    cancelAnimationFrame(drag.frame);
    if (event.type === 'pointerup') {
      drag.x = event.clientX;
      tickHourDrag(performance.now());
      cancelAnimationFrame(drag.frame);
    }
    drag = null;
    hourSelector.dispatchEvent(new Event('change'));
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    hourSelector.addEventListener(type, finishHourDrag);
  }
  hourSelector.addEventListener('change', () => {
    if (!playback.hidden && (selectedHour !== committedHour || player.querySelector('.empty-hour') || !player.childElementCount)) randomTrack();
    committedHour = selectedHour;
  });

  choices.forEach((choice, index) => {
    choice.addEventListener('pointerenter', () => select(index));
    choice.addEventListener('focus', () => select(index));
    choice.addEventListener('click', () => { select(index); confirm(); });
  });
  for (const action of [back, next]) {
    action.addEventListener('pointerenter', () => action.focus({preventScroll: true}));
  }
  back.addEventListener('click', () => goBack());
  driveNext.addEventListener('click', () => setDrivePlaying(!playing));
  function seekDrive(preview) {
    const day = Math.floor(driveTime / millisecondsPerDay);
    driveTime = day * millisecondsPerDay + driveTimeAt(Number(driveSlider.value) / 60);
    legStartTime = driveTime;
    lastFrame = undefined;
    if (!preview) {
      trackSlot = null;
      if (!playing) stopDriveAudio();
    }
    renderDrive({preview});
  }

  driveSlider.addEventListener('input', () => seekDrive(true));
  driveSlider.addEventListener('change', () => seekDrive(false));
  driveCompare.addEventListener('click', toggleDriveComparison);
  statsBack.addEventListener('click', () => goBack());
  next.addEventListener('click', randomTrack);
  stage.addEventListener('crt:power', event => {
    if (!event.detail && (!playback.hidden || !stats.hidden || stage.inert)) goBack(false);
  });
  window.addEventListener('keydown', event => {
    if (event.target === hourSelector || (screen.hidden && stats.hidden) || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
    if (!playback.hidden && stats.hidden) {
      if (event.key === 'Escape') goBack();
      const direction = {ArrowLeft: back, ArrowUp: back, ArrowRight: next, ArrowDown: next};
      if (direction[event.key] && !event.target.matches('input, textarea, [contenteditable=true]')) {
        event.preventDefault();
        event.stopPropagation();
        direction[event.key].focus({preventScroll: true});
      }
      return;
    }
    if (!stats.hidden) {
      if (event.key === 'Escape') goBack();
      return;
    }
    if (stage.inert) {
      if (event.key === 'Escape') goBack();
      return;
    }
    if (event.target instanceof HTMLButtonElement && !menu.contains(event.target)) return;
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      event.stopPropagation();
      const step = event.key === 'ArrowUp' ? -1 : 1;
      const index = (selection + step + choices.length) % choices.length;
      select(index);
      choices[index].focus({preventScroll: true});
    } else if (event.key === 'Enter') {
      event.preventDefault();
      confirm();
    }
  }, {capture: true});
})();
