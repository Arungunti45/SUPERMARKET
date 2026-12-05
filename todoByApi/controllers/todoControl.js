const {
  anotherModel,
  todosModel,
  userModel,
  kathasModel,
  printModel,
  storeModel,
  storePrintModel,
  additionalModel,
  invoiceModel,
} = require("../models/TodoModels.js");
const Razorpay = require("razorpay");
// const escpos = require('escpos');

// const USB = require("escpos-usb");

// Get all todos

const getKhatas = async (req, res) => {
  try {
    const Data = await kathasModel.find({ uploadedBy: req.userId });
    res.json(Data);
  } catch (error) {
    res.status(404).json(error);
  }
};
const deleteKhatas = async (req, res) => {
  const id = req.params.id;
  try {
    const deletedProduct = await kathasModel.findByIdAndDelete(id);
    res.json(deletedProduct);
  } catch (error) {
    res.json(error);
  }
};
const updateKhatas = async (req, res) => {
  const id = req.params.id;
  const { money, partialAmount } = req.body;
  try {
    const data = await kathasModel.findById(id);
    if (!data) {
      return res.status(404).json({ message: "Khata record not found" });
    }

    if (partialAmount !== undefined) {
      const addAmount = Number(partialAmount);
      if (isNaN(addAmount) || addAmount <= 0) {
        return res.status(400).json({ message: "Partial amount must be greater than 0" });
      }
      const nextGiven = Math.min(Number(data.moneyGiven || 0) + addAmount, Number(data.totalMoney || 0));
      const isCleared = nextGiven >= Number(data.totalMoney || 0);
      const updated = await kathasModel.findByIdAndUpdate(
        id,
        {
          moneyGiven: nextGiven,
          paymentStatus: isCleared ? "cleared" : "pending",
        },
        { new: true }
      );
      return res.json(updated);
    }

    const updatedStatus = "cleared";
    const updatedProduct = await kathasModel.findByIdAndUpdate(
      id,
      {
        paymentStatus: updatedStatus,
        totalMoney: 0,
      },
      { new: true }
    );
    res.json(updatedProduct);
  } catch (error) {
    res.status(500).json(error);
  }
};
const addKhatas = async (req, res) => {
  try {
    const newProduct = await new kathasModel({
      uploadedBy: req.userId,
      ...req.body,
    });
    const NewData = await newProduct.save();
    res.status(200).json(NewData);
  } catch (error) {
    res.status(200).json(error);
  }
};
const getAllProducts = async (req, res) => {
  try {
    const todosData = await todosModel.find({ uploadedBy: req.userId });
    // console.log(todosData)

    res.status(200).json(todosData);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch todos", error });
  }
};

// Add a new todo
const addProducts = async (req, res) => {
  const {
    productname,
    productActualPrice,
    productCategory,
    productQuantity,
    productSellingPrice,
    ProductExpiry,
    base64,
  } = req.body;
  console.log(req.userId, "userid");
  console.log(productname, "name");

  if (!productname || String(productname).trim().length < 2) {
    return res.status(400).json({ message: "Product name must be at least 2 characters" });
  }
  if (!/^[a-zA-Z][a-zA-Z0-9\s&.,'()-]*$/.test(String(productname).trim())) {
    return res.status(400).json({ message: "Product name must start with a letter (not only numbers)" });
  }
  if (!productCategory) {
    return res.status(400).json({ message: "Product category is required" });
  }
  if (Number(productQuantity) <= 0 || Number(productActualPrice) <= 0 || Number(productSellingPrice) <= 0) {
    return res.status(400).json({ message: "Quantity and prices must be greater than 0" });
  }
  if (Number(productSellingPrice) < Number(productActualPrice)) {
    return res.status(400).json({ message: "Selling price cannot be less than MRP / Actual price" });
  }

  try {
    // const data=req.body
    // console.log(data);

    const newProduct = new todosModel({
      productname: productname,
      productCategory: productCategory,
      productQuantity: productQuantity,

      productActualPrice: productActualPrice,
      productSellingPrice: productSellingPrice,
      ProductExpiry: ProductExpiry,
      base64: base64,
      inpValue: productQuantity,

      uploadedBy: req.userId,

      // userId comes from middleware
    });
    const user = await newProduct.save();
    // await newProduct.save();
    console.log(user, "user");

    res.json(user);
  } catch (error) {
    res.status(400).json(error);
  }
};

const updateTodos = async (req, res) => {
  try {
    const id = req.params.id;
    const { counter, quantity } = req.body; // Both should be numbers

    // Fetch existing document
    const gettodo = await todosModel.findById(id);
    if (!gettodo) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Calculate new values
    const updatedQuantity = Number(gettodo.productQuantity) + Number(counter);
    const newValue = Number(quantity + 1); // Or your intended calculation

    // Update the product
    const updatedProduct = await todosModel.findByIdAndUpdate(
      id,
      {
        productQuantity: updatedQuantity,
        inpValue: newValue,
      },
      { new: true }
    );

    res.status(200).json(updatedProduct);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: "Failed to update product", error });
  }
};

