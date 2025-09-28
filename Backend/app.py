from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

app = Flask(__name__)
CORS(app)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///dashboard.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

# --- Models ---
class Project(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(128), unique=True, nullable=False)

class PipelineStage(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    stage = db.Column(db.String(64), unique=True, nullable=False)
    status = db.Column(db.String(32), nullable=False)

class BlockchainLog(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    log_id = db.Column(db.String(32), unique=True, nullable=False)
    type = db.Column(db.String(32), nullable=False)
    value = db.Column(db.String(128), nullable=False)
    user = db.Column(db.String(64), nullable=False)
    time = db.Column(db.String(16), nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

# --- API Routes ---
@app.route("/")
def index():
    return "API backend running with SQLite DB. Use /projects, /pipeline, /blockchain/logs"

# Projects CRUD
@app.route("/projects", methods=["GET", "POST", "DELETE"])
def projects():
    if request.method == "GET":
        projects = Project.query.all()
        return jsonify({"projects": [p.name for p in projects]})
    elif request.method == "POST":
        data = request.get_json()
        name = data.get("name")
        if not name or Project.query.filter_by(name=name).first():
            return jsonify({"message": "Invalid or duplicate project"}), 400
        project = Project(name=name)
        db.session.add(project)
        db.session.commit()
        return jsonify({"message": "Project added"}), 201
    elif request.method == "DELETE":
        data = request.get_json()
        name = data.get("name")
        project = Project.query.filter_by(name=name).first()
        if project:
            db.session.delete(project)
            db.session.commit()
            return jsonify({"message": "Project deleted"}), 200
        return jsonify({"message": "Project not found"}), 404

# Pipeline CRUD
@app.route("/pipeline", methods=["GET", "PUT"])
def pipeline():
    if request.method == "GET":
        stages = PipelineStage.query.all()
        return jsonify({"pipeline": [{"stage": s.stage, "status": s.status} for s in stages]})
    elif request.method == "PUT":
        data = request.get_json()
        stage = data.get("stage")
        status = data.get("status")
        stage_obj = PipelineStage.query.filter_by(stage=stage).first()
        if stage_obj:
            stage_obj.status = status
            db.session.commit()
            return jsonify({"message": "Status updated"}), 200
        return jsonify({"message": "Stage not found"}), 404

# Blockchain Logs CRUD
@app.route("/blockchain/logs", methods=["GET", "POST", "DELETE"])
def blockchain_logs():
    if request.method == "GET":
        logs = BlockchainLog.query.order_by(BlockchainLog.timestamp.desc()).all()
        return jsonify({"logs": [
            {
                "id": log.log_id,
                "type": log.type,
                "value": log.value,
                "user": log.user,
                "time": log.time
            } for log in logs
        ]})
    elif request.method == "POST":
        data = request.get_json()
        log_id = data.get("id") or f"#{1000 + BlockchainLog.query.count()}"
        log = BlockchainLog(
            log_id=log_id,
            type=data.get("type", "Unknown"),
            value=data.get("value", ""),
            user=data.get("user", "unknown"),
            time=data.get("time", "unknown")
        )
        db.session.add(log)
        db.session.commit()
        return jsonify({"message": "Log added"}), 201
    elif request.method == "DELETE":
        data = request.get_json()
        log_id = data.get("id")
        log = BlockchainLog.query.filter_by(log_id=log_id).first()
        if log:
            db.session.delete(log)
            db.session.commit()
            return jsonify({"message": "Log deleted"}), 200
        return jsonify({"message": "Log not found"}), 404

if __name__ == "__main__":
    with app.app_context():
        db.create_all()
        # Add default pipeline stages if not present
        if PipelineStage.query.count() == 0:
            stages = [
                PipelineStage(stage='Build', status='Passed'),
                PipelineStage(stage='Security Scan', status='Pending'),
                PipelineStage(stage='Deploy', status='Failed')
            ]
            db.session.add_all(stages)
            db.session.commit()
    app.run(debug=True)