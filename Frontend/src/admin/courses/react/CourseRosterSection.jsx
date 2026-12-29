import React from 'react';
import Card from "../../../components/common/react/Card";
import {
  Users,
  GraduationCap,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  Mail,
  FileText,
  ExternalLink,
  Trash2,
} from 'lucide-react';
import { formatDate, getResumeUrl } from "../../../utils/formatters";
import "../css/CourseRosterSection.css";

const CourseRosterSection = ({
  filteredUsers = [],
  searchQuery,
  statusFilter,
  isShortlisted,
  isRejected,
  actionLoadingId,
  openScheduleModalSingle,
  handleDeleteEnrollment,
}) => {
  return (
    <Card>
      {filteredUsers.length === 0 ? (
        <div className="course-roster-section-s1" >
          <Users size={48} color="var(--text-muted)" className="course-roster-section-s2"  />
          <h3 className="course-roster-section-s3" >No Candidates Found</h3>
          <p className="course-roster-section-s4" >
            {searchQuery || statusFilter !== 'ALL'
              ? 'No enrolled candidates match the current filter or search criteria.'
              : 'Candidates who apply and submit their resumes from the catalog will appear here.'}
          </p>
        </div>
      ) : (
        <div className="course-roster-section-s5" >
          <table className="course-roster-section-s6" >
            <thead>
              <tr className="course-roster-section-s7" >
                <th className="course-roster-section-s8" >Candidate</th>
                <th className="course-roster-section-s8" >College & Year</th>
                <th className="course-roster-section-s8" >ATS Match</th>
                <th className="course-roster-section-s8" >Shortlist Status</th>
                <th className="course-roster-section-s8" >Enrolled On</th>
                <th className="course-roster-section-s8" >Resume File</th>
                <th className="course-roster-section-s9" >Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((student, idx) => {
                const shortlisted = isShortlisted(student);
                const rejected = isRejected(student);
                const isBusy = actionLoadingId === (student.user_id || student.email);

                return (
                  <tr key={student.user_id || idx} className="course-roster-section-s10" >
                    {/* Candidate Name & Email */}
                    <td className="course-roster-section-s8" >
                      <div className="course-roster-section-s11" >
                        {student.name}
                      </div>
                      <div className="course-roster-section-s12" >
                        {student.email}
                      </div>
                    </td>

                    {/* College & Year */}
                    <td className="course-roster-section-s13" >
                      <div className="course-roster-section-s14" >
                        <GraduationCap size={15} color="#818cf8" />
                        <span>{student.college || 'N/A'}</span>
                      </div>
                      {student.year && (
                        <div className="course-roster-section-s15" >
                          Graduation: {student.year}
                        </div>
                      )}
                    </td>

                    {/* ATS Score */}
                    <td className="course-roster-section-s8" >
                      {student.ats_score != null ? (
                        <div>
                          <div className="course-roster-section-s16" >
                            <span
                              className="course-roster-section-s17" style={{ color: student.ats_score >= 70 ? '#10b981' : '#f43f5e' }}
                            >
                              {student.ats_score}%
                            </span>
                            <span className="course-roster-section-s18" >
                              {student.ats_score >= 70 ? 'Pass' : 'Low'}
                            </span>
                          </div>
                          <div
                            className="course-roster-section-s19" 
                          >
                            <div
                              className="course-roster-section-s20" style={{ width: `${Math.min(100, student.ats_score)}%`, background: student.ats_score >= 70 ? '#10b981' : '#f43f5e' }}
                            />
                          </div>
                        </div>
                      ) : (
                        <span className="course-roster-section-s21" >Pending</span>
                      )}
                    </td>

                    {/* Shortlist Status */}
                    <td className="course-roster-section-s8" >
                      {shortlisted ? (
                        <div>
                          <div
                            className="course-roster-section-s22" 
                          >
                            <CheckCircle size={14} color="#10b981" />
                            <span>Shortlisted</span>
                          </div>

                          {student.assignment_datetime && (
                            <div
                              className="course-roster-section-s23" 
                            >
                              <Calendar size={11} color="#38bdf8" />
                              <span>{student.assignment_datetime.replace('T', ' ')}</span>
                              {student.assignment_email_sent_at && (
                                <span
                                  title="Gmail notification sent"
                                  className="course-roster-section-s24" 
                                >
                                  <Mail size={11} />
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      ) : rejected ? (
                        <div
                          className="course-roster-section-s25" 
                        >
                          <XCircle size={14} color="#f43f5e" />
                          <span>Not Shortlisted</span>
                        </div>
                      ) : (
                        <div
                          className="course-roster-section-s26" 
                        >
                          <Clock size={14} color="#f59e0b" />
                          <span>Under Review</span>
                        </div>
                      )}
                    </td>

                    {/* Enrolled At Date */}
                    <td className="course-roster-section-s27" >
                      {formatDate(student.enrolled_at)}
                    </td>

                    {/* Resume Document Link */}
                    <td className="course-roster-section-s8" >
                      {student.resume_path ? (
                        <a
                          href={getResumeUrl(student.resume_path)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary btn-sm course-roster-section-s28"
                         
                        >
                          <FileText size={14} />
                          <span>Resume</span>
                          <ExternalLink size={12} />
                        </a>
                      ) : (
                        <span className="course-roster-section-s21" >No file</span>
                      )}
                    </td>

                    {/* Action buttons (Schedule & Delete) */}
                    <td className="course-roster-section-s9" >
                      <div className="course-roster-section-s29" >
                        {shortlisted && (
                          <button
                            onClick={() => openScheduleModalSingle(student)}
                            className="btn btn-secondary btn-sm course-roster-section-s30"
                           
                            title="Schedule Assignment Date & Time + Send Gmail"
                          >
                            <Calendar size={13} />
                            <span>Schedule</span>
                          </button>
                        )}

                        <button
                          onClick={() => handleDeleteEnrollment(student.user_id, student.name)}
                          disabled={isBusy}
                          className="btn btn-secondary btn-sm course-roster-section-s31"
                         
                          title="Delete enrollment"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
};

export default CourseRosterSection;
