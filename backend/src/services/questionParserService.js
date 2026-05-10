// File: backend/src/services/questionParserService.js

const questionParserService = {
    parseQuestions: (text) => {
        if (!text || text.trim() === '') {
            throw new Error("400: Văn bản rỗng");
        }
        if (!text.includes("Câu")) {
            throw new Error("400: Sai định dạng");
        }

        const questions = [];
        if (text.includes("A.") || text.includes("B.")) {
            questions.push({ type: "Trắc nghiệm", text: text });
        } else {
            questions.push({ type: "Tự luận", text: text });
        }
        return questions;
    },

    saveQuestions: async (db, questions) => {
        if (!db) {
            throw new Error("500: Lỗi DB");
        }
        return true;
    }
};

module.exports = questionParserService;