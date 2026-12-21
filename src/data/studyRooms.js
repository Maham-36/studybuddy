// Every room already points at /videos/<room-id>.mp4 — drop your actual
// video files into the public/videos folder using these exact filenames
// and they'll play automatically. If a file is missing, the app quietly
// falls back to the still `image` as a poster, so nothing breaks.

export const studyRooms = [
  {
    id: 'cozy-cafe',
    name: 'Cozy Café',
    icon: '☕',
    tags: 'espresso · murmur',
    description: 'Warm lights, quiet conversations, lo-fi.',
    image:
      'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80',
    video: '/videos/cozy-cafe.mp4',
  },
  {
    id: 'rainy-window',
    name: 'Rainy Window',
    icon: '🌧️',
    tags: 'rain · quiet',
    description: 'Rain outside, calm thoughts inside.',
    image:
      'https://images.unsplash.com/photo-1517999144091-3d9dca6d1e43?auto=format&fit=crop&w=1200&q=80',
    video: '/videos/rainy-window.mp4',
  },
  {
    id: 'quiet-library',
    name: 'Quiet Library',
    icon: '📚',
    tags: 'pages · hush',
    description: 'A peaceful space for serious studying.',
    image:
      'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1200&q=80',
    video: '/videos/quiet-library.mp4',
  },
  {
    id: 'fireplace-room',
    name: 'Fireplace Room',
    icon: '🔥',
    tags: 'crackle · warmth',
    description: 'A crackling fire and a soft armchair.',
    image:
      'https://images.unsplash.com/photo-1481277542470-605612bd2d61?auto=format&fit=crop&w=1200&q=80',
    video: '/videos/fireplace-room.mp4',
  },
  {
    id: 'forest-cabin',
    name: 'Forest Cabin',
    icon: '🌲',
    tags: 'wind · birds',
    description: 'Tall pines and a window open to the woods.',
    image:
      'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80',
    video: '/videos/forest-cabin.mp4',
  },
  {
    id: 'train-window',
    name: 'Train Window',
    icon: '🚆',
    tags: 'rumble · motion',
    description: 'Fields drifting by on a slow afternoon train.',
    image:
      'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1200&q=80',
    video: '/videos/train-window.mp4',
  },
  {
    id: 'seaside-desk',
    name: 'Seaside Desk',
    icon: '🌊',
    tags: 'waves · breeze',
    description: 'A desk by the water, waves rolling in.',
    image:
      'https://images.unsplash.com/photo-1439066615861-d1af74d74000?auto=format&fit=crop&w=1200&q=80',
    video: '/videos/seaside-desk.mp4',
  },
  {
    id: 'night-drive',
    name: 'Night Drive',
    icon: '🌃',
    tags: 'city · road',
    description: 'City lights blurring past on a late drive.',
    image:
      'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1200&q=80',
    video: '/videos/night-drive.mp4',
  },
];

export const hiddenRooms = [
  ['Petal Café','Blossoms by the river',25],
  ['Coral Observatory','Under the waves',60],
  ['Starlight Archives','Enchanted books',120],
  ['Snowfall Cabin','A fireside retreat',300],
  ['Paris at Dusk','A window over Paris',600],
  ['Sky Island','Above the clouds',1200],
].map(([name,tags,unlock],art)=>({id:'dream-'+art,name,tags,unlock,art,icon:'✦'}))
studyRooms.push(...hiddenRooms)
export function totalTime(sessions=JSON.parse(localStorage.getItem('studybuddy-sessions')||'[]')){
  return sessions.reduce((sum,s)=>sum+Math.max(0,Number(s.durationMinutes)||0),0)
}
