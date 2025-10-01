const  User= require("../Models/userModel");
const bcrypt = require('bcrypt')
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const WorkoutPlan = require('../Models/WorkoutPlanModel');
const ClassSession = require('../Models/classSessionModel');
const Booking = require('../Models/bookingModel');
const MembershipPlan = require('../Models/membershipPlanModel');
const Subscription = require('../Models/subscriptionModel');
const Payment = require('../Models/paymentModel');
const Order = require('../Models/orderModel');
const OrderItem = require('../Models/orderItemModel');
const Product = require('../Models/productModel');
const Exercise = require('../Models/exerciseModel');

const JWT_SECRET = process.env.JWT_SECRET;
const maxAge = 60 * 60; 

const createToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET, { expiresIn: maxAge });
};

module.exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Vérifie les identifiants avec ta méthode statique
    const user = await User.login(email, password);
    const token = createToken(user._id);
    res.cookie("tokenJwt", token, { httpOnly: false, maxAge: maxAge * 1000 });
    res.status(200).json({ message: "user logged in", user });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

module.exports.logout = async (req, res) => {
  try {
    // Vide le cookie
    res.cookie("tokenJwt", "", { httpOnly: false, maxAge: 1 });

    res.status(200).json({ message: "user logged out" });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

//fonctions admin 
module.exports.registerUser = async (req, res) => {
  try {
    const { firstName, lastName, email, password, role, age, phone, gender, image } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already used" });
    }

    // Cas spécial : création admin
    if (role === "admin") {
      const existingAdmin = await User.findOne({ role: "admin" });
      if (existingAdmin) {
        return res.status(400).json({ message: "An admin already exists. Cannot create another one." });
      }
      const newAdmin = new User({
        firstName,
        lastName,
        email,
        password,
        role: "admin",
        age,
        phone,
        gender,
        image,
        isActive: true // admin activé automatiquement
      });

      await newAdmin.save();
      return res.status(201).json({
        message: "Admin created successfully",
        user: { id: newAdmin._id, firstName, lastName, role: "admin" }
      });
    }
    // Cas membre ou coach
    const newUser = new User({
      firstName,
      lastName,
      email,
      password,
      role,
      age,
      phone,
      gender,
      image,
      isActive: false // attend validation admin
    });

    await newUser.save();

    res.status(201).json({
      message: "Account created. Await admin validation.",
      user: { id: newUser._id, firstName, lastName, role }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// récupérer un admin 
module.exports.searchAdmin = async (req, res) => {
  try {
    const admin = await User.findOne({role: 'admin'});
    if (!admin) {
      return res.status(404).json({ message: "No admin found" });
    }
    res.json(admin);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
module.exports.deleteAdmin = async (req, res) => {
  try {
    const admin = await User.findOneAndDelete({role: 'admin'});
    if (!admin) {
      throw new Error( "No Admin found to delete" );
    }
    res.json({ message: "Admin deleted successfuly" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
module.exports.getAllUsers = async (req,res ) => {
    try {
        const usersList = await User.find()

        res.status(200).json({usersList})
    } catch (error) {
        res.status(500).json({message : error.message})
        
    }
}
// Assure-toi d'avoir : app.use(express.json()); dans ton serveur pour parser le JSON

module.exports.searchUserByFirstName = async (req, res) => {
  try {
    //?name=John
    const { name } = req.query; // <-- récupère depuis le body
    if (!name) {
      throw new Error("Please provide a first name");
    }

    const usersList = await User.find({
      firstName: { $regex: name, $options: "i" }, // recherche insensible à la casse
    });

    if (usersList.length === 0) {
      return res.status(404).json({ message: "No user found with this name" });
    }

    res.status(200).json({ usersList });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports.addUser = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      role,           // "coach" ou "member"
      specialty,
      experience,
      certifications,
    } = req.body;

    const userData = { firstName, lastName, email, password, role };

    // Champs spécifiques au coach
    if (role === "coach") {
      userData.specialty = specialty;
      userData.experience = experience;
      userData.certifications = certifications;
      userData.assignedMembers = [];
    }

    // Upload image si présent
    if (req.file) userData.user_Image = req.file.filename;

    const user = new User(userData);
    const addUser = await user.save();

    res.status(200).json({ message: `${role} added successfully`, addUser });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// Récupérer tous les membres
module.exports.getMembers = async (req, res) => {
  try {
    const members = await User.find({ role: "member" }).populate('assignedCoach', 'firstName lastName email');
    res.status(200).json(members);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// Récupérer tous les coachs
module.exports.getCoachs = async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';

    // Projection dynamique selon le rôle de l'utilisateur
    const projection = isAdmin
      ? '' // Admin voit tous les champs
      : 'firstName lastName email certifications bio phone gender isActive'; // Coach/Membre voient seulement ces champs publics

    const coachs = await User.find({ role: 'coach' }).select(projection);

    res.status(200).json({ coachs });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
module.exports.deleteUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // --- Gestion des relations selon le rôle ---
    if (user.role === "coach") {
      // 1. Retirer ce coach de tous ses membres
      await User.updateMany(
        { assignedCoach: user._id },
        { $unset: { assignedCoach: "" } }
      );

      // 2. Retirer ce coach comme creator dans les plans
      await WorkoutPlan.updateMany(
        { createdBy: user._id },
        { $unset: { createdBy: "" } } // ou assigner à un coach "fantôme"
      );
    }

    if (user.role === "member") {
      // 1. Le retirer de la liste assignedMembers de son coach
      if (user.assignedCoach) {
        await User.findByIdAndUpdate(user.assignedCoach, {
          $pull: { assignedMembers: user._id }
        });
      }

      // 2. Retirer ce membre de tous les plans assignedTo
      await WorkoutPlan.updateMany(
        { assignedTo: user._id },
        { $pull: { assignedTo: user._id } }
      );
    }

    // --- Supprimer l'utilisateur ---
    await user.deleteOne();

    res.status(200).json({ message: "User deleted and relationships updated" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
module.exports.getAllUsersSortedByFirstName = async (req, res) => {
  try {
    //logique
    const usersList = await User.find().sort({ firstName: 1 });
    const count = usersList.length;
    res.status(200).json({ count, usersList });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports.deleteUserById = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { id } = req.params;
    const user = await User.findById(id).session(session);
    if (!user) {
      await session.abortTransaction();
      return res.status(404).json({ message: "User not found" });
    }

    // --- Si c'est un coach ---
    if (user.role === "coach") {
      // Retirer ce coach de tous ses membres
      await User.updateMany(
        { assignedCoach: user._id },
        { $unset: { assignedCoach: "" } },
        { session }
      );

      // Retirer ce coach comme créateur dans les plans
      await WorkoutPlan.updateMany(
        { createdBy: user._id },
        { $unset: { createdBy: "" } },
        { session }
      );

      // Optionnel : supprimer ses séances ou sessionsHosted si nécessaire
      // await ClassSession.deleteMany({ coachId: user._id }, { session });
    }

    // --- Si c'est un membre ---
    if (user.role === "member") {
      // Retirer de la liste assignedMembers de son coach
      if (user.assignedCoach) {
        await User.findByIdAndUpdate(
          user.assignedCoach,
          { $pull: { assignedMembers: user._id } },
          { session }
        );
      }

      // Retirer de tous les plans d'entraînement
      await WorkoutPlan.updateMany(
        { assignedTo: user._id },
        { $pull: { assignedTo: user._id } },
        { session }
      );

      // Supprimer toutes les réservations
      await Booking.deleteMany({ memberId: user._id }, { session });

      // Supprimer les abonnements
      await Subscription.deleteMany({ member_user_id: user._id }, { session });

      // Supprimer les commandes et leurs items
      const orders = await Order.find({ memberId: user._id }).session(session);
      for (const order of orders) {
        await OrderItem.deleteMany({ orderId: order._id }, { session });
      }
      await Order.deleteMany({ memberId: user._id }, { session });

      // Supprimer les paiements liés
      await Payment.deleteMany({ orderId: { $in: orders.map(o => o._id) } }, { session });
    }

    // --- Supprimer l'utilisateur ---
    await user.deleteOne({ session });

    await session.commitTransaction();
    session.endSession();

    res.status(200).json({ message: "User deleted and all related data cleaned up" });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ message: error.message });
  }
};

// Liste des comptes en attente
module.exports.getPendingUsers = async (req, res) => {
  try {
    const pendingUsers = await User.find({ isActive: false })
    res.status(200).json({ pendingUsers })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}
// Activer un compte (admin)
module.exports.activateUser = async (req, res) => {
  try {
    const { userId } = req.params
    const user = await User.findById(userId)
    if (!user) return res.status(404).json({ message: 'User not found' })

    user.isActive = true
    // Optionnel: attribuer permissions initiales en fonction du rôle
    await user.save()
    res.status(200).json({ message: 'User activated', user })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}
// Bloquer / désactiver un compte
module.exports.deactivateUser = async (req, res) => {
  try {
    const { userId } = req.params
    const user = await User.findById(userId)
    if (!user) return res.status(404).json({ message: 'User not found' })
    user.isActive = false
    await user.save()
    res.status(200).json({ message: 'User deactivated', user })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}
// Modifier permissions d'un utilisateur (admin)
module.exports.updatePermissions = async (req, res) => {
  try {
    const { userId } = req.params
    const { permissions } = req.body
    const user = await User.findById(userId)
    if (!user) return res.status(404).json({ message: 'User not found' })
    user.permissions = { ...user.permissions, ...permissions }
    await user.save()
    res.status(200).json({ message: 'Permissions updated', user })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}
// Récupérer un membre ou coach par ID
module.exports.getUserById = async (req,res ) => {
    try {
    const user = await User.findById(req.params.id)
      .populate('assignedCoach', 'firstName lastName email')
      .populate('assignedMembers', 'firstName lastName email')
      .populate('workoutPlans');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}
 // Assign a coach to a member (for admin)
module.exports.assignCoachToMember = async (req, res) => {
  try {
    const { memberId, coachId } = req.body;

    if (!memberId || !coachId) {
      return res.status(400).json({ message: 'MemberId and CoachId are required' });
    }
    // Récupérer les utilisateurs
    const [member, coach] = await Promise.all([
      User.findById(memberId),
      User.findById(coachId)
    ]);
    //const member = await User.findById(memberId)
    //const coach = await User.findById(coachId)
    if (!member || member.role !== 'member') {
      return res.status(400).json({ message: 'Selected user is not a member' });
    }
    if (!coach || coach.role !== 'coach') {
      return res.status(400).json({ message: 'Selected user is not a coach' });
    }
    // Nettoyage : retirer tout membre "fantôme" dans assignedMembers du coach
    coach.assignedMembers = coach.assignedMembers.filter(
      id => id && id.toString() !== memberId
    );
    // Si le membre avait déjà un coach différent, le retirer de l'ancien coach
    if (member.assignedCoach && member.assignedCoach.toString() !== coachId) {
      const oldCoach = await User.findById(member.assignedCoach);
      if (oldCoach) {
        oldCoach.assignedMembers = oldCoach.assignedMembers.filter(
          id => id.toString() !== memberId
        );
        await oldCoach.save();
      }
    }
    // Assigner le nouveau coach au membre
    member.assignedCoach = coach._id;
    await member.save();
    // Ajouter le membre à la liste du coach si non présent
    if (!coach.assignedMembers.some(id => id.toString() === memberId)) {
      coach.assignedMembers.push(member._id);
      await coach.save();
    }
    res.status(200).json({
      message: `Coach ${coach.firstName} successfully assigned to Member ${member.firstName}`
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

  // Admin peut mettre à jour n'importe quel utilisateur (member ou coach)
module.exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    // Gestion de l'image si upload via multer
    if (req.file) {
      updateData.user_Image = req.file.filename;
    }

    // Vérifier si l'utilisateur existe
    const userToUpdate = await User.findById(id);
    if (!userToUpdate) return res.status(404).json({ message: "Utilisateur introuvable" });

    // Mise à jour
    const updatedUser = await User.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true } // retourne l'objet mis à jour
    );

    res.status(200).json({ message: "Utilisateur mis à jour avec succès", user: updatedUser });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
//fonction commune 
module.exports.getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password -__v");
    
    if (!user) {
      return res.status(404).json({ message: "Profile not found" });
    }
    res.status(200).json({
      message: "Profile retrieved successfully",
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        phone: user.phone,
        gender: user.gender,
        isActive: user.isActive,
        user_Image: user.user_Image,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

module.exports.updateMyProfile = async (req, res) => {
  try {
    const updateData = { ...req.body };

    // Restrictions
    delete updateData.role;
    delete updateData.isActive;
    delete updateData._id;
    delete updateData.assignedCoach;
    delete updateData.workoutPlan;

    // Handle image upload if provided
    if (req.file) {
      updateData.user_Image = req.file.filename;
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      { new: true }
    ).select("-password");
    res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (err) {
    res.status(500).json({ message:  err.message });
  }
};
// -------Member ------
module.exports.updateMemberMetrics = async (req, res) => {
  try {
    const { height, weight, goals } = req.body;

    const updated = await User.findByIdAndUpdate(
    req.user._id,
    { $set: { ...(height!=null && {height}), ...(weight!=null && {weight}), ...(goals!=null && {goals}) } },
    { new: true }
);
    if (!updated) return res.status(404).json({ message: 'Membre introuvable' });
    res.json(updated);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

module.exports.addProgressLog = async (req, res) => {
  try {
    const { weight, note } = req.body;
    const log = { date: new Date(), ...(weight!=null && {weight}), ...(note && {note}) };

      const updated = await User.findByIdAndUpdate(
    req.user._id,
    { $push: { progressLogs: log } },
    { new: true }
  );
    if (!updated) return res.status(404).json({ message: 'Membre introuvable' });
    res.json({ message: 'Progression ajoutée', progressLogs: updated.progressLogs });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

// GET /members/me/workout-plans
module.exports.getMyWorkoutPlans = async (req, res) => {
  try {
    const plans = await WorkoutPlan.find({ assignedTo: req.user._id})
      .populate('createdBy', 'firstName lastName email')
      .populate('planItems.exercise', 'name');
    res.json(plans);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

// GET /members/me/workout-plans/:planId
module.exports.getWorkoutPlanById = async (req, res) => {
  try {
    const { planId } = req.params;
    const plan = await WorkoutPlan.findOne({ _id: planId, member_user_id: req.user._id})
      .populate('coach_user_id', 'firstName lastName email')
      .populate('exercises.exercise', 'name');
    if (!plan) return res.status(404).json({ message: 'Plan introuvable' });
    res.json(plan);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

module.exports.reserveClass = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { sessionId } = req.body;

    const cs = await ClassSession.findById(sessionId).session(session);
    if (!cs) throw new Error('Séance introuvable');

    if (cs.bookedCount >= cs.capacity) {
      return res.status(400).json({ message: 'Séance complète' });
    }

    // crée la réservation (l’index unique empêchera les doublons)
    await Booking.create([{ sessionId, memberId: req.user._id, status: 'booked' }], { session });

    // incrémente le nombre de places
    cs.bookedCount += 1;
    await cs.save({ session });

    await session.commitTransaction();
    res.status(201).json({ message: 'Réservation confirmée' });
  } catch (e) {
    await session.abortTransaction();
    if (e.code === 11000) {
      return res.status(409).json({ message: 'Déjà réservé pour cette séance' });
    }
    res.status(500).json({ message: e.message });
  } finally {
    session.endSession();
  }
};

// DELETE /members/bookings/:bookingId
module.exports.cancelBooking = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findOne({ _id: bookingId, memberId: req.user._id, status: 'booked' }).session(session);
    if (!booking) return res.status(404).json({ message: 'Réservation introuvable ou déjà annulée' });

    const cs = await ClassSession.findById(booking.sessionId).session(session);
    if (!cs) throw new Error('Séance introuvable');

    booking.status = 'cancelled';
    await booking.save({ session });

    cs.bookedCount = Math.max(0, (cs.bookedCount || 0) - 1);
    await cs.save({ session });

    await session.commitTransaction();
    res.json({ message: 'Réservation annulée' });
  } catch (e) {
    await session.abortTransaction();
    res.status(500).json({ message: e.message });
  } finally {
    session.endSession();
  }
};


// GET /members/bookings
module.exports.listMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ memberId : req.user._id})
      .populate({ path: 'sessionId', populate: { path: 'template', select: 'name level intensity duration' } });
    res.json(bookings);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

module.exports.subscribeToPlan = async (req, res) => {
  try {
    const { planId, paymentId } = req.body;

    const plan = await MembershipPlan.findById(planId);
    if (!plan) return res.status(404).json({ message: 'Plan introuvable' });

    let paid = false;
    if (paymentId) {
      const p = await Payment.findById(paymentId);
      paid = !!p && p.status === 'succeeded';
    }

    const sub = await Subscription.create({
      member_user_id: req.user._id,
      plan_id: planId,
      startAt: new Date(),
      status: paid ? 'active' : 'active', // active (tu peux décider d’exiger le paiement avant d’activer)
      paid: paid
    });

    res.status(201).json(sub);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

module.exports.getMySubscription = async (req, res) => {
  try {
    
    const sub = await Subscription.findOne({ member_user_id: req.user._id}).populate('plan_id', 'name pricePerMonth type');
    if (!sub) return res.status(404).json({ message: 'Aucun abonnement' });
    res.json(sub);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

module.exports.cancelSubscription = async (req, res) => {
  try {
    const sub = await Subscription.findOneAndUpdate(
      { member_user_id: req.user._id, status: 'active' },
      { $set: { status: 'canceled' } },
      { new: true }
    );
    if (!sub) return res.status(404).json({ message: 'Abonnement introuvable ou déjà inactif' });
    res.json({ message: 'Abonnement annulé', subscription: sub });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

module.exports.placeOrder = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const memberId = req.user._id;
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Aucun article' });
    }

    // calcule le total
    let total = 0;
    for (const it of items) {
      const prod = await Product.findById(it.productId).session(session);
      if (!prod) throw new Error('Produit introuvable');
      if (it.qty <= 0) throw new Error('Quantité invalide');
      total += prod.price * it.qty;
    }

    const order = await Order.create([{ memberId, status: 'pending', total }], { session });

    // créer les items
    for (const it of items) {
      const prod = await Product.findById(it.productId).session(session);
      await OrderItem.create([{
        orderId: order[0]._id,
        productId: prod._id,
        qty: it.qty,
        unitPrice: prod.price
      }], { session });
    }

    await session.commitTransaction();
    res.status(201).json({ orderId: order[0]._id, total });
  } catch (e) {
    await session.abortTransaction();
    res.status(500).json({ message: e.message });
  } finally {
    session.endSession();
  }
};

// GET /members/orders
module.exports.getMyOrders = async (req, res) => {
  try {
    const memberId = req.user._id;
    const orders = await Order.find({ memberId }).sort({ _id: -1 });
    res.json(orders);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

//order details
module.exports.getOrderDetails = async (req, res) => {
  try {
    const memberId = req.user._id;
    const { orderId } = req.params;

    const order = await Order.findOne({ _id: orderId, memberId });
    if (!order) return res.status(404).json({ message: 'Commande introuvable' });

    const items = await OrderItem.find({ orderId }).populate('productId', 'name price');
    res.json({ order, items });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

module.exports.initiatePayment = async (req, res) => {
  try {
    const memberId = req.user._id;
    const { orderId, processor = 'manual' } = req.body;

    const order = await Order.findOne({ _id: orderId, memberId, status: 'pending' });
    if (!order) return res.status(404).json({ message: 'Commande introuvable ou déjà payée' });

    const payment = await Payment.create({
      orderId: order._id,
      amount: order.total,
      status: 'pending',
      processor,
      processorRef: 'SIMULATED'
    });

    // Dans un vrai flow Stripe: renvoyer clientSecret ici
    res.status(201).json({ paymentId: payment._id, amount: payment.amount });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

module.exports.confirmPayment = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const memberId = req.user._id;
    const { paymentId, status } = req.body;

    const payment = await Payment.findById(paymentId).session(session);
    if (!payment) return res.status(404).json({ message: 'Paiement introuvable' });

    const order = await Order.findOne({ _id: payment.orderId, memberId }).session(session);
    if (!order) return res.status(404).json({ message: 'Commande introuvable' });

    payment.status = status;
    if (status === 'succeeded') {
      payment.paidAt = new Date();
      order.status = 'paid';

      // décrémenter le stock à la confirmation du paiement
      const items = await OrderItem.find({ orderId: order._id }).session(session);
      for (const it of items) {
        const prod = await Product.findById(it.productId).session(session);
        if (!prod) throw new Error('Produit introuvable');
        if (prod.stock < it.qty) throw new Error(`Stock insuffisant pour ${prod.name}`);
        prod.stock -= it.qty;
        await prod.save({ session });
      }
    }
    await payment.save({ session });
    await order.save({ session });

    await session.commitTransaction();
    res.json({ message: 'Statut paiement mis à jour', paymentStatus: payment.status, orderStatus: order.status });
  } catch (e) {
    await session.abortTransaction();
    res.status(500).json({ message: e.message });
  } finally {
    session.endSession();
  }
};

// ----- pour coach ---

module.exports.createWorkoutPlan = async (req, res) => {
  try {
    const coachId = req.user._id;
    const { memberId, title, description, planItems, duration } = req.body; 
    // Vérifier que le coach existe
    const coach = await User.findById(coachId);
    if (!coach || coach.role !== 'coach') {
      return res.status(404).json({ message: "Coach not found" });
    }
    // vérifier que le member existe et est bien un membre
    const member = await User.findById(memberId);
    if (!member || member.role !== 'member') {
      return res.status(404).json({ message: "Member not found" });
    }
    // créer le plan
    const plan = new WorkoutPlan({
      title,
      description,
      planItems: planItems || [],
      duration,
      createdBy: coach._id,
      assignedTo: [member._id]
    });

    await plan.save();
     // Ajouter le plan au membre
    if (!member.workoutPlans.includes(plan._id)) {
      member.workoutPlans.push(plan._id);
      await member.save();
    }

    res.status(201).json({ message: "Workout plan created successfully", workoutPlan: plan });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports.assignPlan = async (req, res) => {
  try {
    const { memberId, planId } = req.body;

    // vérifier que le member existe
    const member = await User.findById(memberId);
    if (!member || member.role !== 'member') {
      return res.status(404).json({ message: "Member not found" });
    }

    // vérifier que le plan existe
    const plan = await WorkoutPlan.findById(planId);
    if (!plan) {
      return res.status(404).json({ message: "Workout plan not found" });
    }

    // assigner le plan
    if (!plan.assignedTo.includes(member._id)) {
    plan.assignedTo.push(member._id);
    await plan.save();
}

    // ajouter un lien côté membre 
     if (!member.workoutPlans.includes(plan._id)) {
      member.workoutPlans.push(plan._id);
      await member.save();
    }

    res.status(200).json({ message: "Workout plan assigned successfully", workoutPlan: plan });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
  
// Ajouter un exercice (existant ou nouveau) à un plan
module.exports.addExerciseToPlan = async (req, res) => {
  try {
    const { planId } = req.params;
    const { exerciseId, name, description, category, targetMuscles, equipment, difficulty, mediaUrl, reps, sets, rest, notes, order } = req.body;

    const plan = await WorkoutPlan.findById(planId);
    if (!plan) return res.status(404).json({ message: 'Workout plan not found' });

    let exercise;

    // Si exerciseId fourni -> on prend l'exercice existant
    if (exerciseId) {
      exercise = await Exercise.findById(exerciseId);
      if (!exercise) return res.status(404).json({ message: 'Exercise not found' });
    } else {
      // Sinon création d'un nouvel exercice dans le modèle Exercise
      exercise = new Exercise({
        name,
        description,
        category,
        targetMuscles,
        equipment,
        difficulty,
        mediaUrl,
        defaultReps: reps ?? 0,
        defaultSets: sets ?? 0,
        defaultRest: rest ?? 0
      });
      await exercise.save();
    }

    const itemOrder = order ?? (plan.planItems.length + 1);

    const duplicate = plan.planItems.some(
      i => String(i.exercise) === String(exercise._id) && i.order === itemOrder
    );
    if (duplicate) return res.status(400).json({ message: 'Exercise already in this order in the plan' });

    const item = {
      exercise: exercise._id,
      reps: reps ?? exercise.defaultReps ?? 0,
      sets: sets ?? exercise.defaultSets ?? 0,
      rest: rest ?? exercise.defaultRest ?? 0,
      notes: notes ?? '',
      order: itemOrder
    };

    plan.planItems.push(item);
    if (!plan.Exercises.some(e => e.toString() === exercise._id.toString())) {
      plan.Exercises.push(exercise._id);
    }
    await plan.save();

    const populated = await plan.populate('planItems.exercise');

    res.status(200).json({
      message: 'Exercise added to plan successfully',
      workoutPlan: populated,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
    
//Modifier un item (reps/sets/rest/notes/order) dans un plan
module.exports.updateExerciseInPlan = async (req, res) => {
  try {
    const { planId, itemId } = req.params;
    const { reps, sets, rest, notes, order } = req.body;

    const plan = await WorkoutPlan.findById(planId).populate('planItems.exercise');
    if (!plan) return res.status(404).json({ message: 'Workout plan not found' });
    
    const item = plan.planItems.id(itemId);
    if (!item) return res.status(404).json({ message: 'Plan item not found' });

    if (reps !== undefined) item.reps = reps;
    if (sets !== undefined) item.sets = sets;
    if (rest !== undefined) item.rest = rest;
    if (notes !== undefined) item.notes = notes;
    if (order !== undefined) item.order = order;

    await plan.save();
    const populated = await plan.populate('planItems.exercise');

    res.status(200).json({
      message: 'Plan item updated successfully',
      workoutPlan: populated,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// Supprimer un item du plan
module.exports.removeExerciseFromPlan = async (req, res) => {
  try {
    const { planId, itemId } = req.params;

    const plan = await WorkoutPlan.findById(planId);
    if (!plan) return res.status(404).json({ message: 'Workout plan not found' });

    const item = plan.planItems.id(itemId);
    if (!item) return res.status(404).json({ message: 'Plan item not found' });

    plan.planItems.pull(itemId); // supprime le sous-document
    await plan.save();

    const populated = await plan.populate('planItems.exercise');

    res.status(200).json({
      message: 'Plan item removed successfully',
      workoutPlan: populated,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// Récupérer tous les plans créés par un coach
module.exports.getWorkoutPlansByCoach = async (req, res) => {
  try {
     const coachId = req.user._id;
    const plans = await WorkoutPlan.find({ createdBy: coachId }).populate('assignedTo planItems.exercise');
    res.status(200).json({ workoutPlans: plans });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

 // Récupérer tous les plans assignés à un membre
module.exports.getWorkoutPlansByMember = async (req, res) => {
  try {
    const { memberId } = req.params;
    const plans = await WorkoutPlan.find({ assignedTo: memberId }).populate('createdBy planItems.exercise');
    res.status(200).json({ workoutPlans: plans });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
 // Supprimer un plan d'entraînement
module.exports.removeWorkoutPlan = async (req, res) => {
  try {
    const { planId } = req.params;
    const plan = await WorkoutPlan.findById(planId);
    if (!plan) return res.status(404).json({ message: 'Workout plan not found' });

    // Retirer le plan côté membres
    await User.updateMany(
      { workoutPlans: plan._id },
      { $pull: { workoutPlans: plan._id } }
    );

    await plan.deleteOne();
    res.status(200).json({ message: 'Workout plan removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
module.exports.getUserByRole= async (req,res ) => {
    try {
        //logique
        const role = req.params.role
        const user = await userModel.find({role : role}).sort({role : 1})

        res.status(200).json({user})
    } catch (error) {
        res.status(500).json({message : error.message})
        
    }
}









    