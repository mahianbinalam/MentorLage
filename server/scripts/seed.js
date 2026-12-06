import 'dotenv/config'; import { connectDB,getDB } from '../src/config/db.js';
await connectDB(); const db=getDB(); const samples=[
{title:'HSC Mathematics Tutor Needed',subject:'Mathematics',classLevel:'HSC',mode:'Online',location:'Bangladesh',monthlyFee:5000,daysPerWeek:4,description:'Build strong fundamentals and prepare for HSC mathematics with a structured weekly plan.',tutorName:'Sample Tutor',tutorEmail:'tutor@example.com',tutorId:'seed-tutor',bannerImage:'',approvalStatus:'approved',isActive:true,createdAt:new Date()},
{title:'Class 9 Physics Coaching',subject:'Physics',classLevel:'Class 9',mode:'Offline',location:'Chattogram',monthlyFee:4000,daysPerWeek:3,description:'Concept-focused physics lessons with practice and regular assessments.',tutorName:'Sample Tutor',tutorEmail:'tutor@example.com',tutorId:'seed-tutor',bannerImage:'',approvalStatus:'approved',isActive:true,createdAt:new Date()},
{title:'IELTS English Preparation',subject:'English',classLevel:'IELTS',mode:'Online',location:'Bangladesh',monthlyFee:6500,daysPerWeek:3,description:'Improve speaking, writing, reading and listening through guided practice.',tutorName:'Sample Tutor',tutorEmail:'tutor@example.com',tutorId:'seed-tutor',bannerImage:'',approvalStatus:'approved',isActive:true,createdAt:new Date()}
];
for(const item of samples){if(!(await db.collection('tuitions').findOne({title:item.title})))await db.collection('tuitions').insertOne(item)}
console.log('Sample tuition records inserted.');process.exit(0);
