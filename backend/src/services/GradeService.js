// File: src/services/GradeService.js
class GradeService {
    // Hàm tính điểm trắc nghiệm tự động
    calculateMultipleChoice(studentAnswers, correctAnswers) {
        if (!Array.isArray(studentAnswers) || !Array.isArray(correctAnswers)) return 0;
        let correctCount = 0;
        studentAnswers.forEach((ans, index) => {
            if (ans === correctAnswers[index]) correctCount++;
        });
        // Giả sử thang điểm 10
        return parseFloat(((correctCount / correctAnswers.length) * 10).toFixed(2));
    }

    // Hàm tổng hợp điểm trắc nghiệm và tự luận
    sumFinalGrade(mcqScore, essayScore) {
        const total = (mcqScore || 0) + (essayScore || 0);
        return total > 10 ? 10 : total; // Chặn tối đa 10 điểm
    }
}
module.exports = new GradeService();