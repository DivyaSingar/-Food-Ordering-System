const express=require('express'),mongoose=require('mongoose'),cors=require('cors');
const app=express();app.use(cors());app.use(express.json());app.use(express.static('public'));
mongoose.connect('mongodb://127.0.0.1:27017/food').then(()=>console.log('MongoDB connected')).catch(e=>console.log('Mongo error',e.message));
const h=f=>(req,res)=>f(req,res).catch(e=>res.status(500).json({error:e.message}));

const Menu=mongoose.model('Menu',new mongoose.Schema({name:String,price:Number}));
const Order=mongoose.model('Order',new mongoose.Schema({customer:String,items:[{name:String,price:Number,qty:Number}],total:Number,date:{type:Date,default:Date.now}}));
mongoose.connection.once('open',async()=>{
  if(await Menu.countDocuments()===0){
    await Menu.insertMany([{name:'Vada Pav',price:20},{name:'Misal Pav',price:60},{name:'Pav Bhaji',price:90},{name:'Masala Dosa',price:80},{name:'Veg Biryani',price:120},{name:'Cold Coffee',price:50}]);
    console.log('Menu added');}
});
app.get('/api/menu',h(async(req,res)=>res.json(await Menu.find())));
app.post('/api/orders',h(async(req,res)=>{
  const {customer,items}=req.body;
  if(!customer||!items||!items.length) return res.status(400).json({error:'Name and at least one item required'});
  let total=0;const list=[];
  for(const it of items){
    const m=await Menu.findById(it.id);
    if(m&&it.qty>0){list.push({name:m.name,price:m.price,qty:it.qty});total+=m.price*it.qty;}
  }
  res.json(await Order.create({customer,items:list,total}));
}));
app.get('/api/orders',h(async(req,res)=>res.json(await Order.find().sort({date:-1}))));

app.listen(5000,()=>console.log('Server running: http://localhost:5000'));
