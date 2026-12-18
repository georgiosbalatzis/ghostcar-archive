const TEAM_COLORS = {
  "Red Bull Racing": "#3671C6",
  "Red Bull": "#3671C6",
  McLaren: "#FF8000",
  Ferrari: "#E8002D",
  Mercedes: "#27F4D2",
  "Aston Martin": "#229971",
  Alpine: "#0093CC",
  Williams: "#64C4FF",
  RB: "#6692FF",
  "Racing Bulls": "#6692FF",
  "Kick Sauber": "#52E252",
  Sauber: "#52E252",
  "Haas F1 Team": "#B6BABD",
  Haas: "#B6BABD",
  Cadillac: "#FFD700",
};

export const DRIVER_NAME_BY_NUMBER = {
  2: "Logan Sargeant",
  3: "Daniel Ricciardo",
  1: "Max Verstappen",
  4: "Lando Norris",
  5: "Gabriel Bortoleto",
  6: "Isack Hadjar",
  7: "Jack Doohan",
  10: "Pierre Gasly",
  11: "Sergio Perez",
  12: "Andrea Kimi Antonelli",
  14: "Fernando Alonso",
  16: "Charles Leclerc",
  18: "Lance Stroll",
  20: "Kevin Magnussen",
  22: "Yuki Tsunoda",
  23: "Alexander Albon",
  24: "Zhou Guanyu",
  27: "Nico Hulkenberg",
  30: "Liam Lawson",
  31: "Esteban Ocon",
  43: "Franco Colapinto",
  44: "Lewis Hamilton",
  55: "Carlos Sainz",
  63: "George Russell",
  77: "Valtteri Bottas",
  81: "Oscar Piastri",
  87: "Oliver Bearman",
};

export const getTeamColor = (t) => {
  if (!t) return "#888";
  for (const [k, v] of Object.entries(TEAM_COLORS)) if (t.toLowerCase().includes(k.toLowerCase())) return v;
  return "#888";
};