const updateDecrease = async (req, res) => {
  try {
    const id = req.params.id;
    const gettodo = await todosModel.findById(id);

    const count = Number(req.body.counter);
    //  const Currquantity=Number(req.body.quantity)
    const updatedTodo = Number(gettodo.productQuantity) + count; // ✅ FIX 2
    // const updatedValue=Number(gettodo.inpValue=Currquantity)

    const updatedProduct = await todosModel.findByIdAndUpdate(
      id,
      { productQuantity: updatedTodo },
      { new: true }
    );

    res.status(200).json(updatedProduct);
  } catch (error) {
    res.status(400).json({ message: "Failed to update product", error });
  }
};

// Delete a todo by ID
const deletetodos = async (req, res) => {
  console.log(req, "sdifyheu");

  const id = req.params.id;
  console.log(id, "identidty");

  try {
    const deletedProduct = await todosModel.findByIdAndDelete(id);
    res.status(200).json(deletedProduct);
  } catch (error) {
    console.log(error);
  }
};

const expiryDateHandler = async (req, res) => {
  const { expiry } = req.body.expire;

  try {
    const updatedProduct = await todosModel.findByIdAndUpdate(
      id,
      { DateofExpiry: expiry }, // ✅ Only update this field
      { new: true }
    );

    console.log(updatedProduct, "Updated Document");

    res.status(200).json(updatedProduct);
  } catch (error) {
    console.log(error);
    res.status(400).json({ message: "Failed to update product", error });
  }
};

