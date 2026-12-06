import { Router } from 'express';
import Stripe from 'stripe';
import { getDB } from '../config/db.js';
import { verifyToken } from '../middleware/auth.js';
const router=Router();
router.post('/checkout',verifyToken,async(req,res)=>{ try { const stripe=new Stripe(process.env.STRIPE_SECRET_KEY); const role=req.user.role; const priceId=role==='tutor'?process.env.TUTOR_PLAN_PRICE_ID:process.env.STUDENT_PLAN_PRICE_ID; if(!priceId)return res.status(503).json({message:'Stripe price IDs are not configured'}); const session=await stripe.checkout.sessions.create({mode:'subscription',line_items:[{price:priceId,quantity:1}],customer_email:req.user.email,metadata:{userId:req.user.id,role},success_url:`${process.env.CLIENT_URL}/dashboard?payment=success`,cancel_url:`${process.env.CLIENT_URL}/pricing?payment=cancelled`}); res.json({url:session.url}); }catch(e){res.status(500).json({message:'Unable to create checkout session',error:e.message});} });
export default router;
