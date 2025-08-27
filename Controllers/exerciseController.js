const Exercise = require('../Models/exerciseModel');
const WorkoutPlan = require('../Models/WorkoutPlanModel'); 

 //Créer un exercice dans le catalogue


exports.createExercise = async (req, res) => {
  try {
    const exercise = await Exercise.create(req.body);
    res.status(201).json({ message: 'Exercise created', exercise });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// Récupérer un exercice par ID
exports.getExerciseById = async (req, res) => {
  try {
    const { id } = req.params;
    const exercise = await Exercise.findById(id);
    if (!exercise) {
      return res.status(404).json({ message: 'Exercise not found' });
    }
    res.status(200).json(exercise);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

 // Mettre à jour un exercice du catalogue

module.exports.updateExercise = async (req, res) => {
  try {
    const { id } = req.params; // récupère l'ID depuis l'URL
    const { 
      name, 
      description, 
      category, 
      targetMuscles, 
      equipment, 
      difficulty, 
      mediaUrl, 
      defaultReps, 
      defaultSets, 
      defaultRest, 
      tags 
    } = req.body;

    // Vérifier si l'exercice existe
    const checkIfExerciseExists = await Exercise.findById(id);
    if (!checkIfExerciseExists) {
      throw new Error("Exercise not found!");
    }

    // Mise à jour de l'exercice
    const updatedExercise = await Exercise.findByIdAndUpdate(
      id,
      {
        $set: {
          name,
          description,
          category,
          targetMuscles,
          equipment,
          difficulty,
          mediaUrl,
          defaultReps,
          defaultSets,
          defaultRest,
          tags
        }
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({ message: "Exercise updated successfully", updatedExercise });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



 // Supprimer un exercice du catalogue (sécurisé : interdit s’il est utilisé dans un plan)

exports.deleteExercise = async (req, res) => {
  try {
    const { id } = req.params;

    // Vérifier s’il est référencé dans au moins un plan
    const inUse = await WorkoutPlan.countDocuments({ 'planItems.exercise': id });
    if (inUse > 0) {
      return res.status(400).json({
        message: 'Cannot delete: exercise is used in one or more workout plans',
      });
    }

    const deleted = await Exercise.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Exercise not found' });

    res.status(200).json({ message: 'Exercise deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


 // Lister les exercices du catalogue 

exports.listExercises = async (req, res) => {
  try {
    const { search, difficulty, category } = req.query;
    const q = {};
    if (search) q.name = { $regex: search, $options: 'i' };
    if (difficulty) q.difficulty = difficulty;
    if (category) q.category = category;

    const exercises = await Exercise.find(q).sort({ name: 1 });
    res.status(200).json(exercises);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
