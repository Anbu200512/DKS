let io;
function init(serverIo) { io = serverIo; }
function emitToAdmins(event, payload) { if (io) io.to('admins').emit(event, payload); }
function emitToUser(userId, event, payload) { if (io && userId) io.to(`user:${String(userId)}`).emit(event, payload); }
function getIO() { return io; }
module.exports = { init, emitToAdmins, emitToUser, getIO };
