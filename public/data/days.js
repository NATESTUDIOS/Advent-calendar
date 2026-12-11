/* 25 Days of Christmas — data + shared helpers (classic script, exposes window.Advent)
   Keys: n day · t theme · i icon · h headline · q quote · p Unsplash photo id
         c palette [deep, mid, accent, text] · f font · l layout 0-7 · d decorations · o hanging ornament */
(function () {
  var EDITION = 2026;      // year whose December 1 opens the calendar
  var VIEW = 'view';       // route for the daily page ('view' → /view). Use 'view.html' on hosts without clean URLs.

  var D = [
    { n: 1,  t: 'First Snowfall',   i: '❄️', h: 'The World Turns White',  q: 'Every great season begins quietly, with one soft flake that says: slow down, wonder is on its way.', p: '1482517967863-00e15c9b44be', c: ['#0b1630', '#4a6fa5', '#d6ecff', '#ffffff'], f: 'script',  l: 0, d: ['snow'], o: 'star' },
    { n: 2,  t: 'Winter Woodland',  i: '🌲', h: 'Whispers in the Pines',  q: 'Walk gently through the pines tonight; the forest is keeping Christmas secrets only the snow can hear.', p: '1418985991508-e47386d96a71', c: ['#06231a', '#1f6b4a', '#f2d98a', '#f4fff8'], f: 'cinzel',  l: 1, d: ['snow', 'bokeh'], o: 'tree' },
    { n: 3,  t: 'Candlelight',      i: '🕯️', h: 'A Single Flame',         q: 'One small flame is enough to turn a dark room into a promise.', p: '1543589077-47d81606c1bf', c: ['#1a0b05', '#8a4b1b', '#ffc766', '#fff4e0'], f: 'corm',    l: 2, d: ['bokeh'], o: 'candle' },
    { n: 4,  t: 'Gingerbread Lane', i: '🍪', h: 'Sweet as Gingerbread',   q: 'Sweetness is just love that learned to bake, and Christmas is its busiest season.', p: '1576919228236-a097c32a5cd4', c: ['#3a1409', '#c26a3a', '#ffe1b8', '#fff8ee'], f: 'lobster', l: 3, d: ['embers'], o: 'holly' },
    { n: 5,  t: 'Starry Night',     i: '⭐', h: 'Follow the Star',        q: 'Look up. The same sky that guided wise travelers still sparkles for anyone willing to wonder.', p: '1457269449834-928af64c684d', c: ['#050a24', '#2a2f7a', '#ffe27a', '#f3f4ff'], f: 'serif',   l: 4, d: ['stars'], o: 'star' },
    { n: 6,  t: "St. Nicholas Eve", i: '🧦', h: 'Shoes by the Door',      q: 'Kindness often arrives unseen, tucked into a shoe by the door before the morning begins.', p: '1512389142860-9c449e58a543', c: ['#2a0a14', '#a22c47', '#ffd1d9', '#fff2f4'], f: 'fredoka', l: 5, d: ['snow', 'lights'], o: 'bauble' },
    { n: 7,  t: 'Cozy Fireside',    i: '🔥', h: 'By the Fireside',        q: 'Home is wherever the fire is warm, the stories are long, and nobody checks the clock.', p: '1545622783-b3e021430fee', c: ['#1c0804', '#b3411b', '#ffb35c', '#fff1e3'], f: 'corm',    l: 6, d: ['embers'], o: 'candle' },
    { n: 8,  t: 'Frosted Windows',  i: '🪟', h: 'Frost on the Window',    q: 'Frost paints on the glass what words cannot: that winter, too, is a kind of art.', p: '1477601263568-180e2c6d046e', c: ['#0a2230', '#4fa3c4', '#e5faff', '#f5fdff'], f: 'script',  l: 7, d: ['snow'], o: 'star' },
    { n: 9,  t: 'Mistletoe Moment', i: '🌿', h: 'A Sprig of Courage',     q: 'Under the mistletoe, even the shyest hearts remember how brave a small hello can be.', p: '1511268011861-691ed210aae8', c: ['#0e2a14', '#2f7d3a', '#ff7a8a', '#f6fff4'], f: 'serif',   l: 3, d: ['bokeh', 'lights'], o: 'holly' },
    { n: 10, t: 'Sleigh Bells',     i: '🔔', h: 'Hear the Sleigh Bells',  q: 'Listen — joy has a sound, and in December it jingles all the way home.', p: '1513297887119-d46091b24bfa', c: ['#14102e', '#6a4bb5', '#ffd86b', '#f6f1ff'], f: 'lobster', l: 0, d: ['stars', 'snow'], o: 'bauble' },
    { n: 11, t: 'Winter Village',   i: '🏡', h: 'Windows of Welcome',     q: 'Every lit window in the valley is a tiny lighthouse saying: you are expected, come in.', p: '1491002052546-bf38f186af56', c: ['#10213a', '#d08a3c', '#ffe3a3', '#fff8ea'], f: 'cinzel',  l: 5, d: ['snow', 'bokeh'], o: 'tree' },
    { n: 12, t: 'Ornament Glow',    i: '🎇', h: 'Hang Your Hopes',        q: 'Hang your hopes like ornaments, and let the light find every one.', p: '1483664852095-d6cc6870702d', c: ['#2a0612', '#c1243f', '#ffd36b', '#fff4f0'], f: 'script',  l: 1, d: ['bokeh', 'lights'], o: 'bauble' },
    { n: 13, t: 'Hot Cocoa Hour',   i: '☕', h: 'Cocoa & Quiet',          q: 'Warm hands, full mugs, and an unhurried hour: the quiet recipe for a happy heart.', p: '1544273677-c433136021d4', c: ['#2a160d', '#7a4a31', '#ffe9d1', '#fff7ee'], f: 'fredoka', l: 6, d: ['embers', 'snow'], o: 'holly' },
    { n: 14, t: 'Northern Lights',  i: '🌌', h: 'Heaven Wears Green',     q: 'Even the heavens dress up in December, spilling green and violet over the sleeping world.', p: '1531366936337-7c912a4589a7', c: ['#031a1d', '#12a37f', '#b9ffe0', '#f0fffb'], f: 'corm',    l: 2, d: ['stars'], o: 'star' },
    { n: 15, t: 'Wreath on the Door', i: '🏵️', h: 'A Circle of Welcome',  q: 'A wreath is a circle with no end, just like the welcome waiting behind the door.', p: '1457269449834-928af64c684d', c: ['#0b2a12', '#a2192f', '#f0d37a', '#f6fff2'], f: 'serif',   l: 4, d: ['lights', 'snow'], o: 'holly' },
    { n: 16, t: 'Carolers',         i: '🎶', h: 'Songs at the Door',      q: 'Songs shared on a cold doorstep warm more than the singers ever know.', p: '1512389142860-9c449e58a543', c: ['#1b0f2e', '#7a3fa1', '#ffcf8a', '#fbf3ff'], f: 'lobster', l: 7, d: ['stars', 'bokeh'], o: 'bauble' },
    { n: 17, t: 'Skating Pond',     i: '⛸️', h: 'Glide & Gather',         q: 'On the ice, the year’s worries glide away; all that remains is laughter and a steady hand to hold.', p: '1478719059408-592965723cbc', c: ['#061a33', '#3b8fcf', '#e6f6ff', '#ffffff'], f: 'fredoka', l: 0, d: ['snow'], o: 'star' },
    { n: 18, t: 'Wrapped in Ribbon', i: '🎁', h: 'Tied with Time',        q: 'The finest gifts are tied with ribbon, but the best ones are tied with time.', p: '1512389142860-9c449e58a543', c: ['#240a22', '#b5237a', '#ffe08a', '#fff3fb'], f: 'script',  l: 3, d: ['bokeh', 'lights'], o: 'bauble' },
    { n: 19, t: 'Snowy Cabin',      i: '🏔️', h: 'Hush of the Cabin',      q: 'Snow keeps the world hushed so that the smallest kindness can be heard.', p: '1425913397330-cf8af2ff40a1', c: ['#10151f', '#4a5a73', '#ffd9a0', '#f3f6fb'], f: 'cinzel',  l: 6, d: ['snow', 'embers'], o: 'tree' },
    { n: 20, t: 'Reindeer Meadow',  i: '🦌', h: 'Meadow of Wonder',       q: 'Stillness has antlers too: in the quiet meadow, wonder grazes and waits for you.', p: '1418985991508-e47386d96a71', c: ['#1b140a', '#7a6a3a', '#f6e3b0', '#fff9ec'], f: 'serif',   l: 1, d: ['stars', 'snow'], o: 'tree' },
    { n: 21, t: 'Winter Solstice',  i: '🌙', h: 'The Longest Night',      q: 'The longest night teaches us that every light we carry is enough to begin the return of day.', p: '1498931299472-f7a63a5a1cfa', c: ['#050514', '#2d2a6e', '#b9a7ff', '#f1efff'], f: 'corm',    l: 5, d: ['stars'], o: 'candle' },
    { n: 22, t: 'Pine & Spice',     i: '🍊', h: 'Pine & Spice',           q: 'Cinnamon, orange, and pine: the scent of memories arriving a little early.', p: '1576919228236-a097c32a5cd4', c: ['#2a1205', '#c8641b', '#ffd08a', '#fff6ea'], f: 'lobster', l: 2, d: ['embers', 'bokeh'], o: 'holly' },
    { n: 23, t: 'Christmas Lights', i: '💡', h: 'Let There Be Lights',    q: 'Let the lights be many and the worries few; brightness multiplies when it is shared.', p: '1543589077-47d81606c1bf', c: ['#0a0a1f', '#3a1f6e', '#ff8ad0', '#fff4ff'], f: 'fredoka', l: 7, d: ['lights', 'bokeh'], o: 'bauble' },
    { n: 24, t: 'Christmas Eve',    i: '🌟', h: 'The Hush Before',        q: 'Tonight the world holds its breath, and in the hush, hope leans close to whisper: it’s almost here.', p: '1482517967863-00e15c9b44be', c: ['#080b25', '#243a8a', '#ffe58a', '#f4f6ff'], f: 'script',  l: 4, d: ['stars', 'snow'], o: 'star' },
    { n: 25, t: 'Christmas Day',    i: '🎄', h: 'Merry Christmas',        q: 'May love be the first gift you open, and the last one you ever put away.', p: '1512389142860-9c449e58a543', c: ['#3a0812', '#b3122d', '#ffd76a', '#fff8ec'], f: 'cinzel',  l: 7, d: ['snow', 'stars', 'lights'], o: 'tree' }
  ];

  // Number of days open for the visitor's LOCAL calendar date.
  function unlocked() {
    var now = new Date();
    if (now < new Date(EDITION, 11, 1)) return 0;                       // before the season
    if (now.getFullYear() > EDITION || now.getMonth() !== 11) return 25; // after Dec 31 of the edition year
    return Math.min(25, now.getDate());                                  // Dec 1–25 → today; Dec 26+ → all 25
  }

  window.Advent = {
    EDITION: EDITION,
    VIEW: VIEW,
    DAYS: D,
    unlocked: unlocked,
    img: function (id, w) { return 'https://images.unsplash.com/photo-' + id + '?auto=format&fit=crop&w=' + (w || 900) + '&q=60'; },
    url: function (n) { return VIEW + '?d=' + n; },
    registerSW: function () {
      if (!('serviceWorker' in navigator)) return;
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () {});
      });
    }
  };
})();
        
