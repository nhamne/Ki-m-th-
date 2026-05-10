const User = require('./User');
const Class = require('./Class');
const QuestionBank = require('./QuestionBank');
const Answer = require('./Answer');
const Exam = require('./Exam');
const ExamQuestion = require('./ExamQuestion');
const ExamSession = require('./ExamSession');
const StudentResult = require('./StudentResult');
const StudentAnswer = require('./StudentAnswer');

/**
 * ASSOCIATIONS MAPPED TO db.sql FOREIGN KEYS
 */

// 1. Classes ↔ Users (teacher_id)
User.hasMany(Class, { foreignKey: 'teacherId', as: 'managedClasses' });
Class.belongsTo(User, { foreignKey: 'teacherId', as: 'teacher' });

// 2. Users (student) ↔ Classes (class_id)
Class.hasMany(User, { foreignKey: 'classId', as: 'students' });
User.belongsTo(Class, { foreignKey: 'classId', as: 'class' });

// 3. Question_Bank ↔ Users (teacher_id)
User.hasMany(QuestionBank, { foreignKey: 'teacherId', as: 'questions' });
QuestionBank.belongsTo(User, { foreignKey: 'teacherId', as: 'teacher' });

// 4. Answers ↔ Question_Bank (question_id)
QuestionBank.hasMany(Answer, { foreignKey: 'questionId', as: 'answers', onDelete: 'CASCADE' });
Answer.belongsTo(QuestionBank, { foreignKey: 'questionId', as: 'question' });

// 5. Exams ↔ Users (teacher_id)
User.hasMany(Exam, { foreignKey: 'teacherId', as: 'exams' });
Exam.belongsTo(User, { foreignKey: 'teacherId', as: 'teacher' });

// 6. Exam_Questions ↔ Exams, Question_Bank
Exam.hasMany(ExamQuestion, { foreignKey: 'examId', as: 'examQuestions', onDelete: 'CASCADE' });
ExamQuestion.belongsTo(Exam, { foreignKey: 'examId', as: 'exam' });

QuestionBank.hasMany(ExamQuestion, { foreignKey: 'questionId', as: 'examLinks', onDelete: 'CASCADE' });
ExamQuestion.belongsTo(QuestionBank, { foreignKey: 'questionId', as: 'question' });

Exam.belongsToMany(QuestionBank, { through: ExamQuestion, foreignKey: 'examId', as: 'questions' });
QuestionBank.belongsToMany(Exam, { through: ExamQuestion, foreignKey: 'questionId', as: 'exams' });

// 7. Exam_Sessions ↔ Exams, Users, Classes
Exam.hasMany(ExamSession, { foreignKey: 'examId', as: 'sessions' });
ExamSession.belongsTo(Exam, { foreignKey: 'examId', as: 'exam' });

User.hasMany(ExamSession, { foreignKey: 'teacherId', as: 'managedSessions' });
ExamSession.belongsTo(User, { foreignKey: 'teacherId', as: 'teacher' });

Class.hasMany(ExamSession, { foreignKey: 'classId', as: 'sessions' });
ExamSession.belongsTo(Class, { foreignKey: 'classId', as: 'class' });

// 8. Student_Results ↔ Exam_Sessions, Users
ExamSession.hasMany(StudentResult, { foreignKey: 'sessionId', as: 'results', onDelete: 'CASCADE' });
StudentResult.belongsTo(ExamSession, { foreignKey: 'sessionId', as: 'session' });

User.hasMany(StudentResult, { foreignKey: 'studentId', as: 'results', onDelete: 'CASCADE' });
StudentResult.belongsTo(User, { foreignKey: 'studentId', as: 'student' });

// 9. Student_Answers ↔ Student_Results/Users/Sessions/Questions
User.hasMany(StudentAnswer, { foreignKey: 'studentId', as: 'studentAnswers', onDelete: 'CASCADE' });
StudentAnswer.belongsTo(User, { foreignKey: 'studentId', as: 'student' });

ExamSession.hasMany(StudentAnswer, { foreignKey: 'sessionId', as: 'sessionAnswers', onDelete: 'CASCADE' });
StudentAnswer.belongsTo(ExamSession, { foreignKey: 'sessionId', as: 'session' });

QuestionBank.hasMany(StudentAnswer, { foreignKey: 'questionId', as: 'studentAnswers', onDelete: 'CASCADE' });
StudentAnswer.belongsTo(QuestionBank, { foreignKey: 'questionId', as: 'question' });

Answer.hasMany(StudentAnswer, { foreignKey: 'selectedAnswerId', as: 'selections' });
StudentAnswer.belongsTo(Answer, { foreignKey: 'selectedAnswerId', as: 'selectedAnswer' });

module.exports = {
  User,
  Class,
  QuestionBank,
  Answer,
  Exam,
  ExamQuestion,
  ExamSession,
  StudentResult,
  StudentAnswer,
};
