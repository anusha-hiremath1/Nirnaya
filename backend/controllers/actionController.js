import { ActionItem } from '../models/ActionItem.js';
import { buildDatabaseRecommendations } from '../utils/analyticsService.js';

export const getActions = async (req, res, next) => {
  try {
    const dynamicRecs = await buildDatabaseRecommendations(req.user._id, {
      channel: req.query.channel || 'all',
    });

    const savedStates = await ActionItem.find({ user: req.user._id }).lean();
    const stateMap = new Map(savedStates.map((s) => [s.actionKey, s]));

    // Sync dynamic recommendations into ActionItem collection preserving completion status
    const merged = [];
    for (const rec of dynamicRecs) {
      const existing = stateMap.get(rec.actionKey);
      const doc = await ActionItem.findOneAndUpdate(
        { user: req.user._id, actionKey: rec.actionKey },
        {
          $set: {
            title: rec.title,
            titleHi: rec.titleHi,
            titleKn: rec.titleKn,
            description: rec.description,
            descriptionHi: rec.descriptionHi,
            descriptionKn: rec.descriptionKn,
            reason: rec.reason,
            reasonHi: rec.reasonHi,
            reasonKn: rec.reasonKn,
            relatedSku: rec.relatedSku,
            relatedProductName: rec.relatedProductName,
            priority: rec.priority,
            expectedBenefit: rec.expectedBenefit,
            expectedBenefitHi: rec.expectedBenefitHi,
            expectedBenefitKn: rec.expectedBenefitKn,
            category: rec.category,
          },
          $setOnInsert: {
            completed: existing ? existing.completed : false,
          },
        },
        { upsert: true, new: true }
      ).lean();

      merged.push({
        id: String(doc._id),
        actionKey: doc.actionKey,
        title: doc.title,
        titleHi: doc.titleHi,
        titleKn: doc.titleKn,
        description: doc.description,
        descriptionHi: doc.descriptionHi,
        descriptionKn: doc.descriptionKn,
        reason: doc.reason,
        reasonHi: doc.reasonHi,
        reasonKn: doc.reasonKn,
        relatedSku: doc.relatedSku,
        relatedProductName: doc.relatedProductName,
        priority: doc.priority,
        expectedBenefit: doc.expectedBenefit,
        expectedBenefitHi: doc.expectedBenefitHi,
        expectedBenefitKn: doc.expectedBenefitKn,
        category: doc.category,
        completed: doc.completed,
        dateAdded: new Date(doc.createdAt).toLocaleDateString('en-IN', {
          month: 'short',
          day: 'numeric',
        }),
      });
    }

    res.json({
      success: true,
      count: merged.length,
      actions: merged,
    });
  } catch (error) {
    next(error);
  }
};

export const toggleAction = async (req, res, next) => {
  try {
    const action = await ActionItem.findOne({ _id: req.params.id, user: req.user._id });
    if (!action) {
      return res.status(404).json({ success: false, message: 'Action item not found.' });
    }

    action.completed = !action.completed;
    await action.save();

    res.json({
      success: true,
      action: {
        id: String(action._id),
        completed: action.completed,
      },
    });
  } catch (error) {
    next(error);
  }
};
