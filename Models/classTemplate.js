const mongoose = require('mongoose');

const classTemplateSchema = new mongoose.Schema({
    name : { type : String , required : true},
    level: String,
    intensity : Number,
    duration : Number,
    description : String,
    classSessions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'ClassSession' }],
} , {timestamps : true });

const ClassTemplate = mongoose.model('ClassTemplate', classTemplateSchema);
module.exports= ClassTemplate;
