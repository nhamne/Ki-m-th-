import api from './axiosConfig';

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  changePassword: (data) => api.put('/auth/change-password', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.put(`/auth/reset-password/${token}`, { password }),
};

export const examService = {
  getAll: (params) => api.get('/exams', { params }),
  getById: (id) => api.get(`/exams/${id}`),
  create: (data) => api.post('/exams', data),
  createManual: (data) => api.post('/exams/manual', data),
  createMatrix: (data) => api.post('/exams/matrix', data),
  previewBank: (data) => api.post('/exams/preview/bank', data),
  previewManual: (data) => api.post('/exams/preview/manual', data),
  previewMatrix: (data) => api.post('/exams/preview/matrix', data),
  update: (id, data) => api.put(`/exams/${id}`, data),
  delete: (id) => api.delete(`/exams/${id}`),
  publish: (id) => api.patch(`/exams/${id}/publish`),
  getMyExams: () => api.get('/exams/my-exams'),
  startExam: (id) => api.get(`/exams/${id}/start`),
  getExamResults: (id) => api.get(`/exams/${id}/results`),
};

export const questionService = {
  getAll: (params) => api.get('/questions', { params }),
  getById: (id) => api.get(`/questions/${id}`),
  create: (data) => api.post('/questions', data),
  update: (id, data) => api.put(`/questions/${id}`, data),
  delete: (id) => api.delete(`/questions/${id}`),
};

export const submissionService = {
  submit: (data) => api.post('/submissions', data),
  getMySubmissions: () => api.get('/submissions/my-submissions'),
  getById: (id) => api.get(`/submissions/${id}`),
  getAll: (params) => api.get('/submissions', { params }),
  grade: (id, data) => api.patch(`/submissions/${id}/grade`, data),
};

export const resultService = {
  getMyResults: () => api.get('/results/my-results'),
  getById: (id) => api.get(`/results/${id}`),
  getAll: () => api.get('/results'),
  getExamStatistics: (examId) => api.get(`/results/exam/${examId}/statistics`),
};

export const subjectService = {
  getAll: () => api.get('/subjects'),
  create: (data) => api.post('/subjects', data),
  update: (id, data) => api.put(`/subjects/${id}`, data),
  delete: (id) => api.delete(`/subjects/${id}`),
};

export const classService = {
  getAll: () => api.get('/classes'),
};

export const userService = {
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  toggleActivate: (id) => api.patch(`/users/${id}/activate`),
};

export const dashboardService = {
  getTeacherStats: () => api.get('/dashboard/teacher'),
  getStudentStats: () => api.get('/dashboard/student'),
};

export const sessionService = {
  getStudentSessions: () => api.get('/sessions/student'),
  startSession: (id) => api.get(`/sessions/${id}/start`),
  create: (data) => api.post('/sessions', data),
  update: (id, data) => api.put(`/sessions/${id}`, data),
  delete: (id) => api.delete(`/sessions/${id}`),
  getMonitorData: (id) => api.get(`/sessions/${id}/monitor`),
  recordViolation: (id) => api.patch(`/sessions/${id}/violation`),
};
