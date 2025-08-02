from flask import Flask, request, jsonify
from flask_cors import CORS
import json

app = Flask(__name__)
CORS(app)

@app.route('/auth', methods=['POST'])
def auth():
    data = request.get_json()
    if data['username'] and data['password']:
        return jsonify({'success': True})
    return jsonify({'success': False})

@app.route('/save_team', methods=['POST'])
def save_team():
    data = request.get_json()
    username = data['username']
    team = data['team']
    try:
        with open('teams.json', 'r') as f:
            teams = json.load(f)
    except:
        teams = {}
    teams[username] = team
    with open('teams.json', 'w') as f:
        json.dump(teams, f)
    return jsonify({'status': 'ok'})

@app.route('/load_team', methods=['POST'])
def load_team():
    data = request.get_json()
    username = data['username']
    try:
        with open('teams.json', 'r') as file:
            teams = json.load(file)
            return jsonify({"team": teams.get(username, [])})
    except:
        return jsonify({"team": []})

if __name__ == '__main__':
    app.run(debug=True)