const User = require('../Models/userModel');
module.exports.addMember = async (req,res ) => {
    try {
        const {firstName, lastName, email, password,height, weight,goals,subscriptionPlan, startDate,endDate}= req.body
        const role = "member";
        const user = new User ({firstName, lastName, email, password, role, height, weight,goals,subscriptionPlan, startDate,endDate})
        const addUser = await user.save()
        res.status(200).json({message : "Member added successfully", addUser})
    } catch (error) {
        res.status(500).json({message : error.message})
        
    }
}
module.exports.addMemberV2 = async (req,res ) => {
    try {
        //logique
        const userData = req.body;
        userData.role = "member";
        const user = new User (userData);
        const addUser = await user.save();
        res.status(200).json({addUser});
    } catch (error) {
        res.status(500).json({message : error.message})
        
    }
}

module.exports.addMemberWithImage = async (req,res ) => {
    try {
      
        const userData = req.body;
        userData.role = "member";
        
        if(req.file){
            const {filename}=req.file
            userData.user_Image= filename
        }
        const user = new User (userData);
        const addUser = await user.save();
        res.status(200).json({addUser});
    } catch (error) {
        res.status(500).json({message : error.message})

        
    }
}
// Récupérer tous les membres
module.exports.getMembers = async (req, res) => {
  try {
    const members = await User.find({ role: "member" }).populate('assignedCoach', 'firstName lastName email');
    res.status(200).json(members);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports.getMyProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId).select('-password');


    if (!user || !member) return res.status(404).json({ message: 'Profil membre introuvable' });
    res.json({ user, member });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

// Membre met à jour son profil limité (lui-même)
module.exports.updateMyProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const updateData = { ...req.body };

    // Interdire modification de certains champs
    delete updateData.role;
    delete updateData.isActive;
    delete updateData._id;
    delete updateData.assignedCoach; 
    delete updateData.workoutPlan;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true }
    );

    res.status(200).json({ message: "Profil updated", user: updatedUser });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /members/me/metrics
module.exports.updateMemberMetrics = async (req, res) => {
  try {
    const userId = req.user._id;
    const { height, weight, goals } = req.body;

    const updated = await User.findOneAndUpdate(
      { user: userId },
      { $set: { ...(height!=null && {height}), ...(weight!=null && {weight}), ...(goals!=null && {goals}) } },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: 'Membre introuvable' });
    res.json(updated);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

// POST /members/me/progress
module.exports.addProgressLog = async (req, res) => {
  try {
    const userId = req.user._id;
    const { weight, note } = req.body;
    const log = { date: new Date(), ...(weight!=null && {weight}), ...(note && {note}) };

    const updated = await User.findOneAndUpdate(
      { user: userId },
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
    const userId = req.user._id;
    const plans = await WorkoutPlan.find({ member_user_id: userId })
      .populate('coach_user_id', 'firstName lastName email')
      .populate('exercises.exercise', 'name');
    res.json(plans);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};
// GET /members/me/workout-plans/:planId
module.exports.getWorkoutPlanById = async (req, res) => {
  try {
    const userId = req.user._id;
    const { planId } = req.params;
    const plan = await WorkoutPlan.findOne({ _id: planId, member_user_id: userId })
      .populate('coach_user_id', 'firstName lastName email')
      .populate('exercises.exercise', 'name');
    if (!plan) return res.status(404).json({ message: 'Plan introuvable' });
    res.json(plan);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

// GET /members/coaches
module.exports.listCoachs = async (_req, res) => {
  try {
    const coaches = await User.find()
      .populate('user', 'firstName lastName email')
      .select('certifications bio user');
    res.json(coaches);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};
//réserver une séance 
module.exports.reserveClass = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const memberId = req.user._id;
    const { sessionId } = req.body;

    const cs = await ClassSession.findById(sessionId).session(session);
    if (!cs) throw new Error('Séance introuvable');

    if (cs.bookedCount >= cs.capacity) {
      return res.status(400).json({ message: 'Séance complète' });
    }

    // crée la réservation (l’index unique empêchera les doublons)
    await Booking.create([{ sessionId, memberId, status: 'booked' }], { session });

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
    const memberId = req.user._id;
    const { bookingId } = req.params;

    const booking = await Booking.findOne({ _id: bookingId, memberId, status: 'booked' }).session(session);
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
    const memberId = req.user._id;
    const bookings = await Booking.find({ memberId })
      .populate({ path: 'sessionId', populate: { path: 'template', select: 'name level intensity duration' } });
    res.json(bookings);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

module.exports.subscribeToPlan = async (req, res) => {
  try {
    const memberId = req.user._id;
    const { planId, paymentId } = req.body;

    const plan = await MembershipPlan.findById(planId);
    if (!plan) return res.status(404).json({ message: 'Plan introuvable' });

    let paid = false;
    if (paymentId) {
      const p = await Payment.findById(paymentId);
      paid = !!p && p.status === 'succeeded';
    }

    const sub = await Subscription.create({
      member_user_id: memberId,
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

// GET /members/subscriptions/me
module.exports.getMySubscription = async (req, res) => {
  try {
    const memberId = req.user._id;
    const sub = await Subscription.findOne({ member_user_id: memberId }).populate('plan_id', 'name pricePerMonth type');
    if (!sub) return res.status(404).json({ message: 'Aucun abonnement' });
    res.json(sub);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

// PATCH /members/subscriptions/cancel
module.exports.cancelSubscription = async (req, res) => {
  try {
    const memberId = req.user._id;
    const sub = await Subscription.findOneAndUpdate(
      { member_user_id: memberId, status: 'active' },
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

const jwt = require ('jsonwebtoken')
const maxAge = 1*60 // une minute

const createToken = (id) =>{
  return jwt.sign({id}, 'net member secret', {expiresIn :maxAge })
 
}

module.exports.login = async (req, res) => {
    try {
        const {email, password} = req.body
        const user = await User.login(email, password)
        const token = createToken(user._id)
        res.cookie("tokenJwt", token , {httpOnly : false, maxAge : maxAge*1000 })

    
        res.status(200).json({ message : "user logged in", user: user})
    } catch (e) {
        res.status(500).json({message : e.message});
        
    }

}
module.exports.logout = async (req, res) => {
    try {
        res.cookie("tokenJwt", "" , {httpOnly : false, maxAge : 1 })

    
        res.status(200).json({ message : "user logged out"})
    } catch (e) {
        res.status(500).json({message : e.message});
        
    }

}