import React from 'react';
import { Link } from 'react-router-dom';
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
  Edit2,
  Trash2,
} from 'lucide-react';
import { getResumeUrl } from "../../../utils/formatters";
import "../css/EnrollmentTable.css";

const EnrollmentTable = ({
  filteredApplicants = [],
  searchQuery,
  statusFilter,
  selectedCourseFilter,
  isShortlisted,
  isRejected,
  actionLoadingId,
  openScheduleModalSingle,
  openEditModal,
  handleDeleteEnrollment,
}) => {
  return (
    <Card>
      {filteredApplicants.length === 0 ? (
        <div className="enrollment-table-s1" >
          <Users size={48} color="var(--text-muted)" className="enrollment-table-s2"  />
          <h3 className="enrollment-table-s3" >No Enrollments Found</h3>
          <p className="enrollment-table-s4" >
            {searchQuery || statusFilter !== 'ALL' || selectedCourseFilter !== 'ALL'
              ? 'Try adjusting your search criteria or filter options.'
              : 'No candidate course applications have been registered yet.'}
          </p>
        </div>
      ) : (
        <div className="enrollment-table-s5" >
          <table className="enrollment-table-s6" >
            <thead>
              <tr className="enrollment-table-s7" >
                <th className="enrollment-table-s8" >Candidate</th>
                <th className="enrollment-table-s8" >Enrolled Course</th>
                <th className="enrollment-table-s8" >College / University</th>
                <th className="enrollment-table-s8" >ATS Match</th>
                <th className="enrollment-table-s8" >Shortlist Status</th>
                <th className="enrollment-table-s8" >Resume</th>
                <th className="enrollment-table-s9" >Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredApplicants.map((student, idx) => {
                const shortlisted = isShortlisted(student);
                const rejected = isRejected(student);
                const actionKey = `${student.course_id}-${student.user_id}`;
                const isRowLoading = actionLoadingId === actionKey || actionLoadingId === `del-${actionKey}`;

                return (
                  <tr
                    key={`${student.course_id}-${student.user_id}-${idx}`}
                    className="enrollment-table-s10" 
                  >
                    {/* Candidate Avatar & Details */}
                    <td className="enrollment-table-s8" >
                      <div className="enrollment-table-s11" >
                        <div
                          className="enrollment-table-s12" 
                        >
                          {student.name ? student.name[0].toUpperCase() : 'U'}
                        </div>
                        <div>
                          <div className="enrollment-table-s13" >
                            {student.name}
                          </div>
                          <div className="enrollment-table-s14" >
                            {student.email}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Course */}
                    <td className="enrollment-table-s8" >
                      <Link
                        to={`/admin/courses/${student.course_id}/roster`}
                        className="enrollment-table-s15" 
                      >
                        {student.course_title}
                      </Link>
                    </td>

                    {/* College & Year */}
                    <td className="enrollment-table-s16" >
                      <div className="enrollment-table-s17" >
                        <GraduationCap size={15} color="#818cf8" />
                        <span>{student.college || 'N/A'}</span>
                      </div>
                      {student.year && (
                        <div className="enrollment-table-s18" >
                          Graduation: {student.year}
                        </div>
                      )}
                    </td>

                    {/* ATS Score */}
                    <td className="enrollment-table-s8" >
                      {student.ats_score != null ? (
                        <div>
                          <div className="enrollment-table-s19" >
                            <span
                              className="enrollment-table-s20" style={{ color: student.ats_score >= 70 ? '#10b981' : '#f43f5e' }}
                            >
                              {student.ats_score}%
                            </span>
                            <span className="enrollment-table-s21" >
                              {student.ats_score >= 70 ? 'Pass' : 'Low'}
                            </span>
                          </div>
                          <div
                            className="enrollment-table-s22" 
                          >
                            <div
                              className="enrollment-table-s23" style={{ width: `${Math.min(100, student.ats_score)}%`, background: student.ats_score >= 70 ? '#10b981' : '#f43f5e' }}
                            />
                          </div>
                        </div>
                      ) : (
                        <span className="enrollment-table-s24" >Pending</span>
                      )}
                    </td>

                    {/* Shortlist Status */}
                    <td className="enrollment-table-s8" >
                      {shortlisted ? (
                        <div>
                          <div
                            className="enrollment-table-s25" 
                          >
                            <CheckCircle size={13} color="#10b981" />
                            <span>Shortlisted</span>
                          </div>

                          {student.assignment_datetime && (
                            <div
                              className="enrollment-table-s26" 
                            >
                              <Calendar size={11} color="#38bdf8" />
                              <span>{student.assignment_datetime.replace('T', ' ')}</span>
                              {student.assignment_email_sent_at && (
                                <span
                                  title="Gmail notification sent"
                                  className="enrollment-table-s27" 
                                >
                                  <Mail size={11} />
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      ) : rejected ? (
                        <div
                          className="enrollment-table-s28" 
                        >
                          <XCircle size={13} color="#f43f5e" />
                          <span>Not Shortlisted</span>
                        </div>
                      ) : (
                        <div
                          className="enrollment-table-s29" 
                        >
                          <Clock size={13} color="#f59e0b" />
                          <span>Under Review</span>
                        </div>
                      )}
                    </td>

                    {/* Resume Document Link */}
                    <td className="enrollment-table-s8" >
                      {student.resume_path ? (
                        <a
                          href={getResumeUrl(student.resume_path)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary btn-sm enrollment-table-s30"
                         
                        >
                          <FileText size={13} />
                          <span>View</span>
                          <ExternalLink size={11} />
                        </a>
                      ) : (
                        <span className="enrollment-table-s31" >No file</span>
                      )}
                    </td>

                    {/* Action Buttons Stacked Downwise (1. Schedule, 2. Edit, 3. Delete) */}
                    <td className="enrollment-table-s32" >
                      <div className="enrollment-table-s33" >
                        {/* 1) Schedule / Reschedule */}
                        {shortlisted && (
                          <button
                            type="button"
                            onClick={() => openScheduleModalSingle(student)}
                            title="Schedule Assignment Date & Time + Send Gmail"
                            className="btn btn-secondary btn-sm enrollment-table-s34"
                            style={{ background: student.assignment_datetime ? 'rgba(56, 189, 248, 0.15)' : 'rgba(56, 189, 248, 0.08)' }}
                          >
                            <Calendar size={13} />
                            <span>{student.assignment_datetime ? 'Reschedule' : 'Schedule'}</span>
                          </button>
                        )}

                        {/* 2) Edit */}
                        <button
                          type="button"
                          onClick={() => openEditModal(student)}
                          title="Edit Status & Score"
                          className="btn btn-secondary btn-sm enrollment-table-s35"
                         
                        >
                          <Edit2 size={13} />
                          <span>Edit</span>
                        </button>

                        {/* 3) Delete */}
                        <button
                          type="button"
                          onClick={() => handleDeleteEnrollment(student.course_id, student.user_id, student.name)}
                          disabled={isRowLoading}
                          title="Delete / Remove Enrollment"
                          className="btn btn-secondary btn-sm enrollment-table-s36"
                         
                        >
                          <Trash2 size={13} />
                          <span>Delete</span>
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

export default EnrollmentTable;
