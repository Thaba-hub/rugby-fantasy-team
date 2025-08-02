import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import axios from 'axios';

const teams = ["South Africa", "New Zealand", "Australia", "Argentina", "Ireland", "France", "England", "Wales", "Scotland", "Italy"];
const positions = [
  { name: "Prop", limit: 2 },
  { name: "Hooker", limit: 1 },
  { name: "Lock", limit: 2 },
  { name: "Flanker", limit: 2 },
  { name: "No. 8", limit: 1 },
  { name: "Scrum-half", limit: 1 },
  { name: "Fly-half", limit: 1 },
  { name: "Center", limit: 2 },
  { name: "Wing", limit: 2 },
  { name: "Fullback", limit: 1 }
];

const App = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [team, setTeam] = useState([]);
  const [players, setPlayers] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState("All");
  const [selectedPosition, setSelectedPosition] = useState("All");

  useEffect(() => {
    const allPlayers = [];
    teams.forEach((team, i) => {
      for (let j = 1; j <= 5; j++) {
        const posIndex = (i + j) % positions.length;
        const position = positions[posIndex].name;
        const points =
          5 * Math.floor(Math.random() * 3) +
          5 * Math.floor(Math.random() * 2) +
          10 * Math.floor(Math.random() * 2) +
          -2 * Math.floor(Math.random() * 2);
        allPlayers.push({
          id: `${team}-${position}-${j}`,
          name: `${position} ${j}`,
          team,
          position,
          points
        });
      }
    });
    setPlayers(allPlayers);
  }, []);

  const login = async () => {
    const res = await axios.post('http://localhost:5000/auth', { username, password });
    if (res.data.success) setAuthenticated(true);
  };

  const saveTeam = async () => {
    await axios.post('http://localhost:5000/save_team', { username, team });
  };

  const loadTeam = async () => {
    const res = await axios.post('http://localhost:5000/load_team', { username });
    if (res.data.team) setTeam(res.data.team);
  };

  const countPosition = (pos) => team.filter(p => p.position === pos).length;

  const togglePlayer = (player) => {
    const alreadyPicked = team.find(p => p.id === player.id);
    const positionLimit = positions.find(p => p.name === player.position).limit;
    const currentCount = countPosition(player.position);

    if (alreadyPicked) {
      setTeam(team.filter(p => p.id !== player.id));
    } else if (team.length < 15 && currentCount < positionLimit) {
      setTeam([...team, player]);
    }
  };

  const filteredPlayers = players.filter(p => {
    return (selectedTeam === "All" || p.team === selectedTeam) &&
           (selectedPosition === "All" || p.position === selectedPosition);
  });

  if (!authenticated) {
    return (
      <div className="container">
        <h2>Login</h2>
        <input placeholder="Username" onChange={(e) => setUsername(e.target.value)} />
        <input type="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} />
        <button onClick={login}>Login</button>
      </div>
    );
  }

  return (
    <div className="container">
      <h2>Welcome, {username}</h2>
      <h3>Pick Your Starting XV ({team.length}/15)</h3>
      <button onClick={saveTeam}>💾 Save Team</button>
      <button onClick={loadTeam}>📂 Load Team</button>
      <div className="filters">
        <select onChange={e => setSelectedTeam(e.target.value)}>
          <option value="All">All Teams</option>
          {teams.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select onChange={e => setSelectedPosition(e.target.value)}>
          <option value="All">All Positions</option>
          {positions.map(p => <option key={p.name} value={p.name}>{p.name}</option>)}
        </select>
      </div>
      <div>
        {filteredPlayers.map(player => (
          <div key={player.id} className="player-card">
            <span>{player.name} - {player.team} - {player.position} ({player.points} pts)</span>
            <button onClick={() => togglePlayer(player)}>
              {team.find(p => p.id === player.id) ? "Remove" : "Add"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

ReactDOM.render(<App />, document.getElementById('root'));