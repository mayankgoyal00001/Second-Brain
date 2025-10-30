
import express from "express";
import jwt from "jsonwebtoken";
import { UserModel,ContentModel, LinkModel } from "./db";
import { JWT_PASSWORD } from "./config";
import { userMiddleware } from "./middleware";
import { random } from "./util";
import * as bcrypt from "bcrypt";
import cors from "cors";
import { upload } from "./upload";
import path from "path";
import fs from "fs";



const uploadDir = path.join(__dirname, "..", "uploads"); // go one level up from dist
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const app=express();
app.use(express.json());

app.use(cors({
  origin: "http://localhost:5173",          
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
}));

app.use("/uploads", express.static(uploadDir)); // use the same absolute path



app.post("/api/v1/signup",async (req,res)=>{
    try {
        const username=req.body.username;
        const password=req.body.password;

        const existingUser=await UserModel.findOne({username})

        if(existingUser){
            return res.status(400).json({message:"User Already exist"})
        }

        const hashedpassword=await bcrypt.hash(password,10);



        await UserModel.create({
            username:username,
            password:hashedpassword
        })    

        res.json({
            message:"User Signup"
        })  
    } catch (error) {
        res.json("Signup Failed")
    }

})


app.post("/api/v1/signin",async(req,res)=>{
    const username=req.body.username;
    const password=req.body.password;

    const existingUser=await UserModel.findOne({
        username
    })

    if(!existingUser){
        return res.status(403).json({message:"Incorrect Credentials"})
    }

    if(existingUser.password){
        const isPasswordValid =  await bcrypt.compare(password, existingUser.password);
        if (!isPasswordValid) return res.status(403).json({ message: "Incorrect credentials" });

    }
    
    const token=jwt.sign({
        id:existingUser._id
    },JWT_PASSWORD)

    res.json({
        token
    })
    
})


app.post("/api/v1/content", userMiddleware, upload.single("file"), async (req, res) => {
  const { title, description, type, link } = req.body;
  // @ts-ignore
  const userId = req.userId;

  let fileUrl = "";

  if (type === "document" && req.file) {
    fileUrl = `http://localhost:3000/uploads/${req.file.filename}`;
  } else if (link) {
    fileUrl = link; // store all URLs here
  }

  const content = await ContentModel.create({
    title,
    content: description,
    type,
    userId,
    fileUrl, // everything goes here
    tags: [],
  });

  res.json({ message: "Content added", content });
});


app.get("/api/v1/content", userMiddleware, async (req, res) => {
  // @ts-ignore
  const userId = req.userId;

  const content = await ContentModel.find({ userId })
    .populate("userId", "username")
    .sort({ createdAt: -1 }); // newest first

  res.json({ content });
});


// DELETE /api/v1/content
app.delete("/api/v1/content", userMiddleware, async (req, res) => {
  try {
    const { contentId } = req.body;
    if (!contentId) {
      return res.status(400).json({ message: "Content ID is required" });
    }

    // @ts-ignore
    const userId = req.userId;

    const result = await ContentModel.findOneAndDelete({
      _id: contentId,
      userId: userId,
    });

    if (!result) {
      return res.status(404).json({ message: "Content not found or unauthorized" });
    }

    res.json({ message: "Content deleted successfully" });
  } catch (err) {
    console.error("Error deleting content:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});




app.post("/api/v1/brain/share", userMiddleware, async (req, res) => {
    const { share } = req.body;

    if (share) {
        const existingLink = await LinkModel.findOne({
            // @ts-ignore
            userId: req.userId
        });

        if (existingLink) {
            return res.json({ hash: existingLink.hash });
        }

        const hash = random(10);
        await LinkModel.create({
            // @ts-ignore
            userId: req.userId,
            hash
        });

        return res.json({ hash });
    } else {
        await LinkModel.deleteOne({
            // @ts-ignore
            userId: req.userId
        });

        return res.json({ message: "Removed Link" });
    }
});


app.get("/api/v1/brain/:sharelink",async(req,res)=>{
    const hash=req.params.sharelink

    const link=await LinkModel.findOne({
        hash
    })

    if(!link){
        res.status(411).json({
            message:"Sorry Incorrect Inputs"
        })
        return ;
    }
    const content=await ContentModel.find({
        //@ts-ignore
        userId:link.userId
    })

    console.log(content);

    const user=await UserModel.findOne({
        //@ts-ignore
        _id:link.userId
    })

    console.log("Link found:", link);
    console.log("Link.userId typeof:", typeof link.userId);
    console.log("Link.userId value:", link.userId);


    if(!user){
        res.status(411).json({
             message:"user not found,error should not really happen"
        })
        return ;
    }

    res.json({
        username:user.username,
        content:content
    })
})
app.listen(3000,()=>{
    console.log(`Server running at http://localhost:3000`)
});