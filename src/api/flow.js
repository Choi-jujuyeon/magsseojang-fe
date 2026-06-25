import axiosInstance from "@/utils/axiosInstance";

export function analyzeFlow({ dumpText }) {
  return axiosInstance.post("/api/flows/analyze", { dumpText });
}

export function askFlowQuestion({ dumpText, segments, previousQA, round }) {
  return axiosInstance.post("/api/flows/question", {
    dumpText,
    segments,
    previousQA,
    round,
  });
}

export function saveFlow(payload) {
  return axiosInstance.post("/api/flows", payload);
}

export function fetchFlows({ page = 0, size = 10, keyword = "", emotionCategory = null, bookmarked = null } = {}) {
  return axiosInstance.get("/api/flows", {
    params: {
      page,
      size,
      keyword: keyword || undefined,
      emotionCategory: emotionCategory || undefined,
      bookmarked: bookmarked === null ? undefined : bookmarked,
    },
  });
}

export function fetchFlowDetail(id) {
  return axiosInstance.get(`/api/flows/${id}`);
}

export function updateFlow(id, payload) {
  return axiosInstance.patch(`/api/flows/${id}`, payload);
}

export function deleteFlow(id) {
  return axiosInstance.delete(`/api/flows/${id}`);
}

export function fetchFlowRecommendations(id) {
  return axiosInstance.post(`/api/flows/${id}/recommend`);
}
