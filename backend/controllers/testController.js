const {
  DIFFICULTY_LEVELS,
  getTestDefinition,
  getSanitizedQuestions,
  gradeAndSaveTest,
  getTestResults,
} = require('../models/testModel');
const { PLAN_ACCESS, getEffectivePlanTier } = require('../models/userModel');

const TEST_REQUIRED_PLAN = {
  1: 'free',
  2: '1_month',
  3: '2_months',
  4: '3_months',
};

function checkPlanAccess(user, testNumber, difficulty) {
  if (user && user.role === 'admin') {
    return { allowed: true };
  }

  const effectivePlan = getEffectivePlanTier(user);
  const access = PLAN_ACCESS[effectivePlan] || PLAN_ACCESS.free;

  if (!access.tests.includes(testNumber)) {
    const requiredPlan = TEST_REQUIRED_PLAN[testNumber] || '3_months';
    return {
      allowed: false,
      error: effectivePlan === 'free' ? 'FREE_LIMIT_REACHED' : 'PLAN_UPGRADE_REQUIRED',
      requiredPlan,
      message: `Test ${testNumber} requires the ${requiredPlan} plan or higher.`,
    };
  }

  if (difficulty && !access.difficulties.includes(difficulty)) {
    const requiredPlan = difficulty === 'high' ? '3_months' : '2_months';
    return {
      allowed: false,
      error: 'PLAN_UPGRADE_REQUIRED',
      requiredPlan,
      message: `${difficulty.toUpperCase()} difficulty requires the ${requiredPlan} plan.`,
    };
  }

  return { allowed: true };
}

async function listQuestions(req, res) {
  try {
    const testNumber = parseInt(req.query.testNumber || '1', 10);
    const difficulty = String(req.query.difficulty || 'easy').trim().toLowerCase();
    const testDef = getTestDefinition(testNumber);

    if (!testDef) {
      return res.status(400).json({ error: 'Invalid testNumber. Valid values are 1 to 4.' });
    }

    if (!DIFFICULTY_LEVELS[difficulty]) {
      return res.status(400).json({
        error: 'Invalid difficulty. Valid values are easy, medium, or high.',
      });
    }

    const perm = checkPlanAccess(req.user, testNumber, difficulty);
    if (!perm.allowed) {
      return res.status(403).json({
        error: perm.error,
        requiredPlan: perm.requiredPlan,
        message: perm.message,
      });
    }

    const data = await getSanitizedQuestions(
      testNumber,
      req.user ? req.user.id : null,
      difficulty
    );
    return res.json(data);
  } catch (error) {
    console.error('Error in GET /api/questions:', error.message);
    return res.status(500).json({ error: error.message || 'Failed to fetch questions.' });
  }
}

async function submitTest(req, res) {
  try {
    const { testNumber = 1, answers, attemptId = null } = req.body || {};
    const parsedTestNumber = parseInt(testNumber, 10);
    const testDef = getTestDefinition(parsedTestNumber);

    if (!testDef) {
      return res.status(400).json({ error: 'Invalid testNumber. Valid values are 1 to 4.' });
    }

    const perm = checkPlanAccess(req.user, parsedTestNumber, null);
    if (!perm.allowed) {
      return res.status(403).json({
        error: perm.error,
        requiredPlan: perm.requiredPlan,
        message: perm.message,
      });
    }

    if (!answers || (typeof answers !== 'object' && !Array.isArray(answers))) {
      return res.status(400).json({ error: 'answers must be an array or object map.' });
    }

    const result = await gradeAndSaveTest(req.user.id, parsedTestNumber, answers, attemptId);
    return res.status(201).json(result);
  } catch (error) {
    console.error('Error in POST /api/tests/submit:', error.message);
    return res.status(500).json({ error: error.message || 'Failed to submit test.' });
  }
}

async function listTestResults(req, res) {
  try {
    const results = await getTestResults(req.user.id);
    return res.json({ results });
  } catch (error) {
    console.error('Error in GET /api/test-results:', error.message);
    return res.status(500).json({ error: error.message || 'Failed to fetch test results.' });
  }
}

module.exports = { listQuestions, submitTest, listTestResults };
