const WorkoutPlan = require('../Models/WorkoutPlanModel');

// Ajouter un plan
module.exports.addWorkoutPlan = async (req, res) => {
  try {
    const plan = new WorkoutPlan(req.body);
    await plan.save();
    res.status(201).json({ message: 'Workout plan added', plan });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Mettre à jour
module.exports.updateWorkoutPlan = async (req, res) => {
  try {
    const { id } = req.params;
    const plan = await WorkoutPlan.findByIdAndUpdate(id, req.body, { new: true });
    if (!plan) return res.status(404).json({ message: 'Workout plan not found' });
    res.status(200).json({ message: 'Workout plan updated', plan });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Supprimer
module.exports.deleteWorkoutPlan = async (req, res) => {
  try {
    const { id } = req.params;
    const plan = await WorkoutPlan.findByIdAndDelete(id);
    if (!plan) return res.status(404).json({ message: 'Workout plan not found' });
    res.status(200).json({ message: 'Workout plan deleted', plan });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Récupérer par ID
module.exports.getWorkoutPlanById = async (req, res) => {
  try {
    const { id } = req.params;
    const plan = await WorkoutPlan.findById(id)
  .populate('exercises', 'name')
  .populate('assignedTo', 'firstName lastName');

    if (!plan) return res.status(404).json({ message: 'Workout plan not found' });
    res.status(200).json({ plan });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports.listWorkoutPlans = async (req, res) => {
  try {
    const plans = await WorkoutPlan.find()
      .populate('exercises', 'name')

      .populate('assignedTo', 'firstName lastName');
    res.status(200).json({ plans });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};