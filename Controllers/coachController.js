const userModel = require('../Models/userModel');
const Exercise = require('../Models/exerciseModel');
const WorkoutPlan = require('../Models/WorkoutPlanModel'); 


module.exports.addCoach = async (req,res ) => {
    try {
        const {firstName, lastName, email, password,  specialty, experience,certifications}= req.body
        const role = "coach";
        const user = new userModel ({firstName, lastName, email, password,  role, specialty, experience,certifications,assignedMembers: []})
        const addUser = await user.save()
        res.status(200).json({message : "Coach added successfully", addUser})
    } catch (error) {
        res.status(500).json({message : error.message})
        
    }
}
// Récupérer tous les coachs
module.exports.getCoachs = async (req, res) => {
  try {
    const coachs = await userModel.find({ role: "coach" });
    res.status(200).json(coachs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Create a workout plan for a member
 */
module.exports.createWorkoutPlan = async (req, res) => {
  try {
    const { coachId } = req.params;
    const { memberId, title, description, planItems, duration } = req.body; 
    // Vérifier que le coach existe
    const coach = await userModel.findById(coachId);
    if (!coach || coach.role !== 'coach') {
      return res.status(404).json({ message: "Coach not found" });
    }
    // vérifier que le member existe et est bien un membre
    const member = await userModel.findById(memberId);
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
      //createdBy: req.user._id,  coach connecté
      assignedTo: member._id
    });

    await plan.save();
     // Ajouter le plan au membre
    member.workoutPlans.push(plan._id);
    await member.save();

    res.status(201).json({ message: "Workout plan created successfully", workoutPlan: plan });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Assign an existing workout plan to a member
 */
module.exports.assignPlan = async (req, res) => {
  try {
    const { memberId, planId } = req.body;

    // vérifier que le member existe
    const member = await userModel.findById(memberId);
    if (!member || member.role !== 'member') {
      return res.status(404).json({ message: "Member not found" });
    }

    // vérifier que le plan existe
    const plan = await WorkoutPlan.findById(planId);
    if (!plan) {
      return res.status(404).json({ message: "Workout plan not found" });
    }

    // assigner le plan
    plan.assignedTo = member._id;
    await plan.save();

    // ajouter un lien côté membre 
     member.workoutPlans.push(plan._id)
     await member.save();

    res.status(200).json({ message: "Workout plan assigned successfully", workoutPlan: plan });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// Assigner un membre à un coach
// controllers/coachController.js (ou userController.js selon ton projet)

module.exports.assignMemberToCoach = async (req, res) => {
  try {
    const { coachId, memberId } = req.body;

    // Vérifier existence et rôle du coach
    const coach = await userModel.findById(coachId);
    if (!coach || coach.role !== "coach") {
      return res.status(404).json({ message: "Coach not found or invalid role" });
    }

    // Vérifier existence et rôle du membre
    const member = await userModel.findById(memberId);
    if (!member || member.role !== "member") {
      return res.status(404).json({ message: "Member not found or invalid role" });
    }

    // Initialiser le tableau assignedMembers si besoin
    if (!Array.isArray(coach.assignedMembers)) {
      coach.assignedMembers = [];
    }

    // Ajouter le membre au coach si pas déjà présent
    if (!coach.assignedMembers.includes(member._id)) {
      coach.assignedMembers.push(member._id);
      await coach.save();
    }

    // Assigner le coach au membre
    member.assignedCoach = coach._id;
    await member.save();

    res.status(200).json({
      message: "Member assigned to coach successfully ",
      coach,
      member
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Ajouter un exercice (du catalogue) dans un plan d'entraînement
module.exports.addExerciseToPlan = async (req, res) => {
  try {
    const { planId } = req.params;
    const { exerciseId, reps, sets, rest, notes, order } = req.body;

    const plan = await WorkoutPlan.findById(planId);
    if (!plan) return res.status(404).json({ message: 'Workout plan not found' });

    const exercise = await Exercise.findById(exerciseId);
    if (!exercise) return res.status(404).json({ message: 'Exercise not found' });

    // Si aucun override fourni, on prend les defaults du catalogue
    const item = {
      exercise: exercise._id,
      reps: reps ?? exercise.defaultReps ?? 0,
      sets: sets ?? exercise.defaultSets ?? 0,
      rest: rest ?? exercise.defaultRest ?? 0,
      notes: notes ?? '',
      order: order ?? (plan.planItems.length + 1),
    };

    // empêcher les doublons exacts de la même référence + même ordre
    const duplicate = plan.planItems.some(i => String(i.exercise) === String(exercise._id) && i.order === item.order);
     if (duplicate) return res.status(400).json({ message: 'Exercise already in this order in the plan' });

    plan.planItems.push(item);
    await plan.save();

    // Pour renvoyer avec l’exercice peuplé (optionnel)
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

    const plan = await WorkoutPlan.findById(planId);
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

    item.remove(); // supprime le sous-document
    await plan.save();

    //const populated = await plan.populate('planItems.exercise');

    res.status(200).json({
      message: 'Plan item removed successfully',
      workoutPlan: populated,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};