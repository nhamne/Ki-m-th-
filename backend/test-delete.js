require('dotenv').config();
const { ExamSession, StudentResult, StudentAnswer } = require('./src/models');
async function test() {
  try {
    const session = await ExamSession.findOne();
    if (session) {
      console.log("Found session", session.id);
      const resultsCount = await StudentResult.count({ where: { sessionId: session.id } });
      console.log("resultsCount:", resultsCount);
      
      // Let's try to destroy it 
      try {
         await session.destroy();
         console.log("Destroy success");
      } catch (err) {
         console.log("Destroy error:", err.message);
      }
    } else {
      console.log("No sessions found");
    }
    process.exit(0);
  } catch (err) {
    console.error("ERROR:", err);
    process.exit(1);
  }
}
test();
