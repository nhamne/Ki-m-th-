// File: backend/test/questionParserService.test.js

// Import file code thật từ thư mục src vào để test
const questionParserService = require('../src/services/questionParserService');

describe('questionParserService', () => {

    describe('Hàm parseQuestions (Bóc tách văn bản)', () => {
        it('1. Trả lỗi 400 khi văn bản đầu vào rỗng hoặc null', () => {
            expect(() => questionParserService.parseQuestions("")).toThrow("400: Văn bản rỗng");
        });

        it('2. Trả lỗi 400 khi văn bản không chứa từ khóa định dạng "Câu X:"', () => {
            expect(() => questionParserService.parseQuestions("Đây là văn bản bừa bãi")).toThrow("400: Sai định dạng");
        });

        it('3. Phân tách thành công 1 câu hỏi Tự luận (không có đáp án đi kèm)', () => {
            const result = questionParserService.parseQuestions("Câu 1: Phân tích hệ thống là gì?");
            expect(result[0].type).toBe("Tự luận");
        });

        it('4. Phân tách thành công 1 câu hỏi Trắc nghiệm và nhận diện chính xác', () => {
            const text = "Câu 1: 1+1 bằng mấy? \n *A. 2 \n B. 3";
            const result = questionParserService.parseQuestions(text);
            expect(result[0].type).toBe("Trắc nghiệm");
        });

        it('5. Phân tách thành công danh sách nhiều câu hỏi trộn lẫn', () => {
            const text = "Câu 1: 1+1=? \n A. 2 \n Câu 2: Trình bày định nghĩa API.";
            const result = questionParserService.parseQuestions(text);
            expect(result.length).toBeGreaterThan(0);
        });
    });

    describe('Hàm saveQuestions (Lưu vào Database)', () => {
        it('6. Gọi db.query thành công để lưu mảng câu hỏi đã bóc tách vào CSDL', async () => {
            const mockDb = { query: () => { } };
            const result = await questionParserService.saveQuestions(mockDb, [{ id: 1 }]);
            expect(result).toBe(true);
        });

        it('7. Ném lỗi 500 khi db.query thất bại', async () => {
            await expect(questionParserService.saveQuestions(null, [])).rejects.toThrow("500: Lỗi DB");
        });
    });
});