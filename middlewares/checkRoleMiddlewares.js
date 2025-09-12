
const jwt = require("jsonwebtoken");
const userModel = require("../Models/userModel");

const checkRole = (allowedRoles) => {
  return async (req, res, next) => {
    try {
      // Vérifier si l'utilisateur est bien injecté par requireAuthUser
      const user = req.user;
      console.log('Utilisateur connecté :', req.user);

      if (!user) {
        return res.status(401).json({ message: "Utilisateur non authentifié" });
      }

      // Vérifier le rôle
      if (!allowedRoles.includes(user.role)) {
        return res.status(403).json({ message: "Accès interdit : rôle insuffisant" });
      }

      // Si tout est OK
      next();

    } catch (error) {
      return res.status(500).json({ message: "Erreur serveur dans checkRole", error });
    }
  };
};

module.exports = {checkRole};
