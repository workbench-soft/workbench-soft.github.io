export function roomMembersFixture(calls) {
  let invitations = [];
  let members = ['owner', 'editor', 'viewer'].map((role) => ({
    id: `${role}-member`,
    role,
    expiresAt: 2000000000000,
  }));
  return {
    async invite(role, seconds) {
      calls.push(['invite', role, seconds]);
      const invite = { id: `${role}-${invitations.length}`, role, expiresAt: 2000000000000 };
      invitations.push(invite);
      return { ...invite, url: `https://workbench-soft.com/paint/#room=${'a'.repeat(32)}&invite=${'b'.repeat(64)}` };
    },
    async invites() {
      return [...invitations];
    },
    async members() {
      return [...members];
    },
    async updateMember(id, role) {
      calls.push(['updateMember', id, role]);
      members = members.map((member) => (member.id === id ? { ...member, role } : member));
    },
    async revokeMember(id) {
      calls.push(['revokeMember', id]);
      members = members.filter((member) => member.id !== id);
    },
    async revokeInvite(id) {
      calls.push(['revokeInvite', id]);
      invitations = invitations.filter((invite) => invite.id !== id);
    },
  };
}
