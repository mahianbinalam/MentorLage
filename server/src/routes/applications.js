import { Router } from 'express';
import { ObjectId } from 'mongodb';
import { getDB } from '../config/db.js';
import { verifyToken, allowRoles } from '../middleware/auth.js';
const router = Router();
router.use(verifyToken);
router.post('/', allowRoles('student'), async (req, res) => {
  const { tuitionId, phone, preferredSchedule, learningNote } = req.body;
  if (!ObjectId.isValid(tuitionId)) return res.status(400).json({ message: 'Invalid tuition' });
  const tuition = await getDB().collection('tuitions').findOne({ _id: new ObjectId(tuitionId), approvalStatus: 'approved', isActive: true });
  if (!tuition) return res.status(404).json({ message: 'Tuition is unavailable' });
  const doc = { tuitionId: tuition._id.toString(), tuitionTitle: tuition.title, tutorId: tuition.tutorId, tutorEmail: tuition.tutorEmail, studentId: req.user.id, studentName: req.user.name, studentEmail: req.user.email, phone: phone || '', preferredSchedule: preferredSchedule || '', learningNote: learningNote || '', status: 'pending', appliedAt: new Date() };
  try { const result = await getDB().collection('applications').insertOne(doc); res.status(201).json({ ...doc, _id: result.insertedId }); }
  catch (e) { if (e.code === 11000) return res.status(409).json({ message: 'You have already applied to this tuition' }); throw e; }
});
router.get('/mine', allowRoles('student'), async (req, res) => res.json(await getDB().collection('applications').find({ studentId: req.user.id }).sort({ appliedAt: -1 }).toArray()));
router.get('/tutor', allowRoles('tutor'), async (req, res) => res.json(await getDB().collection('applications').find({ tutorId: req.user.id }).sort({ appliedAt: -1 }).toArray()));
router.patch('/:id/status', allowRoles('tutor'), async (req, res) => {
  const { status } = req.body; if (!['accepted','rejected'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
  const result = await getDB().collection('applications').updateOne({ _id: new ObjectId(req.params.id), tutorId: req.user.id }, { $set: { status, updatedAt: new Date() } });
  if (!result.matchedCount) return res.status(404).json({ message: 'Application not found' }); res.json({ message: `Application ${status}` });
});
export default router;
