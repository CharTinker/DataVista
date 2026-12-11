export type PlaylistWordLeaf = {
  name: string;
  value: number;
  tracks: number;
  sampleItem: string;
};

export type PlaylistWordGroup = {
  name: string;
  children: Array<PlaylistWordGroup | PlaylistWordLeaf>;
};

export const PLAYLIST_WORDS_DATA: PlaylistWordGroup = {
  name: "All Playlists",
  children: [
    {
      name: "Night Drive",
      children: [
        {
          name: "Neon & City",
          children: [
            { name: "neon", value: 148, tracks: 42, sampleItem: "Neon Boulevard — Midnight Mix" },
            { name: "midnight", value: 132, tracks: 39, sampleItem: "After Midnight FM" },
            { name: "chrome", value: 94, tracks: 27, sampleItem: "Chrome Horizon" },
            { name: "highway", value: 112, tracks: 34, sampleItem: "Empty Highway 84" },
            { name: "skyline", value: 78, tracks: 22, sampleItem: "Glass Skyline" },
          ],
        },
        {
          name: "Signal & Motion",
          children: [
            { name: "echo", value: 105, tracks: 31, sampleItem: "Echoes on Tape" },
            { name: "static", value: 84, tracks: 25, sampleItem: "Radio Static" },
            { name: "horizon", value: 96, tracks: 29, sampleItem: "Past the Horizon" },
            { name: "pulse", value: 89, tracks: 24, sampleItem: "Synth Pulse" },
          ],
        },
      ],
    },
    {
      name: "Indie & Folk",
      children: [
        {
          name: "Nature & Seasons",
          children: [
            { name: "river", value: 128, tracks: 37, sampleItem: "Cedar River Waltz" },
            { name: "autumn", value: 104, tracks: 30, sampleItem: "Late Autumn Porch" },
            { name: "pine", value: 76, tracks: 21, sampleItem: "Tall Pine Ridge" },
            { name: "meadow", value: 68, tracks: 19, sampleItem: "Morning Meadow" },
          ],
        },
        {
          name: "Memory & Warmth",
          children: [
            { name: "lantern", value: 88, tracks: 26, sampleItem: "Paper Lanterns" },
            { name: "golden", value: 118, tracks: 35, sampleItem: "Golden Hour Letters" },
            { name: "whisper", value: 82, tracks: 24, sampleItem: "Whisper in the Hall" },
            { name: "home", value: 136, tracks: 41, sampleItem: "Long Way Home" },
          ],
        },
      ],
    },
    {
      name: "Pop & Dance",
      children: [
        {
          name: "Floor & Tempo",
          children: [
            { name: "tonight", value: 174, tracks: 51, sampleItem: "Up All Night Tonight" },
            { name: "dance", value: 162, tracks: 46, sampleItem: "Dance Until Dawn" },
            { name: "rhythm", value: 121, tracks: 36, sampleItem: "Catch the Rhythm" },
            { name: "heartbeat", value: 109, tracks: 33, sampleItem: "Stereo Heartbeat" },
          ],
        },
        {
          name: "Lights & Rush",
          children: [
            { name: "electric", value: 141, tracks: 40, sampleItem: "Electric Fever" },
            { name: "spotlight", value: 97, tracks: 28, sampleItem: "Center Spotlight" },
            { name: "glitter", value: 85, tracks: 23, sampleItem: "Glitter & Disco" },
            { name: "rush", value: 115, tracks: 32, sampleItem: "Sugar Rush" },
          ],
        },
      ],
    },
    {
      name: "Lo-Fi & Chill",
      children: [
        {
          name: "Weather & Sky",
          children: [
            { name: "rain", value: 152, tracks: 44, sampleItem: "Rain on the Windowpane" },
            { name: "cloud", value: 93, tracks: 28, sampleItem: "Drifting Clouds" },
            { name: "breeze", value: 79, tracks: 22, sampleItem: "Evening Breeze" },
            { name: "haze", value: 86, tracks: 26, sampleItem: "Amber Haze" },
          ],
        },
        {
          name: "Room & Tape",
          children: [
            { name: "coffee", value: 114, tracks: 34, sampleItem: "2 AM Coffee Shop" },
            { name: "vinyl", value: 99, tracks: 29, sampleItem: "Warm Vinyl Crackle" },
            { name: "quiet", value: 108, tracks: 31, sampleItem: "Quiet Corners" },
            { name: "window", value: 91, tracks: 27, sampleItem: "By the Window" },
          ],
        },
      ],
    },
    {
      name: "Hip-Hop & R&B",
      children: [
        {
          name: "City & Crown",
          children: [
            { name: "city", value: 146, tracks: 43, sampleItem: "City Never Sleeps" },
            { name: "crown", value: 102, tracks: 30, sampleItem: "Heavy Is the Crown" },
            { name: "street", value: 119, tracks: 35, sampleItem: "Elm Street Gold" },
            { name: "legacy", value: 87, tracks: 25, sampleItem: "Built a Legacy" },
          ],
        },
        {
          name: "Smooth & Soul",
          children: [
            { name: "velvet", value: 111, tracks: 32, sampleItem: "Velvet Groove" },
            { name: "dream", value: 138, tracks: 40, sampleItem: "Lucid Daydream" },
            { name: "vibe", value: 129, tracks: 38, sampleItem: "Late Night Vibe" },
            { name: "tempo", value: 83, tracks: 24, sampleItem: "Slow the Tempo" },
          ],
        },
      ],
    },
    {
      name: "Alt & Rock",
      children: [
        {
          name: "Storm & Force",
          children: [
            { name: "thunder", value: 124, tracks: 36, sampleItem: "Rolling Thunder" },
            { name: "gravity", value: 98, tracks: 28, sampleItem: "Zero Gravity" },
            { name: "spark", value: 107, tracks: 31, sampleItem: "First Spark" },
            { name: "smoke", value: 92, tracks: 27, sampleItem: "Smoke & Mirrors" },
          ],
        },
        {
          name: "Edge & Anthem",
          children: [
            { name: "anthem", value: 116, tracks: 33, sampleItem: "Youth Anthem" },
            { name: "rebel", value: 89, tracks: 26, sampleItem: "Quiet Rebel" },
            { name: "wild", value: 131, tracks: 38, sampleItem: "Wild Hearts" },
            { name: "shadow", value: 101, tracks: 29, sampleItem: "Chasing Shadows" },
          ],
        },
      ],
    },
  ],
};
