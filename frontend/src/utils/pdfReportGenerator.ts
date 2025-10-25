import jsPDF from 'jspdf';

interface TestReport {
  testType: string;
  completedAt: string;
  score: string;
  percentage: string;
  timeTaken: string;
  studentName?: string;
  studentId?: string;
  testName?: string;
  questions: Array<{
    question: string;
    yourAnswer?: string;
    correctAnswer: string;
    isCorrect?: boolean;
    explanation: string;
    options?: string[];
  }>;
}

export const generatePDFReport = (reportData: TestReport) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;
  const pageHeight = doc.internal.pageSize.height;
  let yPosition = 20;

  // Colors
  const primaryColor = [59, 130, 246]; // Blue
  const successColor = [16, 185, 129]; // Green
  const errorColor = [239, 68, 68]; // Red
  const grayColor = [107, 114, 128]; // Gray

  // Helper function to add text with word wrap
  const addWrappedText = (text: string, x: number, y: number, maxWidth: number, fontSize = 10) => {
    doc.setFontSize(fontSize);
    const lines = doc.splitTextToSize(text, maxWidth);
    doc.text(lines, x, y);
    return y + (lines.length * fontSize * 0.4);
  };

  // Header with Logo and Title
  const addHeader = () => {
    // Logo placeholder (you can replace with actual logo)
    doc.setFillColor(...primaryColor);
    doc.roundedRect(20, 15, 15, 15, 3, 3, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('MCQ', 27.5, 25);

    // Platform Title
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('AI Practice Test Report', 45, 25);

    // Subtitle
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...grayColor);
    doc.text('Comprehensive Assessment Report', 45, 32);

    // Header line
    doc.setDrawColor(...primaryColor);
    doc.setLineWidth(2);
    doc.line(20, 40, pageWidth - 20, 40);

    return 50;
  };

  // Student Information Section
  const addStudentInfo = (y: number) => {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('Student Information', 20, y);

    y += 10;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');

    const studentName = reportData.studentName || localStorage.getItem('studentName') || 'Student';
    const studentId = reportData.studentId || localStorage.getItem('studentId') || 'N/A';

    doc.text(`Name: ${studentName}`, 25, y);
    doc.text(`Student ID: ${studentId}`, 25, y + 7);
    doc.text(`Test Date: ${reportData.completedAt}`, 25, y + 14);

    return y + 25;
  };

  // Test Summary Section
  const addTestSummary = (y: number) => {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('Test Summary', 20, y);

    y += 10;

    // Summary box
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(...primaryColor);
    doc.roundedRect(20, y, pageWidth - 40, 35, 5, 5, 'FD');

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...primaryColor);
    doc.text(reportData.testType, 25, y + 10);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);

    const scoreNum = parseInt(reportData.percentage.replace('%', ''));
    const scoreColor = scoreNum >= 70 ? successColor : scoreNum >= 50 ? [245, 158, 11] : errorColor;

    doc.text(`Score: ${reportData.score}`, 25, y + 20);
    doc.setTextColor(...scoreColor);
    doc.setFont('helvetica', 'bold');
    doc.text(`Percentage: ${reportData.percentage}`, 25, y + 27);

    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'normal');
    doc.text(`Duration: ${reportData.timeTaken}`, 120, y + 20);
    doc.text(`Questions: ${reportData.questions.length}`, 120, y + 27);

    return y + 45;
  };

  // Performance Analysis
  const addPerformanceAnalysis = (y: number) => {
    const correctAnswers = reportData.questions.filter(q => q.isCorrect).length;
    const totalQuestions = reportData.questions.length;
    const percentage = Math.round((correctAnswers / totalQuestions) * 100);

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('Performance Analysis', 20, y);

    y += 15;

    // Performance bars
    const barWidth = 100;
    const barHeight = 8;

    // Correct answers bar
    doc.setFillColor(...successColor);
    doc.rect(25, y, (correctAnswers / totalQuestions) * barWidth, barHeight, 'F');
    doc.setDrawColor(...grayColor);
    doc.rect(25, y, barWidth, barHeight, 'S');
    doc.setFontSize(10);
    doc.text(`Correct: ${correctAnswers}/${totalQuestions}`, 135, y + 6);

    y += 20;

    // Grade calculation
    let grade = 'F';
    let gradeColor = errorColor;
    if (percentage >= 90) { grade = 'A+'; gradeColor = successColor; }
    else if (percentage >= 80) { grade = 'A'; gradeColor = successColor; }
    else if (percentage >= 70) { grade = 'B+'; gradeColor = [245, 158, 11]; }
    else if (percentage >= 60) { grade = 'B'; gradeColor = [245, 158, 11]; }
    else if (percentage >= 50) { grade = 'C'; gradeColor = [245, 158, 11]; }

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Grade: ', 25, y);
    doc.setTextColor(...gradeColor);
    doc.text(grade, 50, y);

    return y + 20;
  };

  // Questions and Answers Section
  const addQuestionsSection = (y: number) => {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('Detailed Results', 20, y);

    y += 15;

    reportData.questions.forEach((question, index) => {
      // Check if we need a new page
      if (y > pageHeight - 60) {
        doc.addPage();
        y = addHeader();
        y += 10;
      }

      // Question number and status
      const isCorrect = question.isCorrect;
      const statusColor = isCorrect ? successColor : errorColor;
      const statusText = isCorrect ? '✓' : '✗';

      doc.setFillColor(...statusColor);
      doc.circle(25, y + 3, 3, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.text(statusText, 23.5, y + 4.5);

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text(`Question ${index + 1}`, 35, y + 5);

      y += 12;

      // Question text
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      y = addWrappedText(question.question, 25, y, pageWidth - 50, 10);
      y += 5;

      // Answer details
      if (question.options) {
        doc.setFontSize(9);
        doc.setTextColor(...grayColor);
        doc.text(`Your Answer: ${question.yourAnswer || 'Not answered'}`, 25, y);
        doc.text(`Correct Answer: ${question.correctAnswer}`, 25, y + 7);
        y += 15;
      }

      // Explanation
      doc.setFontSize(9);
      doc.setTextColor(...grayColor);
      doc.text('Explanation:', 25, y);
      y += 5;
      y = addWrappedText(question.explanation, 25, y, pageWidth - 50, 9);
      y += 10;

      // Separator line
      doc.setDrawColor(230, 230, 230);
      doc.line(25, y, pageWidth - 25, y);
      y += 10;
    });

    return y;
  };

  // Footer
  const addFooter = () => {
    const footerY = pageHeight - 20;
    doc.setFontSize(8);
    doc.setTextColor(...grayColor);
    doc.text('Generated by AI Practice Platform', 20, footerY);
    doc.text(`Report generated on ${new Date().toLocaleString()}`, pageWidth - 80, footerY);
    
    // Page number
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.text(`Page ${i} of ${pageCount}`, pageWidth - 30, footerY);
    }
  };

  // Generate the report
  yPosition = addHeader();
  yPosition = addStudentInfo(yPosition);
  yPosition = addTestSummary(yPosition);
  yPosition = addPerformanceAnalysis(yPosition);
  yPosition = addQuestionsSection(yPosition);
  addFooter();

  // Save the PDF
  const fileName = `AI_Practice_Report_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fileName);

  return fileName;
};