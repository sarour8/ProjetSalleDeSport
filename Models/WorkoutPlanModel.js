const mongoose = require('mongoose');

const planItemSchema = new mongoose.Schema(
  {
    exercise: { type: mongoose.Schema.Types.ObjectId, ref: 'Exercise', required: true },
    reps: { type: Number, min: 0 },
    sets: { type: Number, min: 0 },
    rest: { type: Number, min: 0 }, // secondes
    notes: { type: String, trim: true },
    order: { type: Number, min: 0 }, // position dans le plan
  },
  { _id: true } // garder un _id pour manipuler chaque item
);

const workoutPlanSchema = new mongoose.Schema(
  {
    title: {type: String, required : true},
  description: String,
  duration: { type: Number, min: 1 }, // en semaines 
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // Coach
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Member
  planItems: [planItemSchema],
  assignedExercises : [{type : mongoose.Schema.Types.ObjectId, ref : 'Exercice'  }] ,
  createdByCoach : {type : mongoose.Schema.Types.ObjectId, ref : 'User'  } ,
}, { timestamps: true });

const WorkoutPlan= mongoose.model('WorkoutPlan', workoutPlanSchema);
module.exports= WorkoutPlan;


