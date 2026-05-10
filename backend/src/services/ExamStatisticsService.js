class ExamStatisticsService {
    static calculateExamStatistics(questions) {
        if (!Array.isArray(questions)) return { MultipleChoice: 0, Essay: 0, Total: 0 };

        // Lọc và đếm số câu dựa trên loại (type)
        const mcCount = questions.filter(q => q.type === 'MultipleChoice').length;
        const essayCount = questions.filter(q => q.type === 'Essay').length;

        return {
            MultipleChoice: mcCount,
            Essay: essayCount,
            Total: questions.length
        };
    }
}

module.exports = ExamStatisticsService;