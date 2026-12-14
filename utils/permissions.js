// Returns true when the signed-in user is an admin or owns the document.
function isOwnerOrAdmin(user, document) {
  if (!user || !document) return false;
  if (user.role === "admin") return true;
  if (!document.owner) return false;
  return String(document.owner) === String(user.id);
}

module.exports = { isOwnerOrAdmin };
