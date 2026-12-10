// Nabda Public Patient Mock Service (Decoupled Interface for Future REST API Integration)
import { apiService } from "../../../services/api";

export const patientMockService = {
  // GET /api/hospitals
  async getHospitals() {
    return apiService.getHospitals();
  },

  // GET /api/hospitals/:id
  async getHospitalDetails(id) {
    return apiService.getHospitalDetails(id);
  },

  // GET /api/beds/search
  async searchBeds(filters) {
    return apiService.searchBeds(filters);
  },

  // POST /api/requests
  async submitRequest(requestData, platformContext) {
    if (platformContext?.submitPatientRequest) {
      return platformContext.submitPatientRequest(requestData);
    }
    return apiService.createRequest(requestData);
  },

  // GET /api/requests/:ref
  async getRequestByRef(ref) {
    return apiService.getRequestByRef(ref);
  },
};
