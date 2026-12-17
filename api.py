from flask import Blueprint, jsonify, request
from db import fetch_all, fetch_one

api = Blueprint("api", __name__)

def server_error(exc):
    return jsonify({"status": "error", "message": str(exc)}), 500

@api.get("/")
def api_home():
    return jsonify({"message": "IPLy tics API", "status": "success"})

@api.get("/dashboard/stats")
def dashboard_stats():
    try:
        stats = fetch_one("""
            SELECT
              (SELECT COUNT(*) FROM teams) AS teams,
              (SELECT COUNT(*) FROM players) AS players,
              (SELECT COUNT(*) FROM matches) AS matches,
              (SELECT COUNT(*) FROM championships) AS championships,
              (SELECT COALESCE(SUM(total_runs), 0) FROM deliveries) AS total_runs,
              (SELECT COUNT(*) FROM deliveries WHERE is_wicket = 1) AS total_wickets
        """)
        return jsonify({"status": "success", "data": stats})
    except Exception as exc:
        return server_error(exc)

@api.get("/teams")
def get_teams():
    try:
        rows = fetch_all("""
            SELECT t.team_id, t.team_name, t.short_name,
                   COUNT(DISTINCT p.player_id) AS player_count,
                   COUNT(DISTINCT m.match_id) AS match_count
            FROM teams t
            LEFT JOIN players p ON p.team_id = t.team_id
            LEFT JOIN matches m
              ON m.team1_id = t.team_id OR m.team2_id = t.team_id
            GROUP BY t.team_id, t.team_name, t.short_name
            ORDER BY t.team_name
        """)
        return jsonify({"status": "success", "data": rows})
    except Exception as exc:
        return server_error(exc)

@api.get("/teams/<int:team_id>")
def get_team(team_id):
    try:
        team = fetch_one(
            "SELECT team_id, team_name, short_name FROM teams WHERE team_id = %s",
            (team_id,)
        )
        if not team:
            return jsonify({"status": "error", "message": "Team not found"}), 404
        team["players"] = fetch_all("""
            SELECT player_id, player_name, country
            FROM players WHERE team_id = %s ORDER BY player_name
        """, (team_id,))
        team["matches"] = fetch_all("""
            SELECT match_id, season, match_date, venue, team1_id, team2_id,
                   winner_id, result
            FROM matches
            WHERE team1_id = %s OR team2_id = %s
            ORDER BY match_date DESC
        """, (team_id, team_id))
        return jsonify({"status": "success", "data": team})
    except Exception as exc:
        return server_error(exc)

@api.get("/players")
def get_players():
    try:
        search = request.args.get("search", "").strip()
        if search:
            rows = fetch_all("""
                SELECT p.player_id, p.player_name, p.country, p.team_id,
                       t.team_name, t.short_name
                FROM players p LEFT JOIN teams t ON t.team_id = p.team_id
                WHERE p.player_name LIKE %s OR p.country LIKE %s
                ORDER BY p.player_name
            """, (f"%{search}%", f"%{search}%"))
        else:
            rows = fetch_all("""
                SELECT p.player_id, p.player_name, p.country, p.team_id,
                       t.team_name, t.short_name
                FROM players p LEFT JOIN teams t ON t.team_id = p.team_id
                ORDER BY p.player_name
            """)
        return jsonify({"status": "success", "data": rows})
    except Exception as exc:
        return server_error(exc)

@api.get("/players/<int:player_id>")
def get_player(player_id):
    try:
        player = fetch_one("""
            SELECT p.player_id, p.player_name, p.country, p.team_id,
                   t.team_name, t.short_name
            FROM players p LEFT JOIN teams t ON t.team_id = p.team_id
            WHERE p.player_id = %s
        """, (player_id,))
        if not player:
            return jsonify({"status": "error", "message": "Player not found"}), 404
        player["batting"] = fetch_one("""
            SELECT COALESCE(SUM(batter_runs), 0) AS runs,
                   COUNT(*) AS balls_faced
            FROM deliveries WHERE batter_id = %s
        """, (player_id,))
        player["bowling"] = fetch_one("""
            SELECT COALESCE(SUM(total_runs), 0) AS runs_conceded,
                   COUNT(*) AS balls_bowled,
                   SUM(CASE WHEN is_wicket = 1 THEN 1 ELSE 0 END) AS wickets
            FROM deliveries WHERE bowler_id = %s
        """, (player_id,))
        return jsonify({"status": "success", "data": player})
    except Exception as exc:
        return server_error(exc)

@api.get("/matches")
def get_matches():
    try:
        season = request.args.get("season")
        base = """
            SELECT m.match_id, m.season, m.match_date, m.venue,
                   m.team1_id, t1.team_name AS team1_name,
                   m.team2_id, t2.team_name AS team2_name,
                   m.toss_winner_id, m.toss_decision,
                   m.winner_id, tw.team_name AS winner_name, m.result
            FROM matches m
            LEFT JOIN teams t1 ON t1.team_id = m.team1_id
            LEFT JOIN teams t2 ON t2.team_id = m.team2_id
            LEFT JOIN teams tw ON tw.team_id = m.winner_id
        """
        if season:
            rows = fetch_all(base + " WHERE m.season = %s ORDER BY m.match_date DESC",
                             (season,))
        else:
            rows = fetch_all(base + " ORDER BY m.match_date DESC")
        return jsonify({"status": "success", "data": rows})
    except Exception as exc:
        return server_error(exc)

