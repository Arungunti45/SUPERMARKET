const mongoose=require("mongoose")


const todosSchema = new mongoose.Schema({

  productname: String,
  productCategory: String,
  productQuantity: Number,
 
  productActualPrice: Number,
  productSellingPrice: Number,
  ProductExpiry: String,
  base64: String, // Image in Base64
  inpValue:Number,
  uploadedBy:String

});



const kathasData = new mongoose.Schema({

   customerName: String,
    customerPhone: String,
    items: String,
    totalMoney: Number,
    moneyGiven: Number,
    interestRate: { type: Number, default: 0 },
    interestType: { type: String, default: "monthly" },
    remainderDate: String,
    uploadedBy:String,
    paymentStatus:String,
    createdAt: { type: Date, default: Date.now }

});
const users=new mongoose.Schema({

  name:String,
  password:String,
  number:String,
  subscription:{
    planName:String,
    amount:Number,
    paymentId:String,
    invoiceId:String,
    activatedAt:Date
  }

})
const printDetails=new mongoose.Schema({
  productName:String,
  actualPrice:Number,
  uploadedBy:String,
  quantity:Number
  
  


})
const StoreDetails=new mongoose.Schema({
storeName:String,
OwnerName:String,
Products:Array,
uploadedBy:String


})
const storePrinting=new mongoose.Schema({

  name:String,
  price:Number,
  quantity:Number,
  uploadedBy:String
})
const additionaldata=new mongoose.Schema({
  productDetails:Array,
  uploadedBy:String
})
const invoiceSchema=new mongoose.Schema({
  invoiceId:String,
  customer:String,
  phone:String,
  paymentMode:String,
  items:Array,
  sellingTotal:Number,
  mrpTotal:Number,
  savings:Number,
  discountPercent:{type:Number,default:0},
  discountAmount:{type:Number,default:0},
  taxPercent:{type:Number,default:0},
  taxAmount:{type:Number,default:0},
  grandTotal:Number,
  totalUnits:Number,
  uploadedBy:String,
  createdAt:{type:Date,default:Date.now}
})

const invoiceModel=mongoose.model("invoiceData",invoiceSchema)
const additionalModel=mongoose.model("additionalData",additionaldata)

// const anotherModel=mongoose.model("anotherData",anotherData)
const storePrintModel=mongoose.model("storePrintDetail",storePrinting)
const storeModel=mongoose.model("storeData",StoreDetails)
const printModel= mongoose.model("printDetail",printDetails)
const todosModel=mongoose.model("todo",todosSchema)
const userModel=mongoose.model("usersData",users)
const kathasModel=mongoose.model("kathasData",kathasData)
module.exports={todosModel,userModel,kathasModel,printModel,storeModel,storePrintModel,additionalModel,invoiceModel}

 