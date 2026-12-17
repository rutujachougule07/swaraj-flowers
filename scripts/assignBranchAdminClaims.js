import { getAdminAuth } from '../server/firebaseAdmin.js';

const applyChanges = process.argv.includes('--apply');
const assignments = [
  { email: 'goa@gmail.com', branch: 'goa' },
  { email: 'sangli@gmail.com', branch: 'sangli' }
];

try {
  const auth = getAdminAuth();
  console.log(`Firebase project: ${auth.app.options.projectId || 'configured service account'}`);
  console.log(applyChanges ? 'Applying admin claims.' : 'Dry run only. Re-run with --apply to write claims.');

  for (const assignment of assignments) {
    const user = await auth.getUserByEmail(assignment.email);
    const claims = {
      ...(user.customClaims || {}),
      admin: true,
      role: 'branch_admin',
      branch: assignment.branch
    };

    console.log(`${assignment.email} -> ${assignment.branch}`);
    if (applyChanges) await auth.setCustomUserClaims(user.uid, claims);
  }
} catch (error) {
  console.error('Branch admin claim assignment failed:', error.message);
  process.exitCode = 1;
}
