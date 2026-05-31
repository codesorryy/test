/**
 * AFTER REFACTORING: Clean, maintainable code
 *
 * Improvements:
 * - Single responsibility principle applied
 * - Flat structure with early returns
 * - Descriptive variable names
 * - Extracted constants
 * - Separated concerns (validation, transformation, business logic)
 * - Easy to test
 * - Clear and readable
 */

// Constants
const AGE_LIMITS = {
  MIN: 0,
  MAX: 150,
  MINOR: 18,
  YOUNG_ADULT: 30,
  ADULT: 65
};

const TIER_POINTS = {
  bronze: 100,
  silver: 250,
  gold: 500,
  platinum: 1000
};

const DISCOUNT_RATES = {
  MINOR: 0,
  YOUNG_ADULT_BASIC: 0.05,
  YOUNG_ADULT_PREMIUM: 0.15,
  ADULT_BASIC: 0.10,
  ADULT_PREMIUM: 0.25,
  SENIOR: 0.30,
  VETERAN_BONUS: 0.10,
  STUDENT_BONUS: 0.10,
  MAX: 0.50
};

const REFERRAL_POINTS_PER_USER = 50;

// Validation functions
function isValidEmail(email) {
  if (!email || typeof email !== 'string') {
    return false;
  }

  const parts = email.split('@');
  if (parts.length !== 2) {
    return false;
  }

  const [, domain] = parts;
  return domain.includes('.');
}

function isValidAge(age) {
  return typeof age === 'number' &&
         age > AGE_LIMITS.MIN &&
         age < AGE_LIMITS.MAX;
}

function isValidName(name) {
  return typeof name === 'string' && name.trim().length > 0;
}

function validateUser(user, index) {
  if (!user) {
    return { valid: false, error: `Null user at index ${index}` };
  }

  if (!isValidName(user.name)) {
    return { valid: false, error: `Invalid name for user ${index}` };
  }

  if (!isValidAge(user.age)) {
    return { valid: false, error: `Invalid age for user ${index}` };
  }

  if (!isValidEmail(user.email)) {
    return { valid: false, error: `Invalid email for user ${index}` };
  }

  return { valid: true };
}

// Transformation functions
function normalizeEmail(email) {
  return email.toLowerCase().trim();
}

function capitalizeName(name) {
  return name
    .trim()
    .toLowerCase()
    .split(' ')
    .filter(part => part.length > 0)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

// Business logic functions
function determineUserStatus(age) {
  if (age < AGE_LIMITS.MINOR) return 'minor';
  if (age < AGE_LIMITS.YOUNG_ADULT) return 'young_adult';
  if (age < AGE_LIMITS.ADULT) return 'adult';
  return 'senior';
}

function determineTier(status, isPremium) {
  switch (status) {
    case 'minor':
      return 'bronze';
    case 'young_adult':
      return isPremium ? 'gold' : 'silver';
    case 'adult':
      return isPremium ? 'platinum' : 'gold';
    case 'senior':
      return 'platinum';
    default:
      return 'bronze';
  }
}

function calculateBaseDiscount(status, isPremium) {
  switch (status) {
    case 'minor':
      return DISCOUNT_RATES.MINOR;
    case 'young_adult':
      return isPremium ? DISCOUNT_RATES.YOUNG_ADULT_PREMIUM : DISCOUNT_RATES.YOUNG_ADULT_BASIC;
    case 'adult':
      return isPremium ? DISCOUNT_RATES.ADULT_PREMIUM : DISCOUNT_RATES.ADULT_BASIC;
    case 'senior':
      return DISCOUNT_RATES.SENIOR;
    default:
      return 0;
  }
}

function applyDiscountBonuses(baseDiscount, user) {
  let discount = baseDiscount;
  const notifications = [];

  if (user.veteran === true) {
    discount += DISCOUNT_RATES.VETERAN_BONUS;
    notifications.push('veteran_discount_applied');
  }

  if (user.student === true) {
    discount += DISCOUNT_RATES.STUDENT_BONUS;
    notifications.push('student_discount_applied');
  }

  if (discount > DISCOUNT_RATES.MAX) {
    discount = DISCOUNT_RATES.MAX;
    notifications.push('max_discount_reached');
  }

  return { discount, notifications };
}

function calculatePoints(tier, referralCount) {
  const basePoints = TIER_POINTS[tier] || 0;
  const referralPoints = (referralCount > 0) ? referralCount * REFERRAL_POINTS_PER_USER : 0;

  return {
    points: basePoints + referralPoints,
    hasReferralBonus: referralPoints > 0
  };
}

// Main processing function
function processUser(user) {
  const status = determineUserStatus(user.age);
  const tier = determineTier(status, user.premium);
  const baseDiscount = calculateBaseDiscount(status, user.premium);
  const { discount, notifications } = applyDiscountBonuses(baseDiscount, user);

  const referralCount = typeof user.referrals === 'number' ? user.referrals : 0;
  const { points, hasReferralBonus } = calculatePoints(tier, referralCount);

  if (hasReferralBonus) {
    notifications.push('referral_bonus_applied');
  }

  return {
    name: capitalizeName(user.name),
    age: user.age,
    email: normalizeEmail(user.email),
    status,
    tier,
    discount,
    points,
    notifications
  };
}

// Main entry point
function processUserData(data) {
  // Early validation
  if (!data) {
    return { success: false, error: 'No data provided' };
  }

  if (!data.users || !Array.isArray(data.users)) {
    return { success: false, error: 'Users array missing' };
  }

  if (data.users.length === 0) {
    return { success: false, error: 'No users in array' };
  }

  // Process users
  const processedUsers = [];
  const errors = [];

  data.users.forEach((user, index) => {
    const validation = validateUser(user, index);

    if (!validation.valid) {
      errors.push(validation.error);
      return;
    }

    try {
      const processedUser = processUser(user);
      processedUsers.push(processedUser);
    } catch (error) {
      errors.push(`Error processing user ${index}: ${error.message}`);
    }
  });

  // Log errors if any
  errors.forEach(error => console.error(error));

  return {
    success: true,
    processed: processedUsers,
    total: data.users.length,
    errors: errors.length > 0 ? errors : undefined
  };
}

module.exports = {
  processUserData,
  // Export individual functions for testing
  validateUser,
  normalizeEmail,
  capitalizeName,
  determineUserStatus,
  determineTier,
  calculateBaseDiscount,
  applyDiscountBonuses,
  calculatePoints,
  processUser
};
