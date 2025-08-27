const userModel = require('../Models/userModel');
module.exports.addMember = async (req,res ) => {
    try {
        const {firstName, lastName, email, password,height, weight,goals,subscriptionPlan, startDate,endDate}= req.body
        const role = "member";
        const user = new userModel ({firstName, lastName, email, password, role, height, weight,goals,subscriptionPlan, startDate,endDate})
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
        const user = new userModel (userData);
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
        const user = new userModel (userData);
        const addUser = await user.save();
        res.status(200).json({addUser});
    } catch (error) {
        res.status(500).json({message : error.message})

        
    }
}
// Récupérer tous les membres
module.exports.getMembers = async (req, res) => {
  try {
    const members = await userModel.find({ role: "member" }).populate('assignedCoach', 'firstName lastName email');
    res.status(200).json(members);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
// Mettre à jour les infos d’un membre
module.exports.updateMember = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await userModel.findOneAndUpdate({ _id: id, role: "member" }, req.body, { new: true });
    res.status(200).json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
