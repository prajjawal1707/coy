
const names = [
  "Aarav", "Meera", "Ishaan", "Ananya", "Rohan",
  "Kiara", "Kabir", "Aisha", "Arjun", "Sana",
  "Reyansh", "Diya", "Vivaan", "Myra", "Aditya",
  "Tara", "Dev", "Ira", "Krish", "Zoya",
  "Neil", "Riya", "Atharv", "Naina", "Yash",
  "Aanya", "Veer", "Sara", "Dhruv", "Mira"
]

const bios = [
  "Finding little adventures in everyday life.",
  "Coffee lover, music enthusiast and weekend explorer.",
  "Building dreams and collecting memories.",
  "A little bit of chaos, a lot of kindness.",
  "Here for meaningful conversations and good vibes.",
  "Sunsets, playlists and spontaneous plans."
]

const interests = [
  ["Travel", "Photography", "Music"],
  ["Coffee", "Reading", "Movies"],
  ["Fitness", "Football", "Gaming"],
  ["Art", "Fashion", "Dancing"],
  ["Food", "Hiking", "Music"],
  ["Technology", "Startups", "Books"]
]

const cities = [
  "Lucknow", "Delhi", "Mumbai", "Bangalore",
  "Pune", "Jaipur", "Hyderabad", "Chandigarh"
]

export const profiles = names.map((name, index) => ({
  id: index + 2,
  name,
  age: 20 + (index % 6),
  photo: `https://i.pravatar.cc/700?img=${index + 10}`,
  bio: bios[index % bios.length],
  city: cities[index % cities.length],
  college: index % 2 === 0 ? "University Campus" : "City College",
  interests: interests[index % interests.length],

  // Internal demo data. Never return this field from GET /feed.
  likedYou: [1, 5, 9, 14, 21, 26].includes(index)
}))
