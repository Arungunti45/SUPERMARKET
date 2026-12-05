const mongoose=require("mongoose")
const ConnectDB=async()=>{
    const uri=process.env.MONGODB_URI;
    if(!uri){
        console.error("MONGODB_URI environment variable is not set");
        return;
    }
try {
    await mongoose.connect(uri,{dbName:"TodosConnection"})

    // res.json("database connected")
    console.log("database connected");
    
} catch (error) {
    console.log(error);
    
}

}

module.exports={ConnectDB}