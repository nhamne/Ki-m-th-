// File: tests/GradeService.test.js
const GradeService = require('../src/services/GradeService');

describe('Unit Test: Module GradeService', () => {
    // Test hàm chấm trắc nghiệm
    test('Nên trả về 10 điểm khi đúng tất cả các câu', () => {
        const res = GradeService.calculateMultipleChoice(['A', 'B'], ['A', 'B']);
        expect(res).toBe(10);
    });

    test('Nên trả về 0 điểm khi sai tất cả hoặc dữ liệu rỗng', () => {
        const res = GradeService.calculateMultipleChoice([], ['A', 'B']);
        expect(res).toBe(0); //
    });

    // Test hàm cộng điểm tổng hợp
    test('Nên cộng đúng điểm máy chấm và điểm giáo viên nhập', () => {
        const total = GradeService.sumFinalGrade(6, 3.5);
        expect(total).toBe(9.5); //
    });
});