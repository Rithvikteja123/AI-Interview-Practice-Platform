const { sequelize } = require('../config/db');

const User = require('./User');
const Problem = require('./Problem');
const Room = require('./Room');
const Session = require('./Session');
const Submission = require('./Submission');

// ── Backward-compat: inject `_id` into every toJSON response ──
// The React frontend was built against MongoDB which returns `_id`.
// Rather than rewriting every frontend reference, we alias `id` → `_id`.
[User, Problem, Room, Session, Submission].forEach(Model => {
  const originalToJSON = Model.prototype.toJSON;
  Model.prototype.toJSON = function () {
    const values = originalToJSON ? originalToJSON.call(this) : { ...this.get() };
    if (values.id !== undefined && values._id === undefined) {
      values._id = values.id;
    }
    return values;
  };
});

// ── Define Associations ──────────────────────────────────────────

// User <-> Room (Host)
User.hasMany(Room, { foreignKey: 'hostId', as: 'hostedRooms' });
Room.belongsTo(User, { foreignKey: 'hostId', as: 'host' });

// Room <-> User (Participants - Many to Many)
Room.belongsToMany(User, { through: 'RoomParticipants', as: 'participants', foreignKey: 'roomId' });
User.belongsToMany(Room, { through: 'RoomParticipants', as: 'participatingRooms', foreignKey: 'userId' });

// Room <-> User (Pending Participants)
Room.belongsToMany(User, { through: 'RoomPendingParticipants', as: 'pendingParticipants', foreignKey: 'roomId' });
User.belongsToMany(Room, { through: 'RoomPendingParticipants', as: 'pendingRooms', foreignKey: 'userId' });

// Room <-> User (Admitted Participants)
Room.belongsToMany(User, { through: 'RoomAdmittedParticipants', as: 'admittedParticipants', foreignKey: 'roomId' });
User.belongsToMany(Room, { through: 'RoomAdmittedParticipants', as: 'admittedRooms', foreignKey: 'userId' });

// Room <-> Problem (Many to Many)
Room.belongsToMany(Problem, { through: 'RoomProblems', as: 'problems', foreignKey: 'roomId' });
Problem.belongsToMany(Room, { through: 'RoomProblems', as: 'rooms', foreignKey: 'problemId' });

// Room <-> Session (One to Many, but often 1:1 active)
Room.hasMany(Session, { foreignKey: 'roomId', as: 'sessions' });
Session.belongsTo(Room, { foreignKey: 'roomId', as: 'room' });

// Session <-> User (Interviewer / Candidate)
User.hasMany(Session, { foreignKey: 'interviewerId', as: 'interviewingSessions' });
Session.belongsTo(User, { foreignKey: 'interviewerId', as: 'interviewer' });

User.hasMany(Session, { foreignKey: 'candidateId', as: 'candidateSessions' });
Session.belongsTo(User, { foreignKey: 'candidateId', as: 'candidate' });

// Problem <-> Session (One to Many, tracking current problem)
Problem.hasMany(Session, { foreignKey: 'currentProblemId', as: 'activeSessions' });
Session.belongsTo(Problem, { foreignKey: 'currentProblemId', as: 'currentProblem' });

// User <-> Submission
User.hasMany(Submission, { foreignKey: 'userId', as: 'submissions' });
Submission.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Session <-> Submission
Session.hasMany(Submission, { foreignKey: 'sessionId', as: 'submissions' });
Submission.belongsTo(Session, { foreignKey: 'sessionId', as: 'session' });

// Problem <-> Submission
Problem.hasMany(Submission, { foreignKey: 'problemId', as: 'submissions' });
Submission.belongsTo(Problem, { foreignKey: 'problemId', as: 'problem' });

// Export everything along with connection instance
module.exports = {
  sequelize,
  User,
  Problem,
  Room,
  Session,
  Submission
};
