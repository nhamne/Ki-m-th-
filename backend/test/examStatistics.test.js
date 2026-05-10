const ExamStatisticsService = require('../src/services/ExamStatisticsService');

describe('Unit Test: Chức năng tính toán thống kê đề thi thủ công', () => {

    test('test: Hệ thống phải nhận diện đúng 2 câu Trắc nghiệm và 1 câu Tự luận', () => {
        // Dữ liệu đầu vào đúng như ảnh Screenshot Nhi gửi
        const mockQuestions = [
            { id: 1, type: 'MultipleChoice' },
            { id: 2, type: 'MultipleChoice' },
            { id: 3, type: 'Essay' }
        ];

        // Thực thi hàm
        const result = ExamStatisticsService.calculateExamStatistics(mockQuestions);

        // Kiểm tra kết quả có khớp với kỳ vọng không (Assert)
        expect(result.MultipleChoice).toBe(2);
        expect(result.Essay).toBe(1);
        expect(result.Total).toBe(3);
    });

    test('test: Trường hợp danh sách câu hỏi rỗng', () => {
        const result = ExamStatisticsService.calculateExamStatistics([]);
        expect(result.Total).toBe(0);
    });
    test('test: Truyền dữ liệu rác (không phải mảng) để đạt 100% Coverage', () => {
        // Truyền vào một chuỗi chữ thay vì một danh sách câu hỏi
        const result = ExamStatisticsService.calculateExamStatistics("Dữ liệu rác");

        // Theo code dòng số 3, nó phải trả về các giá trị bằng 0
        expect(result.MultipleChoice).toBe(0);
        expect(result.Essay).toBe(0);
        expect(result.Total).toBe(0);
    });
});
