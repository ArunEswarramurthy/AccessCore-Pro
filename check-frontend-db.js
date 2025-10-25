const { FrontendQuestion, Section } = require('./backend/models');

const checkFrontendQuestions = async () => {
  try {
    console.log('Checking frontend questions in database...');
    
    const questions = await FrontendQuestion.findAll({
      include: [{
        model: Section,
        as: 'section'
      }]
    });
    
    console.log(`Found ${questions.length} frontend questions:`);
    questions.forEach((q, index) => {
      console.log(`${index + 1}. Section ${q.sectionId}: ${q.problemStatement.substring(0, 50)}...`);
    });
    
    // Also check sections
    const sections = await Section.findAll();
    console.log(`\nFound ${sections.length} sections:`);
    sections.forEach((s, index) => {
      console.log(`${index + 1}. Section ${s.id}: ${s.title} (Test ID: ${s.testId})`);
    });
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    process.exit(0);
  }
};

checkFrontendQuestions();