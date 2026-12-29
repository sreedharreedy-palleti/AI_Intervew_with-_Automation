import React from 'react';
import Card from "../../../components/common/react/Card";
import { BrainCircuit } from 'lucide-react';
import "../css/CourseSyllabusSection.css";

const CourseSyllabusSection = () => {
  return (
    <Card elevated className="course-syllabus-section-s1" >
      <div className="course-syllabus-section-s2" >
        <BrainCircuit size={22} color="#a5b4fc" />
        <h3 className="course-syllabus-section-s3" >AI ATS Screening Workflow</h3>
      </div>
      <p className="course-syllabus-section-s4" >
        When applying, your uploaded PDF/Word resume is parsed into raw text and analyzed by
        our Gemini AI ATS matching engine.
      </p>

      <div className="course-syllabus-section-s5" >
        <div className="course-syllabus-section-s6" >
          <div className="course-syllabus-section-s7" >
            70%+
          </div>
          <div className="course-syllabus-section-s8" >
            Minimum ATS match threshold required to qualify
          </div>
        </div>

        <div className="course-syllabus-section-s6" >
          <div className="course-syllabus-section-s9" >
            Instant
          </div>
          <div className="course-syllabus-section-s8" >
            Real-time skill gaps & strengths feedback
          </div>
        </div>

        <div className="course-syllabus-section-s6" >
          <div className="course-syllabus-section-s10" >
            AI Interview
          </div>
          <div className="course-syllabus-section-s8" >
            Automatic link dispatch for shortlisted candidates
          </div>
        </div>
      </div>
    </Card>
  );
};

export default CourseSyllabusSection;
