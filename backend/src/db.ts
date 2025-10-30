import mongoose,{model,Schema} from "mongoose";

mongoose.
connect("mongodb+srv://mayankgoyal9257:DkyjWaGuV4BT5WR0@cluster0.uwn5xn7.mongodb.net/Brainly")
.then(()=>console.log("MongoDB Connected"))
.catch((err)=>{console.log("X mongodb connection error",err)})

const UserSchema=new Schema({
    username:{type:String,unique:true},
    password:String
})

const ContentSchema = new Schema({
  title: String,
  link: String,
  description: String,   // 👈 why you are saving it
  type: String,
  tags: [{ type: String }],
  userId: { type: mongoose.Types.ObjectId, ref: "User" },
  thumbnail: String,
  fileUrl: String,
  createdAt: { type: Date, default: Date.now },
});


const LinkSchema=new Schema({
    hash: String,
    userId: {type:mongoose.Types.ObjectId,ref:'User'}
})

export const LinkModel=model("Links",LinkSchema)
export const UserModel= model("User",UserSchema)
export const ContentModel=model("Content",ContentSchema)