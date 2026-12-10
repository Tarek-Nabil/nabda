// Nabda Super Admin Mock Service (Decoupled Interface for Future REST API Integration)

export const adminMockService = {
  // GET /api/admin/metrics
  async getPlatformMetrics(platformContext) {
    const { hospitals, beds, applications, accounts } = platformContext;
    return {
      totalHospitals: hospitals.length,
      activeHospitals: hospitals.filter((h) => h.status === "active").length,
      inactiveHospitals: hospitals.filter((h) => h.status === "inactive").length,
      totalBeds: beds.length,
      availableBeds: beds.filter((b) => b.status === "available").length,
      occupiedBeds: beds.filter((b) => b.status === "occupied" || b.status === "reserved").length,
      pendingApplications: applications.filter((a) => a.status === "pending").length,
      totalStaffAccounts: accounts.length,
    };
  },

  // POST /api/admin/hospitals
  async createHospital(hospitalData, platformContext) {
    return platformContext.addHospital(hospitalData);
  },

  // PATCH /api/admin/hospitals/:id
  async updateHospital(id, updateData, platformContext) {
    return platformContext.updateHospital(id, updateData);
  },

  // POST /api/admin/hospitals/:id/toggle-status
  async toggleHospitalStatus(id, platformContext) {
    return platformContext.toggleHospitalStatus(id);
  },

  // POST /api/admin/accounts
  async createAccount(accountData, platformContext) {
    return platformContext.addAccount(accountData);
  },

  // POST /api/admin/applications/:id/approve
  async approveApplication(appId, platformContext) {
    return platformContext.approveApplication(appId);
  },

  // POST /api/admin/applications/:id/reject
  async rejectApplication(appId, reason, platformContext) {
    return platformContext.rejectApplication(appId, reason);
  },

  // PUT /api/admin/settings
  async updateSettings(newSettings, platformContext) {
    return platformContext.updateSettings(newSettings);
  },
};
