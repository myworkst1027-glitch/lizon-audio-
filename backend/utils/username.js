const ADJECTIVES = [
  'Cosmic', 'Velvet', 'Neon', 'Silent', 'Electric', 'Golden', 'Lunar',
  'Crimson', 'Frosty', 'Turbo', 'Mellow', 'Hazy', 'Midnight', 'Solar',
];

const NOUNS = [
  'Fox', 'Wolf', 'Otter', 'Falcon', 'Panda', 'Tiger', 'Phoenix', 'Raven',
  'Comet', 'Nomad', 'Drifter', 'Wanderer', 'Echo', 'Voyager',
];

export const generateRandomUsername = () => {
  const adjective = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  const num = Math.floor(Math.random() * 900) + 100;
  return `${adjective}${noun}${num}`;
};

export const AVATAR_COLORS = [
  '#7C6CFF', '#33E1ED', '#FF8A5B', '#3DDC97', '#FFB86B', '#FF6B9D', '#5BC0FF',
];

export const randomAvatarColor = () =>
  AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