const PaymentProcess = async (req, res) => {
  const pay = new Razorpay({
    key_id: process.env.RAZOR_PAY_KEY_ID,
    key_secret: process.env.RAZOR_PAY_SECRET_KEY,
  });
  console.log(pay.orders, "pay");

  try {
    const { amount } = req.body; // Amount in INR
    if (!amount) return res.status(400).json({ message: "Amount is required" });

    const options = {
      amount: amount * 100, // Convert to paise
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await pay.orders.create(options);
    console.log(order, "hello");

    res.status(200).json(order);
  } catch (error) {
    console.error("Error creating Razorpay order:", error);
    res.status(500).json({ message: "Error creating order" });
  }
};

// Get a single todo by ID
const getOne = async (req, res) => {
  try {
    const { id } = req.params;
    const gettodo = await todosModel.findById(id);
    res.status(200).json(gettodo);
  } catch (error) {
    res.status(400).json({ message: "Failed to get todo", error });
  }
};
const MoreDetails = async (req, res) => {
  const id = req.params.id;

  console.log(id, "wjehwu");

  try {
    const todosData = await todosModel.findById(id);
    console.log(todosData);

    res.status(200).json(todosData);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch todos", error });
  }
};

const LoginController = async (req, res) => {
  const { name, password } = req.body;

  try {
    const userData = await userModel.findOne({ name: name });
    if (userData) {
      const compared = await bcrypt.compare(password, userData.password);

      if (compared === true) {
        const token = jwt.sign(
          userData.toObject(),
          process.env.JWT_SECRET_KEY,
          { expiresIn: "2400h" }
        );

        console.log(token);
        res.json({
          userDetails: { name: name, mobileNum: userData.number },
          accessToken: { token },
        });
      } else {
        res.json("error occured in validation");
      }
    } else {
      res.json("no data found");
    }
  } catch (error) {
    console.log(error);
  }
};

const signupController = async (req, res) => {
  const { name, password } = req.body;

  try {
    const userData = await userModel.findOne({ name: name });
    if (userData) {
      const compared = bcrypt.compare(password, userData.password);

      if (compared === true) {
        const token = jwt.sign(
          userData.toObject(),
          process.env.JWT_SECRET_KEY,
          { expiresIn: "2400h" }
        );

        console.log(token);
        res.json({
          userDetails: { name: name, mobileNum: userData.number },
          accessToken: { token },
        });
      } else {
        res.json("error occured in validation");
      }
    } else {
      res.json("no data found");
    }
  } catch (error) {
    console.log(error);
  }
};

const postPrints = async (req, res) => {
  try {
    // const userId = req.userId; // from auth middleware
    const { pName, selling, quantity } = req.body;
    console.log(pName, selling);

    // Validate request

    // Ensure quantity is a number

    // Check if product already exists for this user
    const existingProduct = await printModel.findOne({
      productName: pName,
    });

    if (existingProduct) {
      const updatedProduct = await printModel.findOneAndUpdate(
        { productName: pName },
        {
          productName: pName,
          actualPrice: selling,
          quantity: Number(quantity + 1),

          uploadedBy: req.userId,
        }
      );
      // If exists, increment quantity
      // existingProduct.quantity += 1;
      const saved = await updatedProduct.save();
      return res.status(200).json(saved);
    } else {
      // If not exists, create new product
      const newProduct = new printModel({
        productName: pName,
        actualPrice: selling,
        uploadedBy: req.userId,
        quantity: 1,
      });
      const savedProduct = await newProduct.save();
      return res.status(200).json(savedProduct);
    }
  } catch (err) {
    console.error("Error in postPrints:", err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
};

const getPrintDetails = async (req, res) => {
  try {
    const Data = await printModel.find({ uploadedBy: req.userId });
    res.json(Data);
  } catch (error) {
    res.status(404).json(error);
  }
};

const deletebillprint = async (req, res) => {
  // const id=req.userId
  try {
    const result = await printModel.deleteMany({ uploadedBy: req.userId });
    res.status(200).json({
      message: `All items deleted successfully`,
      deletedCount: result.deletedCount,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error deleting items" });
  }
};

const deletestorebillItems = async (req, res) => {
  try {
    const deleted = await printModel.deleteMany({ uploadedBy: req.userId });
    console.log(deleted);
    res.json(deleted);
  } catch (error) {
    res.json(error);
  }
};

const postStoreData = async (req, res) => {
  console.log(req.body, "bodyyyyyy");

  console.log(req.userId, "userid");

  const { storeName, storeOwner, products } = req.body;
  console.log(storeName, "name of the storeee");

  try {
    // const data=req.body
    // console.log(data);

    const newProduct = new storeModel({
      uploadedBy: req.userId,
      storeName: storeName,
      OwnerName: storeOwner,
      Products: products,

      // userId comes from middleware
    });
    const user = await newProduct.save();
    // await newProduct.save();
    console.log(user, "user");

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getYourProducts = async (req, res) => {
  try {
    const Data = await storeModel.find({ uploadedBy: req.userId });
    res.json(Data);
  } catch (error) {
    res.status(404).json(error);
  }
};

const printStoreBill = async (req, res) => {
  const userId = req.userId;
  const { name, price, quantity } = req.body;

  try {
    // Find if the product already exists
    const existingProduct = await storePrintModel.findOne({ name: name });

    if (existingProduct) {
      // Increment quantity
      const updatedQty = (existingProduct.quantity || 0) + Number(1);
      const updatedProduct = await storePrintModel.findOneAndUpdate(
        { name: name },
        { quantity: updatedQty },
        { new: true }
      );
      return res.json(updatedProduct);
    } else {
      // Create new product
      const newProduct = new storePrintModel({
        name,
        price,
        quantity: quantity,
        uploadedBy: userId,
      });
      const savedProduct = await newProduct.save();
      return res.json(savedProduct);
    }
  } catch (error) {
    console.error("Error in printStoreBill:", error);
    return res.status(500).json({ error: error });
  }
};

const getStoreBill = async (req, res) => {
  try {
    const Data = await storePrintModel.find({ uploadedBy: req.userId });
    res.json(Data);
  } catch (error) {
    res.json(error);
  }
};

const removeItem = async (req, res) => {
  const { prod } = req.body;

  try {
    const deleted = await storePrintModel.deleteMany({ name: prod.name });
    res.json(deleted);
    console.log(deleted, "reulted");

    // console.log("resulteddddd");
  } catch (error) {
    res.json(error);
  }
};

const deletestorebillprint = async (req, res) => {
  // console.log("odiyamma badava");
  // const id=req.userId

  try {
    const result = await storePrintModel.deleteMany({ uploadedBy: req.userId });
    res.status(200).json({
      message: `All items deleted successfully`,
      deletedCount: result.deletedCount,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error deleting items" });
  }
};

const postAdditionalData = async (req, res) => {
  const { AllData } = req.body;
  console.log(AllData, "filterrr");

  console.log(req.userId);

  try {
    const postedData = new additionalModel({
      productDetails: AllData,
      uploadedBy: req.userId,
    });
    console.log(postedData, "posted data");

    res.json(postedData);
  } catch (error) {
    res.json(error);
  }
};

const updateExpiredItems = async (req, res) => {
  const expiredProducts = req.body;
  // console.log(filteredData,"filterdata");

  try {
    const response = await todosModel.find();
    response.forEach();
  } catch (error) {}
};

module.exports = {
  getAllProducts,
  getOne,
  addProducts,
  updateTodos,
  updateDecrease,
  deletetodos,
  expiryDateHandler,
  MoreDetails,
  PaymentProcess,
  signupController,
  LoginController,
  addKhatas,
  getKhatas,
  updateKhatas,
  deleteKhatas,
  postPrints,
  getPrintDetails,
  deletebillprint,
  postStoreData,
  getYourProducts,
  printStoreBill,
  getStoreBill,
  deletestorebillprint,
  removeItem,
  postAdditionalData,
  updateExpiredItems,
  deletestorebillItems,
  updateStoreInfo: async (req, res) => {
    try {
      const { storeName, storeOwner } = req.body;
      const store = String(storeName || "").trim();
      const owner = String(storeOwner || "").trim();
      if (store.length < 2 || owner.length < 2) {
        return res.status(400).json({ message: "Store Name and Owner Name must be at least 2 characters" });
      }
      if (!/^[a-zA-Z\s.'-]+$/.test(owner)) {
        return res.status(400).json({ message: "Owner Name should contain only letters and spaces" });
      }
      const result = await storeModel.updateMany(
        { uploadedBy: req.userId },
        {
          $set: {
            storeName: String(storeName).trim(),
            OwnerName: String(storeOwner).trim(),
          },
        }
      );
      res.status(200).json({
        storeName: String(storeName).trim(),
        OwnerName: String(storeOwner).trim(),
        modifiedCount: result.modifiedCount,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to update store details", error });
    }
  },
  updateProductDetails: async (req, res) => {
    try {
      const { id } = req.params;
      const {
        productname,
        productCategory,
        productQuantity,
        productActualPrice,
        productSellingPrice,
        ProductExpiry,
        base64,
      } = req.body;

      const updateFields = {};
      if (productname !== undefined) {
        const trimmedName = String(productname).trim();
        if (trimmedName.length < 2) {
          return res.status(400).json({ message: "Product name must be at least 2 characters" });
        }
        if (!/^[a-zA-Z][a-zA-Z0-9\s&.,'()-]*$/.test(trimmedName)) {
          return res.status(400).json({ message: "Product name must start with a letter (not only numbers)" });
        }
        updateFields.productname = trimmedName;
      }
      if (productCategory !== undefined) updateFields.productCategory = productCategory;
      if (productQuantity !== undefined) {
        if (Number(productQuantity) < 0) {
          return res.status(400).json({ message: "Quantity cannot be negative" });
        }
        updateFields.productQuantity = Number(productQuantity);
        updateFields.inpValue = Number(productQuantity);
      }
      if (productActualPrice !== undefined) {
        if (Number(productActualPrice) <= 0) {
          return res.status(400).json({ message: "MRP / Actual price must be greater than 0" });
        }
        updateFields.productActualPrice = Number(productActualPrice);
      }
      if (productSellingPrice !== undefined) {
        if (Number(productSellingPrice) <= 0) {
          return res.status(400).json({ message: "Selling price must be greater than 0" });
        }
        updateFields.productSellingPrice = Number(productSellingPrice);
      }
      if (
        updateFields.productActualPrice !== undefined &&
        updateFields.productSellingPrice !== undefined &&
        updateFields.productSellingPrice < updateFields.productActualPrice
      ) {
        return res.status(400).json({ message: "Selling price cannot be less than MRP / Actual price" });
      }
      if (ProductExpiry !== undefined) updateFields.ProductExpiry = ProductExpiry;
      if (base64 !== undefined) updateFields.base64 = base64;

      const updated = await todosModel.findOneAndUpdate(
        { _id: id, uploadedBy: req.userId },
        { $set: updateFields },
        { new: true }
      );
      if (!updated) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.status(200).json(updated);
    } catch (error) {
      res.status(500).json({ message: "Failed to update product", error });
    }
  },
  saveInvoice: async (req, res) => {
    try {
      const doc = new invoiceModel({
        uploadedBy: req.userId,
        ...req.body,
      });
      const saved = await doc.save();
      res.status(201).json(saved);
    } catch (error) {
      res.status(500).json({ message: "Failed to save invoice", error });
    }
  },
  getInvoices: async (req, res) => {
    try {
      const list = await invoiceModel
        .find({ uploadedBy: req.userId })
        .sort({ createdAt: -1 })
        .limit(100);
      res.status(200).json(list);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch invoices", error });
    }
  },
  updateSubscription: async (req, res) => {
    try {
      const { planName, amount, paymentId, invoiceId } = req.body;
      const updated = await userModel.findByIdAndUpdate(
        req.userId,
        {
          subscription: {
            planName,
            amount,
            paymentId,
            invoiceId,
            activatedAt: new Date(),
          },
        },
        { new: true }
      );
      res.status(200).json(updated?.subscription || null);
    } catch (error) {
      res.status(500).json({ message: "Failed to update subscription", error });
    }
  },
  getSubscription: async (req, res) => {
    try {
      const user = await userModel.findById(req.userId).select("subscription");
      res.status(200).json(user?.subscription || null);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch subscription", error });
    }
  },
  sendUdhaarSms: async (req, res) => {
    try {
      const { to, message } = req.body;
      if (!to || !message) {
        return res.status(400).json({ message: "Phone number and message are required" });
      }
      const sid = process.env.TWILIO_ACCOUNT_SID;
      const token = process.env.TWILIO_AUTH_TOKEN;
      const from = process.env.TWILIO_PHONE_NUMBER;
      if (!sid || !token || !from) {
        return res.status(500).json({ message: "Twilio credentials are not configured in .env" });
      }

      const cleaned = String(to).trim().replace(/[\s-]/g, "");
      const formattedTo = cleaned.startsWith("+")
        ? cleaned
        : cleaned.length === 10
        ? `+91${cleaned}`
        : `+${cleaned}`;

      const body = new URLSearchParams({
        To: formattedTo,
        From: from,
        Body: message,
      });

      const authHeader = Buffer.from(`${sid}:${token}`).toString("base64");
      const twilioRes = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${authHeader}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: body.toString(),
        }
      );

      const data = await twilioRes.json();
      if (!twilioRes.ok) {
        return res.status(twilioRes.status).json({
          message: data?.message || "Twilio failed to send SMS",
          code: data?.code,
        });
      }

      res.status(200).json({ sid: data.sid, status: data.status, to: formattedTo });
    } catch (error) {
      console.error("Twilio SMS error:", error);
      res.status(500).json({ message: "Failed to send SMS", error: error.message });
    }
  },
};
