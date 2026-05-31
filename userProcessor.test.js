/**
 * Test suite to verify both versions produce identical results
 */

const { processUserData: processOriginal } = require('./userProcessor');
const {
  processUserData: processRefactored,
  validateUser,
  normalizeEmail,
  capitalizeName,
  determineUserStatus,
  determineTier,
  calculateBaseDiscount
} = require('./userProcessorRefactored');

// Helper function to compare results
function compareResults(original, refactored, testName) {
  const originalJSON = JSON.stringify(original, null, 2);
  const refactoredJSON = JSON.stringify(refactored, null, 2);

  if (originalJSON === refactoredJSON) {
    console.log(`✓ ${testName}: PASSED`);
    return true;
  } else {
    console.log(`✗ ${testName}: FAILED`);
    console.log('Original:', originalJSON);
    console.log('Refactored:', refactoredJSON);
    return false;
  }
}

// Test data
const testCases = [
  {
    name: 'Valid young adult with premium',
    data: {
      users: [
        {
          name: 'john doe',
          age: 25,
          email: 'JOHN@EXAMPLE.COM',
          premium: true
        }
      ]
    }
  },
  {
    name: 'Valid senior user',
    data: {
      users: [
        {
          name: '  mary smith  ',
          age: 70,
          email: 'mary@example.org'
        }
      ]
    }
  },
  {
    name: 'Minor user',
    data: {
      users: [
        {
          name: 'Tommy Lee',
          age: 15,
          email: 'tommy@example.com'
        }
      ]
    }
  },
  {
    name: 'User with veteran and student discounts',
    data: {
      users: [
        {
          name: 'alice johnson',
          age: 35,
          email: 'alice@example.com',
          premium: true,
          veteran: true,
          student: true
        }
      ]
    }
  },
  {
    name: 'User with referrals',
    data: {
      users: [
        {
          name: 'bob williams',
          age: 40,
          email: 'bob@example.com',
          premium: true,
          referrals: 5
        }
      ]
    }
  },
  {
    name: 'Multiple users',
    data: {
      users: [
        {
          name: 'user one',
          age: 20,
          email: 'user1@example.com',
          premium: false
        },
        {
          name: 'user two',
          age: 45,
          email: 'user2@example.com',
          premium: true,
          veteran: true
        },
        {
          name: 'user three',
          age: 17,
          email: 'user3@example.com'
        }
      ]
    }
  },
  {
    name: 'Invalid data - null',
    data: null
  },
  {
    name: 'Invalid data - no users array',
    data: {}
  },
  {
    name: 'Invalid data - empty users array',
    data: { users: [] }
  },
  {
    name: 'Invalid user - missing email',
    data: {
      users: [
        {
          name: 'test user',
          age: 30
        }
      ]
    }
  },
  {
    name: 'Invalid user - invalid age',
    data: {
      users: [
        {
          name: 'test user',
          age: 200,
          email: 'test@example.com'
        }
      ]
    }
  }
];

// Run integration tests
console.log('=== Integration Tests: Comparing Original vs Refactored ===\n');
let passed = 0;
let failed = 0;

testCases.forEach(testCase => {
  const originalResult = processOriginal(testCase.data);
  const refactoredResult = processRefactored(testCase.data);

  if (compareResults(originalResult, refactoredResult, testCase.name)) {
    passed++;
  } else {
    failed++;
  }
});

console.log(`\n=== Results: ${passed} passed, ${failed} failed ===\n`);

// Unit tests for refactored version (demonstrating testability)
console.log('=== Unit Tests: Refactored Version Components ===\n');

// Test validateUser
console.log('Testing validateUser:');
console.log('  Valid user:', validateUser({ name: 'John', age: 30, email: 'john@example.com' }, 0).valid ? '✓' : '✗');
console.log('  Invalid email:', !validateUser({ name: 'John', age: 30, email: 'invalid' }, 0).valid ? '✓' : '✗');
console.log('  Invalid age:', !validateUser({ name: 'John', age: -5, email: 'john@example.com' }, 0).valid ? '✓' : '✗');
console.log('  Missing name:', !validateUser({ age: 30, email: 'john@example.com' }, 0).valid ? '✓' : '✗');

// Test normalizeEmail
console.log('\nTesting normalizeEmail:');
console.log('  Uppercase:', normalizeEmail('TEST@EXAMPLE.COM') === 'test@example.com' ? '✓' : '✗');
console.log('  With spaces:', normalizeEmail('  test@example.com  ') === 'test@example.com' ? '✓' : '✗');

// Test capitalizeName
console.log('\nTesting capitalizeName:');
console.log('  Lowercase:', capitalizeName('john doe') === 'John Doe' ? '✓' : '✗');
console.log('  Mixed case:', capitalizeName('jOhN DoE') === 'John Doe' ? '✓' : '✗');
console.log('  Extra spaces:', capitalizeName('  john   doe  ') === 'John Doe' ? '✓' : '✗');

// Test determineUserStatus
console.log('\nTesting determineUserStatus:');
console.log('  Minor (15):', determineUserStatus(15) === 'minor' ? '✓' : '✗');
console.log('  Young adult (25):', determineUserStatus(25) === 'young_adult' ? '✓' : '✗');
console.log('  Adult (40):', determineUserStatus(40) === 'adult' ? '✓' : '✗');
console.log('  Senior (70):', determineUserStatus(70) === 'senior' ? '✓' : '✗');

// Test determineTier
console.log('\nTesting determineTier:');
console.log('  Minor -> bronze:', determineTier('minor', false) === 'bronze' ? '✓' : '✗');
console.log('  Young adult basic -> silver:', determineTier('young_adult', false) === 'silver' ? '✓' : '✗');
console.log('  Young adult premium -> gold:', determineTier('young_adult', true) === 'gold' ? '✓' : '✗');
console.log('  Adult premium -> platinum:', determineTier('adult', true) === 'platinum' ? '✓' : '✗');

// Test calculateBaseDiscount
console.log('\nTesting calculateBaseDiscount:');
console.log('  Minor:', calculateBaseDiscount('minor', false) === 0 ? '✓' : '✗');
console.log('  Young adult basic:', calculateBaseDiscount('young_adult', false) === 0.05 ? '✓' : '✗');
console.log('  Young adult premium:', calculateBaseDiscount('young_adult', true) === 0.15 ? '✓' : '✗');
console.log('  Adult premium:', calculateBaseDiscount('adult', true) === 0.25 ? '✓' : '✗');
console.log('  Senior:', calculateBaseDiscount('senior', false) === 0.30 ? '✓' : '✗');

console.log('\n=== Unit Tests Complete ===\n');

// Summary
if (failed === 0) {
  console.log('✓ All integration tests passed! Refactoring maintains identical behavior.');
  process.exit(0);
} else {
  console.log('✗ Some tests failed. Review the differences above.');
  process.exit(1);
}