@api.get("/matches/<int:match_id>")
def get_match(match_id):
    try:
        match = fetch_one("""
            SELECT m.match_id, m.season, m.match_date, m.venue,
                   m.team1_id, t1.team_name AS team1_name,
                   m.team2_id, t2.team_name AS team2_name,
                   m.toss_winner_id, m.toss_decision,
                   m.winner_id, tw.team_name AS winner_name, m.result
            FROM matches m
            LEFT JOIN teams t1 ON t1.team_id = m.team1_id
            LEFT JOIN teams t2 ON t2.team_id = m.team2_id
            LEFT JOIN teams tw ON tw.team_id = m.winner_id
            WHERE m.match_id = %s
        """, (match_id,))
        if not match:
            return jsonify({"status": "error", "message": "Match not found"}), 404
        return jsonify({"status": "success", "data": match})
    except Exception as exc:
        return server_error(exc)

@api.get("/matches/<int:match_id>/scorecard")
def match_scorecard(match_id):
    try:
        match = fetch_one("SELECT match_id FROM matches WHERE match_id = %s",
                          (match_id,))
        if not match:
            return jsonify({"status": "error", "message": "Match not found"}), 404
        innings = fetch_all("""
            SELECT i.innings_id, i.innings_number, i.batting_team_id,
                   t.team_name AS batting_team, i.total_runs, i.total_wickets
            FROM innings i
            LEFT JOIN teams t ON t.team_id = i.batting_team_id
            WHERE i.match_id = %s
            ORDER BY i.innings_number
        """, (match_id,))
        return jsonify({"status": "success", "data": innings})
    except Exception as exc:
        return server_error(exc)

@api.get("/matches/<int:match_id>/deliveries")
def match_deliveries(match_id):
    try:
        rows = fetch_all("""
            SELECT d.delivery_id, d.match_id, d.innings_id, d.over_number,
                   d.ball_number, d.batter_id, batter.player_name AS batter_name,
                   d.bowler_id, bowler.player_name AS bowler_name,
                   d.batter_runs, d.extra_runs, d.total_runs, d.is_wicket
            FROM deliveries d
            LEFT JOIN players batter ON batter.player_id = d.batter_id
            LEFT JOIN players bowler ON bowler.player_id = d.bowler_id
            WHERE d.match_id = %s
            ORDER BY d.innings_id, d.over_number, d.ball_number
        """, (match_id,))
        return jsonify({"status": "success", "data": rows})
    except Exception as exc:
        return server_error(exc)

@api.get("/venues")
def get_venues():
    try:
        rows = fetch_all("""
            SELECT v.id, v.name, v.city, COUNT(m.match_id) AS match_count
            FROM venues v
            LEFT JOIN matches m ON m.venue = v.name
            GROUP BY v.id, v.name, v.city
            ORDER BY v.name
        """)
        return jsonify({"status": "success", "data": rows})
    except Exception as exc:
        return server_error(exc)

@api.get("/championships")
def get_championships():
    try:
        rows = fetch_all("""
            SELECT c.championship_id, c.season, c.winner_team_id,
                   t.team_name AS winner_team
            FROM championships c
            LEFT JOIN teams t ON t.team_id = c.winner_team_id
            ORDER BY c.season DESC
        """)
        return jsonify({"status": "success", "data": rows})
    except Exception as exc:
        return server_error(exc)

@api.get("/leaderboard")
def leaderboard():
    try:
        category = request.args.get("category", "runs").lower()
        season = request.args.get("season")
        if category == "wickets":
            query = """
                SELECT p.player_id, p.player_name, t.team_name,
                       COUNT(*) AS wickets
                FROM deliveries d
                JOIN players p ON p.player_id = d.bowler_id
                LEFT JOIN teams t ON t.team_id = p.team_id
                JOIN matches m ON m.match_id = d.match_id
                WHERE d.is_wicket = 1
            """
            params = []
            if season:
                query += " AND m.season = %s"
                params.append(season)
            query += " GROUP BY p.player_id, p.player_name, t.team_name ORDER BY wickets DESC, p.player_name LIMIT 20"
        elif category == "runs":
            query = """
                SELECT p.player_id, p.player_name, t.team_name,
                       SUM(d.batter_runs) AS runs
                FROM deliveries d
                JOIN players p ON p.player_id = d.batter_id
                LEFT JOIN teams t ON t.team_id = p.team_id
                JOIN matches m ON m.match_id = d.match_id
                WHERE 1 = 1
            """
            params = []
            if season:
                query += " AND m.season = %s"
                params.append(season)
            query += " GROUP BY p.player_id, p.player_name, t.team_name ORDER BY runs DESC, p.player_name LIMIT 20"
        else:
            return jsonify({"status": "error",
                            "message": "category must be 'runs' or 'wickets'"}), 400
        rows = fetch_all(query, tuple(params))
        return jsonify({"status": "success", "category": category, "data": rows})
    except Exception as exc:
        return server_error(exc)

@api.get("/analytics/seasons")
def season_analytics():
    """Return season-wise match and run totals for the dashboard."""
    try:
        rows = fetch_all("""
            SELECT m.season,
                   COUNT(DISTINCT m.match_id) AS matches,
                   COALESCE(SUM(d.total_runs), 0) AS total_runs
            FROM matches m
            LEFT JOIN deliveries d ON d.match_id = m.match_id
            GROUP BY m.season
            ORDER BY m.season
        """)
        return jsonify({"status": "success", "data": rows})
    except Exception as exc:
        return server_error(exc)
