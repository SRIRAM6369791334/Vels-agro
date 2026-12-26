export const partnerAccessSelect = { select: { status: true, partnerType: true, referralCode: true } };

export function approvedPartner(user) {
  return ['dealer', 'mechanic'].includes(user?.role) &&
    user.partnerProfile?.status === 'ACTIVE' &&
    user.partnerProfile.partnerType === user.role.toUpperCase();
}

export function portalAccessAllowed(user) {
  return user?.role === 'super_admin' || approvedPartner(user);
}
