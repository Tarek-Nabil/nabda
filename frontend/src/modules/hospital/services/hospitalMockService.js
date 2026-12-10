// Nabda Hospital Portal Mock Service (Decoupled Interface for Future REST API Integration)

export const hospitalMockService = {
  // GET /api/hospital/dashboard
  async getHospitalDashboard(hospitalId, platformContext) {
    const { hospitals, beds, requests } = platformContext;
    const hospital = hospitals.find((h) => h.id === hospitalId) || hospitals[0];
    const hBeds = beds.filter((b) => b.hospitalId === hospitalId);
    const hRequests = requests.filter((r) => r.hospitalId === hospitalId);

    return {
      hospital,
      totalBeds: hBeds.length,
      availableBeds: hBeds.filter((b) => b.status === "available").length,
      occupiedBeds: hBeds.filter((b) => b.status === "occupied").length,
      reservedBeds: hBeds.filter((b) => b.status === "reserved").length,
      cleaningBeds: hBeds.filter((b) => b.status === "cleaning").length,
      pendingRequests: hRequests.filter((r) => r.status === "pending"),
    };
  },

  // POST /api/hospital/beds
  async addBed(hospitalId, bedData, platformContext) {
    return platformContext.addBedToHospital(hospitalId, bedData);
  },

  // PATCH /api/hospital/beds/:id/status
  async updateBedStatus(bedId, newStatus, platformContext) {
    return platformContext.updateBedStatus(bedId, newStatus);
  },

  // POST /api/hospital/requests/:ref/approve
  async approveRequest(ref, platformContext) {
    return platformContext.approvePatientRequest(ref);
  },

  // POST /api/hospital/requests/:ref/reject
  async rejectRequest(ref, reason, platformContext) {
    return platformContext.rejectPatientRequest(ref, reason);
  },

  // PUT /api/hospital/profile
  async updateProfile(hospitalId, profileData, platformContext) {
    return platformContext.updateHospital(hospitalId, profileData);
  },
};
