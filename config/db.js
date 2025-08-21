const mongoose = require("mongoose")

module.exports.connectToMongoDb = async () => {
    mongoose.set('strictQuery', false);
    mongoose
    .connect(process.env.url_Db)
    .then(() => { 
        console.log("connect to db") ;
    
    })
    .catch((error) => { 
        console.log(error) })
};
//3FcuHc3eX6iGWsxO
//mongodb+srv://elmahersarra:3FcuHc3eX6iGWsxO@cluster0.b1dfc7l.mongodb.net/