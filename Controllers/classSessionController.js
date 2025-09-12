const ClassSession = require('../Models/classSessionModel');

// Ajouter une session de cours
module.exports.addClassSession = async (req, res) => {
  try {
    const { name, date, startTime, endTime, coachId, maxParticipants } = req.body;
    const session = new ClassSession({ name, date, startTime, endTime, coach: coachId, maxParticipants });
    await session.save();
    res.status(201).json({ message: 'Class session added', session });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Mettre à jour une session
module.exports.updateClassSession = async (req, res) => {
  try {
    const { id } = req.params;
    const session = await ClassSession.findByIdAndUpdate(id, req.body, { new: true });
    if (!session) return res.status(404).json({ message: 'Class session not found' });
    res.status(200).json({ message: 'Class session updated', session });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Supprimer une session
module.exports.deleteClassSession = async (req, res) => {
  try {
    const { id } = req.params;
    const session = await ClassSession.findByIdAndDelete(id);
    if (!session) return res.status(404).json({ message: 'Class session not found' });
    res.status(200).json({ message: 'Class session deleted', session });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Récupérer une session
module.exports.getClassSessionById = async (req, res) => {
  try {
    const { id } = req.params;
    const session = await ClassSession.findById(id).populate('coach');
    if (!session) return res.status(404).json({ message: 'Class session not found' });
    res.status(200).json({ session });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Lister toutes les sessions
module.exports.listClassSessions = async (req, res) => {
  try {
    const sessions = await ClassSession.find().populate('coach');
    res.status(200).json({ sessions });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
