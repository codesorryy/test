/**
 * BEFORE REFACTORING: Complex function with multiple code smells
 *
 * Issues:
 * - Multiple responsibilities (validation, transformation, business logic, I/O)
 * - Deep nesting (up to 5 levels)
 * - Poor variable naming (a, b, c, tmp, data)
 * - Long function (>100 lines)
 * - Duplicated logic
 * - Hard to test
 * - No clear separation of concerns
 * - Magic numbers and strings
 */

function processUserData(data) {
  if (data) {
    if (data.users) {
      if (data.users.length > 0) {
        let results = [];
        for (let i = 0; i < data.users.length; i++) {
          let u = data.users[i];
          if (u) {
            if (u.name) {
              if (u.name.length > 0) {
                if (u.age) {
                  if (u.age > 0 && u.age < 150) {
                    if (u.email) {
                      if (u.email.includes('@')) {
                        let parts = u.email.split('@');
                        if (parts.length === 2) {
                          if (parts[1].includes('.')) {
                            // Process valid user
                            let tmp = {
                              n: u.name.trim().toLowerCase(),
                              a: u.age,
                              e: u.email.toLowerCase(),
                              status: null,
                              tier: null,
                              discount: 0,
                              notifications: []
                            };

                            // Determine status
                            if (tmp.a < 18) {
                              tmp.status = 'minor';
                              tmp.tier = 'bronze';
                              tmp.discount = 0;
                            } else if (tmp.a >= 18 && tmp.a < 30) {
                              tmp.status = 'young_adult';
                              if (u.premium) {
                                tmp.tier = 'gold';
                                tmp.discount = 0.15;
                              } else {
                                tmp.tier = 'silver';
                                tmp.discount = 0.05;
                              }
                            } else if (tmp.a >= 30 && tmp.a < 65) {
                              tmp.status = 'adult';
                              if (u.premium) {
                                tmp.tier = 'platinum';
                                tmp.discount = 0.25;
                              } else {
                                tmp.tier = 'gold';
                                tmp.discount = 0.10;
                              }
                            } else {
                              tmp.status = 'senior';
                              tmp.tier = 'platinum';
                              tmp.discount = 0.30;
                            }

                            // Check for special cases
                            if (u.veteran === true) {
                              tmp.discount = tmp.discount + 0.10;
                              tmp.notifications.push('veteran_discount_applied');
                            }

                            if (u.student === true) {
                              tmp.discount = tmp.discount + 0.10;
                              tmp.notifications.push('student_discount_applied');
                            }

                            // Cap discount at 50%
                            if (tmp.discount > 0.50) {
                              tmp.discount = 0.50;
                              tmp.notifications.push('max_discount_reached');
                            }

                            // Add formatted name
                            let nameParts = tmp.n.split(' ');
                            let formattedName = '';
                            for (let j = 0; j < nameParts.length; j++) {
                              if (nameParts[j].length > 0) {
                                formattedName += nameParts[j].charAt(0).toUpperCase() + nameParts[j].slice(1);
                                if (j < nameParts.length - 1) {
                                  formattedName += ' ';
                                }
                              }
                            }
                            tmp.formattedName = formattedName;

                            // Calculate points
                            let points = 0;
                            if (tmp.tier === 'bronze') {
                              points = 100;
                            } else if (tmp.tier === 'silver') {
                              points = 250;
                            } else if (tmp.tier === 'gold') {
                              points = 500;
                            } else if (tmp.tier === 'platinum') {
                              points = 1000;
                            }

                            if (u.referrals) {
                              if (typeof u.referrals === 'number') {
                                if (u.referrals > 0) {
                                  points = points + (u.referrals * 50);
                                  tmp.notifications.push('referral_bonus_applied');
                                }
                              }
                            }

                            tmp.points = points;

                            results.push(tmp);
                          } else {
                            console.error('Invalid email domain for user', i);
                          }
                        } else {
                          console.error('Invalid email format for user', i);
                        }
                      } else {
                        console.error('Email missing @ symbol for user', i);
                      }
                    } else {
                      console.error('Email missing for user', i);
                    }
                  } else {
                    console.error('Invalid age for user', i);
                  }
                } else {
                  console.error('Age missing for user', i);
                }
              } else {
                console.error('Name is empty for user', i);
              }
            } else {
              console.error('Name missing for user', i);
            }
          } else {
            console.error('Null user at index', i);
          }
        }
        return { success: true, processed: results, total: data.users.length };
      } else {
        return { success: false, error: 'No users in array' };
      }
    } else {
      return { success: false, error: 'Users array missing' };
    }
  } else {
    return { success: false, error: 'No data provided' };
  }
}

module.exports = { processUserData };
